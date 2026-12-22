import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Database,
  LogIn,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  INDIAN_HUBS,
  SAMPLE_SHIPMENTS,
  SERVICE_NAMES,
  SERVICE_OFFERINGS,
  STATUS_LABELS,
  estimateFreightCost,
  formatInr,
  generateBookingId,
  generateTrackingId,
} from '../data/logisticsData';
import { ADMIN_EMAIL, authFetch } from '../lib/firebase';
import { BookingRecord, ServiceCode } from '../types/logistics';
import { MediaFrame } from '../components/MediaFrame';

interface BookingPageProps {
  user: User | null;
  initialService: ServiceCode;
  onTrackId: (trackingId: string) => void;
  onSignIn: () => Promise<User | null>;
}

type BookingTab = 'new' | 'history';

export const BookingPage: React.FC<BookingPageProps> = ({
  user,
  initialService,
  onTrackId,
  onSignIn,
}) => {
  const [activeTab, setActiveTab] = useState<BookingTab>('new');
  const [serviceType, setServiceType] = useState<ServiceCode>(initialService || 'FTL');
  const [originCity, setOriginCity] = useState('New Delhi NCR');
  const [destinationCity, setDestinationCity] = useState('Mumbai');
  const [pickupDate, setPickupDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  });
  const [pickupAddress, setPickupAddress] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [weightKg, setWeightKg] = useState('2400');
  const [packages, setPackages] = useState('12');
  const [dimensions, setDimensions] = useState('');
  const [cargoDescription, setCargoDescription] = useState('');
  const [insuranceOptIn, setInsuranceOptIn] = useState(true);
  const [contactName, setContactName] = useState(user?.displayName || '');
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState(user?.email || '');
  const [contactPhone, setContactPhone] = useState('');
  const [specialNotes, setSpecialNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<{
    bookingId: string;
    trackingId: string;
    totalInr: number;
    estimatedDays: string;
  } | null>(null);

  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedMessage, setSeedMessage] = useState('');

  const isAdmin = Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  useEffect(() => {
    setServiceType(initialService);
  }, [initialService]);

  useEffect(() => {
    if (user) {
      if (!contactName && user.displayName) setContactName(user.displayName);
      if (!contactEmail && user.email) setContactEmail(user.email);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const estimate = estimateFreightCost({
    serviceType,
    originCity,
    destinationCity,
    weightKg: parseFloat(weightKg) || 100,
    insuranceOptIn,
  });

  const loadBookings = async () => {
    if (!user) {
      setBookings([]);
      return;
    }
    setLoadingBookings(true);
    try {
      const response = await authFetch('/api/bookings');
      if (response.ok) {
        const body = (await response.json()) as { bookings?: BookingRecord[] };
        setBookings(body.bookings || []);
      } else {
        setBookings([]);
      }
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
      setBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'history') {
      void loadBookings();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, user, isAdmin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedWeight = Number(weightKg);
    const parsedPackages = Math.max(1, Math.round(Number(packages) || 1));

    if (!parsedWeight || parsedWeight <= 0) {
      setErrorMsg('Please enter a valid positive cargo weight in kg.');
      return;
    }
    if (pickupAddress.trim().length < 5 || deliveryAddress.trim().length < 5) {
      setErrorMsg('Please enter complete pickup and delivery addresses.');
      return;
    }
    if (contactName.trim().length < 2) {
      setErrorMsg('Please enter a contact person name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setErrorMsg('Please enter a valid contact email address.');
      return;
    }
    if (contactPhone.trim().length < 6) {
      setErrorMsg('Please enter a valid contact phone number.');
      return;
    }

    setSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await onSignIn();
      }
      if (!activeUser) {
        setErrorMsg('Please sign in with Google to save your booking and receive a live tracking ID.');
        setSubmitting(false);
        return;
      }

      const trackingId = generateTrackingId();
      const bookingId = generateBookingId();

      const etaObj = new Date(pickupDate || Date.now());
      etaObj.setDate(
        etaObj.getDate() + (serviceType === 'AIR' ? 2 : serviceType === 'OCEAN' ? 10 : 3),
      );
      const etaDate = etaObj.toLocaleDateString('en-IN', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });

      const vehicleMap: Record<ServiceCode, string> = {
        FTL: 'Assigned · Closed Cargo Container',
        PTL: 'Assigned · Packers & Movers Van',
        COLD_CHAIN: 'Assigned · Loading Crew & Dock Unit',
        AIR: 'Assigned · Door-to-Door Express Van',
        OCEAN: 'Assigned · Relocation Carrier Truck',
        '3PL': 'Assigned · Warehouse Bay Allocation',
      };

      const response = await authFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          bookingId,
          trackingId,
          serviceType,
          originCity,
          destinationCity,
          pickupAddress: pickupAddress.trim().slice(0, 240),
          deliveryAddress: deliveryAddress.trim().slice(0, 240),
          pickupDate,
          contactName: contactName.trim().slice(0, 100),
          contactEmail: contactEmail.trim().slice(0, 120),
          contactPhone: contactPhone.trim().slice(0, 32),
          companyName: companyName.trim().slice(0, 120),
          weightKg: Math.min(500000, Math.max(1, parsedWeight)),
          packages: Math.min(50000, parsedPackages),
          dimensions: dimensions.trim() || undefined,
          specialNotes: specialNotes.trim() || undefined,
          cargoDescription: (cargoDescription.trim() || `${SERVICE_NAMES[serviceType]} commercial consignment`).slice(0, 240),
          insuranceOptIn,
          estimatedCostInr: estimate.totalInr,
          etaDate,
          vehicleRef: vehicleMap[serviceType],
        }),
      });

      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Unable to complete booking.');
      }

      setConfirmation({
        bookingId,
        trackingId,
        totalInr: estimate.totalInr,
        estimatedDays: estimate.estimatedDays,
      });
      setPickupAddress('');
      setDeliveryAddress('');
      setCargoDescription('');
      setSpecialNotes('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to complete booking right now. Please verify your inputs and sign-in status.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelBooking = async (booking: BookingRecord) => {
    if (!user) return;
    try {
      const response = await authFetch(
        `/api/bookings/${encodeURIComponent(booking.bookingId)}/cancel`,
        { method: 'POST' },
      );
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Could not cancel booking.');
      }
      await loadBookings();
    } catch (err) {
      console.error('Cancellation failed:', err);
    }
  };

  const handleSeedSamples = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    setSeedMessage('');
    try {
      const response = await authFetch('/api/shipments/seed', {
        method: 'POST',
        body: JSON.stringify({ samples: SAMPLE_SHIPMENTS }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Seeding failed.');
      }
      setSeedMessage('4 sample tracking shipments published.');
    } catch (err) {
      setSeedMessage(
        err instanceof Error ? err.message : 'Unable to seed sample shipments.',
      );
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="bg-[#F4F6F8] min-h-screen">
      {/* Header Banner */}
      <section className="no-print relative pt-32 pb-16 bg-[#0A0A0A] text-white">
        <div className="absolute inset-0">
          <MediaFrame
            src={BRAND_ASSETS.loadingBay}
            alt="NextGen Cargo team loading shrink-wrapped freight at modern dock"
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/95 via-[#0A0A0A]/82 to-[#0A0A0A]/55"
          />
        </div>
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#079FC0] mb-3">
              Online Freight Booking
            </p>
            <h1
              className="font-display font-bold tracking-tight text-white leading-[1.08] mb-3"
              style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.2rem)' }}
            >
              Schedule your move with instant rate estimation
            </h1>
            <p className="text-sm sm:text-base text-neutral-200 leading-relaxed">
              Every confirmed booking generates a permanent digital tracking ID
              so you can follow your shipment from pickup to safe delivery.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-white/10 backdrop-blur-sm rounded-lg border border-white/10 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('new')}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'new'
                  ? 'bg-[#079FC0] text-white'
                  : 'text-neutral-200 hover:text-white'
              }`}
            >
              New Booking
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                activeTab === 'history'
                  ? 'bg-[#079FC0] text-white'
                  : 'text-neutral-200 hover:text-white'
              }`}
            >
              {isAdmin ? 'All Bookings' : 'My Bookings'}
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-12">
        {activeTab === 'new' ? (
          confirmation ? (
            <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-lg p-8 sm:p-10">
              <div className="flex items-center gap-3 text-emerald-700 mb-4">
                <CheckCircle2 className="w-7 h-7 shrink-0" />
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Freight Booking Confirmed
                </h2>
              </div>
              <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Your shipment has been saved to NextGen Cargo Dispatch. Use the
                waybill tracking ID below to monitor real-time corridor updates.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-md p-5 mb-6">
                <div>
                  <p className="text-xs text-neutral-500">Waybill Tracking ID</p>
                  <p className="font-mono text-xl font-bold text-[#079FC0] mt-0.5">
                    {confirmation.trackingId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">Booking Reference</p>
                  <p className="font-mono text-base font-semibold text-[#0A0A0A] mt-1">
                    {confirmation.bookingId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">Estimated Total (incl. GST)</p>
                  <p className="font-mono text-base font-semibold text-[#0A0A0A] mt-0.5 tabular-nums">
                    {formatInr(confirmation.totalInr)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-neutral-500">Transit Window</p>
                  <p className="text-base font-semibold text-[#0A0A0A] mt-0.5">
                    {confirmation.estimatedDays}
                  </p>
                </div>
              </div>

              <div className="no-print flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onTrackId(confirmation.trackingId)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] transition-colors"
                >
                  Track Shipment Now
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md border border-slate-300 text-slate-800 hover:bg-slate-50 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  Print Receipt
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmation(null)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900"
                >
                  Book Another
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left Booking Form */}
              <div className="lg:col-span-8 space-y-8">
                {/* Step 1: Service Mode */}
                <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
                  <h2 className="font-display text-lg font-bold text-slate-900 mb-4">
                    1. Select Freight Mode
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {SERVICE_OFFERINGS.map((s) => {
                      const active = serviceType === s.code;
                      return (
                        <button
                          key={s.code}
                          type="button"
                          onClick={() => setServiceType(s.code)}
                          className={`p-3.5 text-left rounded-md border transition-colors ${
                            active
                              ? 'border-[#079FC0] bg-[#E6F6FA] text-[#0A0A0A]'
                              : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300'
                          }`}
                        >
                          <p className="font-mono text-xs font-semibold text-[#079FC0]">
                            {s.number}
                          </p>
                          <p className="text-sm font-semibold mt-0.5 leading-snug">
                            {s.shortTitle}
                          </p>
                          <p className="text-xs text-neutral-500 mt-1 tabular-nums">
                            From {formatInr(s.minChargeInr)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Route & Schedule */}
                <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    2. Route &amp; Pickup Schedule
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Origin Hub
                      </label>
                      <select
                        value={originCity}
                        onChange={(e) => setOriginCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                      >
                        {INDIAN_HUBS.map((hub) => (
                          <option key={hub} value={hub}>
                            {hub}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Destination Hub
                      </label>
                      <select
                        value={destinationCity}
                        onChange={(e) => setDestinationCity(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                      >
                        {INDIAN_HUBS.map((hub) => (
                          <option key={hub} value={hub}>
                            {hub}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Preferred Pickup Date
                      </label>
                      <input
                        type="date"
                        required
                        value={pickupDate}
                        onChange={(e) => setPickupDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-md text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Pickup Street Address
                      </label>
                      <input
                        type="text"
                        required
                        value={pickupAddress}
                        onChange={(e) => setPickupAddress(e.target.value)}
                        placeholder="Plot 22, IMT Manesar Sector 8"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Delivery Street Address
                      </label>
                      <input
                        type="text"
                        required
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Unit 9, Bhiwandi Logistics Park"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 3: Cargo Details */}
                <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    3. Cargo Specifications
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Gross Weight (kg)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="500000"
                        required
                        value={weightKg}
                        onChange={(e) => setWeightKg(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Packages / Pallets
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="50000"
                        required
                        value={packages}
                        onChange={(e) => setPackages(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Dimensions (optional)
                      </label>
                      <input
                        type="text"
                        value={dimensions}
                        onChange={(e) => setDimensions(e.target.value)}
                        placeholder="120 x 100 x 150 cm"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Commodity Description (shown on tracking waybill)
                    </label>
                    <input
                      type="text"
                      value={cargoDescription}
                      onChange={(e) => setCargoDescription(e.target.value)}
                      placeholder="Palletized industrial pumps, switchgear, cartons..."
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                  <label className="flex items-start gap-3 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={insuranceOptIn}
                      onChange={(e) => setInsuranceOptIn(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#079FC0] rounded"
                    />
                    <span className="text-sm text-neutral-700">
                      Add comprehensive transit cargo insurance (+3% of base
                      freight)
                    </span>
                  </label>
                </div>

                {/* Step 4: Shipper Contact */}
                <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8 space-y-5">
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    4. Shipper Contact (Kept Private)
                  </h2>
                  <p className="text-xs text-slate-500 -mt-3">
                    Contact details are stored in your private bookings record and never exposed on public waybill tracking lookups.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Contact Person Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Optional"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={contactEmail}
                        onChange={(e) => setContactEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactPhone}
                        onChange={(e) => setContactPhone(e.target.value)}
                        placeholder="+91 98100 00000"
                        className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#079FC0]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1.5">
                      Special Handling Instructions
                    </label>
                    <textarea
                      rows={2}
                      value={specialNotes}
                      onChange={(e) => setSpecialNotes(e.target.value)}
                      placeholder="Dock gate hours, forklift availability, temperature range..."
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-md text-sm text-slate-900 focus:outline-none focus:border-[#079FC0] resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Sticky Right Fare Summary */}
              <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-5">
                <div className="bg-[#0A0A0A] text-white rounded-lg border border-neutral-800 p-6 sm:p-7">
                  <h2 className="font-display text-lg font-bold mb-1">
                    Estimated Fare Summary
                  </h2>
                  <p className="text-xs text-neutral-400 mb-5">
                    {originCity} &rarr; {destinationCity} · ~{estimate.distanceKm.toLocaleString('en-IN')} km
                  </p>

                  <dl className="space-y-3 text-sm border-b border-white/10 pb-5 mb-5">
                    <div className="flex justify-between gap-2">
                      <dt className="text-neutral-300">Service</dt>
                      <dd className="font-medium text-white text-right">{SERVICE_NAMES[serviceType]}</dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-neutral-300">Transit Window</dt>
                      <dd className="font-medium text-[#079FC0]">
                        {estimate.estimatedDays}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-neutral-300">Base Freight</dt>
                      <dd className="font-mono tabular-nums">
                        {formatInr(estimate.baseFreight)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-neutral-300">Fuel Surcharge (10%)</dt>
                      <dd className="font-mono tabular-nums">
                        {formatInr(estimate.fuelSurcharge)}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-neutral-300">Transit Insurance</dt>
                      <dd className="font-mono tabular-nums">
                        {insuranceOptIn ? formatInr(estimate.insuranceFee) : 'Not added'}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-2">
                      <dt className="text-neutral-300">GST (18%)</dt>
                      <dd className="font-mono tabular-nums">
                        {formatInr(estimate.gstAmount)}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex items-baseline justify-between gap-2 mb-6">
                    <span className="text-sm font-medium text-neutral-300">
                      Estimated Total
                    </span>
                    <span className="font-display text-3xl font-bold text-white tabular-nums">
                      {formatInr(estimate.totalInr)}
                    </span>
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-rose-400 mb-4 leading-relaxed">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-5 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] disabled:opacity-60 transition-colors"
                  >
                    {submitting
                      ? 'Confirming Booking...'
                      : user
                        ? 'Confirm Freight Booking'
                        : 'Sign In & Confirm Booking'}
                  </button>

                  <div className="mt-4 flex items-start gap-2 text-xs text-neutral-400">
                    <ShieldCheck className="w-4 h-4 text-[#079FC0] shrink-0 mt-0.5" />
                    <span>
                      Final invoiced charges are verified after weighbridge scan at pickup.
                    </span>
                  </div>
                </div>
              </aside>
            </form>
          )
        ) : (
          /* MY BOOKINGS / ADMIN CONSOLE */
          <div className="space-y-6">
            {!user ? (
              <div className="bg-white border border-neutral-200 rounded-lg p-12 text-center max-w-lg mx-auto">
                <LogIn className="w-8 h-8 text-[#079FC0] mx-auto mb-3" />
                <h2 className="font-display text-xl font-bold text-[#0A0A0A] mb-2">
                  Sign in to view your bookings
                </h2>
                <p className="text-sm text-neutral-600 mb-6">
                  Your private booking records and contact details are protected behind your verified Google account.
                </p>
                <button
                  type="button"
                  onClick={() => void onSignIn()}
                  className="px-6 py-2.5 text-sm font-semibold rounded-md bg-[#0A0A0A] text-white hover:bg-neutral-800 transition-colors"
                >
                  Sign In with Google
                </button>
              </div>
            ) : (
              <>
                {isAdmin && (
                  <div className="bg-[#0A0A0A] text-white rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-neutral-800">
                    <div className="flex items-start gap-3">
                      <Database className="w-5 h-5 text-[#079FC0] shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold">
                          Admin Dispatch Tooling
                        </p>
                        <p className="text-xs text-neutral-400">
                          Publish the 4 sample corridor manifests so anyone can track and update them live.
                        </p>
                        {seedMessage && (
                          <p className="text-xs text-[#079FC0] mt-1">
                            {seedMessage}
                          </p>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={() => void handleSeedSamples()}
                      className="px-4 py-2 text-xs font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                    >
                      {seeding ? 'Seeding...' : 'Seed Sample Shipments'}
                    </button>
                  </div>
                )}

                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      {isAdmin ? 'All Freight Bookings' : 'My Freight Bookings'}
                    </h2>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {bookings.length} record{bookings.length === 1 ? '' : 's'}
                    </span>
                  </div>

                  {loadingBookings ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      Loading bookings...
                    </div>
                  ) : bookings.length === 0 ? (
                    <div className="p-10 text-center text-sm text-slate-500">
                      No freight bookings recorded yet.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-sm">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                            <th className="py-3 px-5">Waybill</th>
                            <th className="py-3 px-5">Route</th>
                            <th className="py-3 px-5">Service</th>
                            <th className="py-3 px-5">Pickup Date</th>
                            <th className="py-3 px-5">Estimate</th>
                            <th className="py-3 px-5">Status</th>
                            <th className="py-3 px-5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {bookings.map((b) => {
                            const canCancel =
                              b.status !== 'delivered' &&
                              b.status !== 'cancelled';
                            return (
                              <tr key={b.bookingId} className="hover:bg-slate-50">
                                <td className="py-3.5 px-5 font-mono font-semibold text-[#079FC0] whitespace-nowrap">
                                  {b.trackingId}
                                </td>
                                <td className="py-3.5 px-5 text-neutral-800 whitespace-nowrap">
                                  {b.originCity} &rarr; {b.destinationCity}
                                </td>
                                <td className="py-3.5 px-5 text-neutral-600 whitespace-nowrap">
                                  {SERVICE_NAMES[b.serviceType]}
                                </td>
                                <td className="py-3.5 px-5 text-neutral-600 tabular-nums whitespace-nowrap">
                                  {b.pickupDate}
                                </td>
                                <td className="py-3.5 px-5 font-mono text-[#0A0A0A] tabular-nums whitespace-nowrap">
                                  {formatInr(b.estimatedCostInr)}
                                </td>
                                <td className="py-3.5 px-5 text-neutral-800 font-medium whitespace-nowrap">
                                  {STATUS_LABELS[b.status]}
                                </td>
                                <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-3">
                                  <button
                                    type="button"
                                    onClick={() => onTrackId(b.trackingId)}
                                    className="text-xs font-semibold text-[#0A0A0A] hover:text-[#079FC0] underline underline-offset-2"
                                  >
                                    Track
                                  </button>
                                  {canCancel && (
                                    <button
                                      type="button"
                                      onClick={() => void handleCancelBooking(b)}
                                      className="text-xs font-medium text-rose-600 hover:text-rose-800"
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
