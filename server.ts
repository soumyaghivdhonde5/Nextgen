import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  cancelBookingAndShipment,
  createBookingWithShipment,
  createEnquiry,
  getOrCreateUser,
  getShipmentByTrackingId,
  listBookings,
  listEnquiries,
  listShipments,
  updateShipmentStatus,
  upsertSeedShipments,
} from './src/db/logistics.ts';
import type { DbCheckpoint } from './src/db/schema.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ADMIN_EMAIL = 'soumyaghivdhonde5@gmail.com';
const VALID_SERVICES = new Set([
  '3PL',
  'FTL',
  'PTL',
  'AIR',
  'OCEAN',
  'COLD_CHAIN',
]);
const VALID_STATUSES = new Set([
  'booked',
  'picked_up',
  'in_transit',
  'customs_hub',
  'out_for_delivery',
  'delivered',
  'cancelled',
]);
const STATUS_ORDER = [
  'booked',
  'picked_up',
  'in_transit',
  'customs_hub',
  'out_for_delivery',
  'delivered',
];
const ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

const isAdminUser = (req: AuthRequest) =>
  Boolean(req.user?.email_verified) && req.user?.email === ADMIN_EMAIL;

const app = express();
app.use(express.json({ limit: '1mb' }));

// ---------------------------------------------------------------------------
// Public Non-PII Shipment Lookup (by exact tracking ID)
// ---------------------------------------------------------------------------
app.get('/api/shipments/:trackingId', async (req, res) => {
  const trackingId = String(req.params.trackingId || '').trim().toUpperCase();
  if (!ID_REGEX.test(trackingId)) {
    res.status(400).json({ error: 'Invalid tracking ID format.' });
    return;
  }
  try {
    const row = await getShipmentByTrackingId(trackingId);
    if (!row) {
      res.status(404).json({ error: 'Shipment not found.' });
      return;
    }
    res.json({ shipment: row });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to retrieve shipment.';
    res.status(500).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Protected Shipment Listing (owner or verified admin)
// ---------------------------------------------------------------------------
app.get('/api/shipments', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    await getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? '');
    const rows = await listShipments(uid, isAdminUser(req));
    res.json({ shipments: rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to list shipments.';
    res.status(500).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Admin: Update Shipment Transit Status & Append Checkpoint
// ---------------------------------------------------------------------------
app.patch(
  '/api/shipments/:trackingId/status',
  requireAuth,
  async (req: AuthRequest, res) => {
    if (!isAdminUser(req)) {
      res.status(403).json({ error: 'Admin access required.' });
      return;
    }
    const trackingId = String(req.params.trackingId || '').trim().toUpperCase();
    const status = String(req.body?.status || '') as DbCheckpoint['stage'];
    const currentLocation = String(req.body?.currentLocation || '').trim().slice(0, 100);
    const note = String(req.body?.note || '').trim().slice(0, 220);

    if (!ID_REGEX.test(trackingId) || !VALID_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid tracking ID or status.' });
      return;
    }

    const stageIdx = STATUS_ORDER.indexOf(status);
    const progressPct =
      status === 'delivered'
        ? 100
        : status === 'cancelled'
          ? 0
          : Math.max(15, Math.min(95, (stageIdx + 1) * 18));

    try {
      await getOrCreateUser(
        req.user!.uid,
        req.user!.email ?? '',
        req.user!.name ?? '',
      );
      const updated = await updateShipmentStatus({
        trackingId,
        status,
        currentLocation: currentLocation || 'Dispatch Hub',
        progressPct,
        note: note || `Status updated to ${status.replace(/_/g, ' ')}.`,
      });
      if (!updated) {
        res.status(404).json({ error: 'Shipment not found.' });
        return;
      }
      res.json({ shipment: updated });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to update status.';
      res.status(500).json({ error: message });
    }
  },
);

// ---------------------------------------------------------------------------
// Admin: Seed Sample Corridor Manifests
// ---------------------------------------------------------------------------
app.post('/api/shipments/seed', requireAuth, async (req: AuthRequest, res) => {
  if (!isAdminUser(req)) {
    res.status(403).json({ error: 'Admin access required.' });
    return;
  }
  const samples = Array.isArray(req.body?.samples) ? req.body.samples : [];
  if (samples.length === 0 || samples.length > 10) {
    res.status(400).json({ error: 'Provide between 1 and 10 sample shipments.' });
    return;
  }
  try {
    await getOrCreateUser(
      req.user!.uid,
      req.user!.email ?? '',
      req.user!.name ?? '',
    );
    await upsertSeedShipments(req.user!.uid, samples);
    res.json({ ok: true, count: samples.length });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to seed sample shipments.';
    res.status(500).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Protected: Create Booking + Companion Shipment Atomically
// ---------------------------------------------------------------------------
app.post('/api/bookings', requireAuth, async (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const bookingId = String(b.bookingId || '').trim();
  const trackingId = String(b.trackingId || '').trim().toUpperCase();
  const serviceType = String(b.serviceType || '').trim();
  const originCity = String(b.originCity || '').trim().slice(0, 80);
  const destinationCity = String(b.destinationCity || '').trim().slice(0, 80);
  const pickupAddress = String(b.pickupAddress || '').trim().slice(0, 240);
  const deliveryAddress = String(b.deliveryAddress || '').trim().slice(0, 240);
  const pickupDate = String(b.pickupDate || '').trim().slice(0, 40);
  const contactName = String(b.contactName || '').trim().slice(0, 100);
  const contactEmail = String(b.contactEmail || '').trim().slice(0, 120);
  const contactPhone = String(b.contactPhone || '').trim().slice(0, 32);
  const companyName = String(b.companyName || '').trim().slice(0, 120);
  const weightKg = Number(b.weightKg);
  const packages = Math.max(1, Math.round(Number(b.packages) || 1));
  const estimatedCostInr = Math.max(0, Math.round(Number(b.estimatedCostInr) || 0));

  if (
    !ID_REGEX.test(bookingId) ||
    !ID_REGEX.test(trackingId) ||
    !VALID_SERVICES.has(serviceType) ||
    originCity.length < 2 ||
    destinationCity.length < 2 ||
    pickupAddress.length < 5 ||
    deliveryAddress.length < 5 ||
    contactName.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) ||
    contactPhone.length < 6 ||
    !Number.isFinite(weightKg) ||
    weightKg <= 0 ||
    weightKg > 500000
  ) {
    res.status(400).json({ error: 'Please verify all required booking fields.' });
    return;
  }

  try {
    const uid = req.user!.uid;
    await getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? '');

    const result = await createBookingWithShipment({
      bookingId,
      trackingId,
      ownerUid: uid,
      serviceType,
      originCity,
      destinationCity,
      pickupAddress,
      deliveryAddress,
      pickupDate: pickupDate || new Date().toISOString().split('T')[0],
      contactName,
      contactEmail,
      contactPhone,
      companyName,
      weightKg,
      packages: Math.min(50000, packages),
      dimensions: b.dimensions ? String(b.dimensions).trim().slice(0, 80) : undefined,
      specialNotes: b.specialNotes ? String(b.specialNotes).trim().slice(0, 400) : undefined,
      cargoDescription: String(b.cargoDescription || `${serviceType} commercial consignment`)
        .trim()
        .slice(0, 240),
      insuranceOptIn: Boolean(b.insuranceOptIn),
      estimatedCostInr,
      etaDate: String(b.etaDate || 'Pending confirmation').trim().slice(0, 40),
      vehicleRef: String(b.vehicleRef || 'Assigned at dispatch').trim().slice(0, 60),
      initialCheckpoint: {
        stage: 'booked',
        location: `${originCity} Dispatch Terminal`,
        timestamp:
          new Date().toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }) + ' IST',
        note: `Booking confirmed (${bookingId}). Pickup scheduled for ${pickupDate}.`,
      },
    });

    res.status(201).json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to create booking.';
    res.status(500).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Protected: List Private Bookings (owner or verified admin)
// ---------------------------------------------------------------------------
app.get('/api/bookings', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    await getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? '');
    const rows = await listBookings(uid, isAdminUser(req));
    res.json({ bookings: rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to fetch bookings.';
    res.status(500).json({ error: message });
  }
});

// ---------------------------------------------------------------------------
// Protected: Cancel Booking & Shipment Atomically
// ---------------------------------------------------------------------------
app.post(
  '/api/bookings/:bookingId/cancel',
  requireAuth,
  async (req: AuthRequest, res) => {
    const bookingId = String(req.params.bookingId || '').trim();
    if (!ID_REGEX.test(bookingId)) {
      res.status(400).json({ error: 'Invalid booking ID.' });
      return;
    }
    try {
      const outcome = await cancelBookingAndShipment(
        bookingId,
        req.user!.uid,
        isAdminUser(req),
      );
      if (outcome === 'not_found') {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      if (outcome === 'forbidden') {
        res.status(403).json({ error: 'Not authorized to cancel this booking.' });
        return;
      }
      if (outcome === 'terminal') {
        res.status(409).json({ error: 'Booking is already completed or cancelled.' });
        return;
      }
      res.json({ ok: true });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to cancel booking.';
      res.status(500).json({ error: message });
    }
  },
);

// ---------------------------------------------------------------------------
// Protected: Create & List Enquiries (Quotes, Contact, Careers)
// ---------------------------------------------------------------------------
app.post('/api/enquiries', requireAuth, async (req: AuthRequest, res) => {
  const b = req.body ?? {};
  const enquiryId = String(b.enquiryId || '').trim();
  const type = String(b.type || 'contact');
  const name = String(b.name || '').trim().slice(0, 100);
  const email = String(b.email || '').trim().slice(0, 120);
  const phone = String(b.phone || '').trim().slice(0, 32);
  const message = String(b.message || '').trim().slice(0, 1000);

  if (
    !ID_REGEX.test(enquiryId) ||
    !['quote', 'contact', 'career'].includes(type) ||
    name.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    phone.length < 6 ||
    message.length < 4
  ) {
    res.status(400).json({ error: 'Please complete all required enquiry fields.' });
    return;
  }

  try {
    const uid = req.user!.uid;
    await getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? '');
    const row = await createEnquiry({
      enquiryId,
      ownerUid: uid,
      type,
      name,
      email,
      phone,
      companyName: b.companyName ? String(b.companyName).trim().slice(0, 120) : undefined,
      serviceType: b.serviceType ? String(b.serviceType).trim().slice(0, 40) : undefined,
      loadWeightTonnes:
        b.loadWeightTonnes !== undefined && Number.isFinite(Number(b.loadWeightTonnes))
          ? Math.max(0, Math.min(10000, Number(b.loadWeightTonnes)))
          : undefined,
      roleApplied: b.roleApplied ? String(b.roleApplied).trim().slice(0, 100) : undefined,
      message,
    });
    res.status(201).json({ enquiry: row });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : 'Unable to submit enquiry.';
    res.status(500).json({ error: msg });
  }
});

app.get('/api/enquiries', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    await getOrCreateUser(uid, req.user!.email ?? '', req.user!.name ?? '');
    const rows = await listEnquiries(uid, isAdminUser(req));
    res.json({ enquiries: rows });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : 'Unable to fetch enquiries.';
    res.status(500).json({ error: msg });
  }
});

// ---------------------------------------------------------------------------
// Vite Dev Middleware / Production Static Assets
// ---------------------------------------------------------------------------
async function startServer() {
  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  const port = Number(process.env['PORT'] || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`NextGen Cargo server running on http://0.0.0.0:${port}`);
  });
}

void startServer();
