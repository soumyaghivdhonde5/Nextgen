import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  bookings,
  enquiries,
  shipments,
  users,
  type DbCheckpoint,
} from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName = '',
) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email, displayName })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database operation failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function getShipmentByTrackingId(trackingId: string) {
  try {
    const rows = await db
      .select({
        trackingId: shipments.trackingId,
        ownerId: shipments.ownerUid,
        serviceType: shipments.serviceType,
        originCity: shipments.originCity,
        destinationCity: shipments.destinationCity,
        currentLocation: shipments.currentLocation,
        status: shipments.status,
        weightKg: shipments.weightKg,
        packages: shipments.packages,
        cargoDescription: shipments.cargoDescription,
        etaDate: shipments.etaDate,
        vehicleRef: shipments.vehicleRef,
        progressPct: shipments.progressPct,
        checkpoints: shipments.checkpoints,
        createdAt: shipments.createdAt,
        updatedAt: shipments.updatedAt,
      })
      .from(shipments)
      .where(eq(shipments.trackingId, trackingId))
      .limit(1);
    return rows[0] ?? null;
  } catch (error) {
    console.error('Database shipment lookup failed:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function listShipments(uid: string, isAdmin: boolean) {
  try {
    const baseQuery = db
      .select({
        trackingId: shipments.trackingId,
        ownerId: shipments.ownerUid,
        serviceType: shipments.serviceType,
        originCity: shipments.originCity,
        destinationCity: shipments.destinationCity,
        currentLocation: shipments.currentLocation,
        status: shipments.status,
        weightKg: shipments.weightKg,
        packages: shipments.packages,
        cargoDescription: shipments.cargoDescription,
        etaDate: shipments.etaDate,
        vehicleRef: shipments.vehicleRef,
        progressPct: shipments.progressPct,
        checkpoints: shipments.checkpoints,
        createdAt: shipments.createdAt,
        updatedAt: shipments.updatedAt,
      })
      .from(shipments);

    if (isAdmin) {
      return await baseQuery.orderBy(desc(shipments.createdAt)).limit(50);
    }
    return await baseQuery
      .where(eq(shipments.ownerUid, uid))
      .orderBy(desc(shipments.createdAt))
      .limit(50);
  } catch (error) {
    console.error('Database shipment list failed:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export interface CreateBookingWithShipmentInput {
  bookingId: string;
  trackingId: string;
  ownerUid: string;
  serviceType: string;
  originCity: string;
  destinationCity: string;
  pickupAddress: string;
  deliveryAddress: string;
  pickupDate: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  companyName: string;
  weightKg: number;
  packages: number;
  dimensions?: string;
  specialNotes?: string;
  cargoDescription: string;
  insuranceOptIn: boolean;
  estimatedCostInr: number;
  etaDate: string;
  vehicleRef: string;
  initialCheckpoint: DbCheckpoint;
}

export async function createBookingWithShipment(
  input: CreateBookingWithShipmentInput,
) {
  try {
    return await db.transaction(async (tx) => {
      const [shipmentRow] = await tx
        .insert(shipments)
        .values({
          trackingId: input.trackingId,
          ownerUid: input.ownerUid,
          serviceType: input.serviceType,
          originCity: input.originCity,
          destinationCity: input.destinationCity,
          currentLocation: `${input.originCity} Dispatch Terminal`,
          status: 'booked',
          weightKg: input.weightKg,
          packages: input.packages,
          cargoDescription: input.cargoDescription,
          etaDate: input.etaDate,
          vehicleRef: input.vehicleRef,
          progressPct: 12,
          checkpoints: [input.initialCheckpoint],
        })
        .returning();

      const [bookingRow] = await tx
        .insert(bookings)
        .values({
          bookingId: input.bookingId,
          trackingId: input.trackingId,
          ownerUid: input.ownerUid,
          serviceType: input.serviceType,
          originCity: input.originCity,
          destinationCity: input.destinationCity,
          pickupAddress: input.pickupAddress,
          deliveryAddress: input.deliveryAddress,
          pickupDate: input.pickupDate,
          contactName: input.contactName,
          contactEmail: input.contactEmail,
          contactPhone: input.contactPhone,
          companyName: input.companyName,
          weightKg: input.weightKg,
          packages: input.packages,
          dimensions: input.dimensions ?? null,
          specialNotes: input.specialNotes ?? null,
          insuranceOptIn: input.insuranceOptIn,
          estimatedCostInr: input.estimatedCostInr,
          status: 'booked',
        })
        .returning();

      return { shipment: shipmentRow, booking: bookingRow };
    });
  } catch (error) {
    console.error('Database booking transaction failed:', error);
    throw new Error('Could not create booking. Please try again later.', {
      cause: error,
    });
  }
}

export async function listBookings(uid: string, isAdmin: boolean) {
  try {
    const baseQuery = db
      .select({
        bookingId: bookings.bookingId,
        trackingId: bookings.trackingId,
        ownerId: bookings.ownerUid,
        serviceType: bookings.serviceType,
        originCity: bookings.originCity,
        destinationCity: bookings.destinationCity,
        pickupAddress: bookings.pickupAddress,
        deliveryAddress: bookings.deliveryAddress,
        pickupDate: bookings.pickupDate,
        contactName: bookings.contactName,
        contactEmail: bookings.contactEmail,
        contactPhone: bookings.contactPhone,
        companyName: bookings.companyName,
        weightKg: bookings.weightKg,
        packages: bookings.packages,
        dimensions: bookings.dimensions,
        specialNotes: bookings.specialNotes,
        insuranceOptIn: bookings.insuranceOptIn,
        estimatedCostInr: bookings.estimatedCostInr,
        status: bookings.status,
        createdAt: bookings.createdAt,
        updatedAt: bookings.updatedAt,
      })
      .from(bookings);

    if (isAdmin) {
      return await baseQuery.orderBy(desc(bookings.createdAt)).limit(50);
    }
    return await baseQuery
      .where(eq(bookings.ownerUid, uid))
      .orderBy(desc(bookings.createdAt))
      .limit(50);
  } catch (error) {
    console.error('Database booking list failed:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}

export async function cancelBookingAndShipment(
  bookingId: string,
  requesterUid: string,
  isAdmin: boolean,
): Promise<'ok' | 'not_found' | 'forbidden' | 'terminal'> {
  try {
    return await db.transaction(async (tx) => {
      const [existingBooking] = await tx
        .select()
        .from(bookings)
        .where(eq(bookings.bookingId, bookingId))
        .limit(1);

      if (!existingBooking) return 'not_found';
      if (!isAdmin && existingBooking.ownerUid !== requesterUid) {
        return 'forbidden';
      }
      if (
        existingBooking.status === 'delivered' ||
        existingBooking.status === 'cancelled'
      ) {
        return 'terminal';
      }

      const [existingShipment] = await tx
        .select()
        .from(shipments)
        .where(eq(shipments.trackingId, existingBooking.trackingId))
        .limit(1);

      const nextCheckpoints: DbCheckpoint[] = [
        ...(existingShipment?.checkpoints ?? []).slice(-9),
        {
          stage: 'cancelled',
          location: 'Client Portal',
          timestamp:
            new Date().toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }) + ' IST',
          note: isAdmin
            ? 'Booking cancelled by dispatch admin.'
            : 'Booking cancelled by account owner.',
        },
      ];

      await tx
        .update(bookings)
        .set({ status: 'cancelled', updatedAt: new Date() })
        .where(eq(bookings.bookingId, bookingId));

      await tx
        .update(shipments)
        .set({
          status: 'cancelled',
          checkpoints: nextCheckpoints,
          updatedAt: new Date(),
        })
        .where(eq(shipments.trackingId, existingBooking.trackingId));

      return 'ok';
    });
  } catch (error) {
    console.error('Database cancellation failed:', error);
    throw new Error('Could not cancel booking. Please try again later.', {
      cause: error,
    });
  }
}

export async function updateShipmentStatus(params: {
  trackingId: string;
  status: DbCheckpoint['stage'];
  currentLocation: string;
  progressPct: number;
  note: string;
}) {
  try {
    return await db.transaction(async (tx) => {
      const [existing] = await tx
        .select()
        .from(shipments)
        .where(eq(shipments.trackingId, params.trackingId))
        .limit(1);

      if (!existing) return null;

      const updatedCheckpoints: DbCheckpoint[] = [
        ...existing.checkpoints.slice(-9),
        {
          stage: params.status,
          location: params.currentLocation,
          timestamp:
            new Date().toLocaleString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            }) + ' IST',
          note: params.note,
        },
      ];

      const [updated] = await tx
        .update(shipments)
        .set({
          status: params.status,
          currentLocation: params.currentLocation,
          progressPct: params.progressPct,
          checkpoints: updatedCheckpoints,
          updatedAt: new Date(),
        })
        .where(eq(shipments.trackingId, params.trackingId))
        .returning();

      await tx
        .update(bookings)
        .set({ status: params.status, updatedAt: new Date() })
        .where(eq(bookings.trackingId, params.trackingId));

      return updated;
    });
  } catch (error) {
    console.error('Database status update failed:', error);
    throw new Error('Could not update shipment status. Please try again later.', {
      cause: error,
    });
  }
}

export async function upsertSeedShipments(
  ownerUid: string,
  samples: Array<{
    trackingId: string;
    serviceType: string;
    originCity: string;
    destinationCity: string;
    currentLocation: string;
    status: string;
    weightKg: number;
    packages: number;
    cargoDescription: string;
    etaDate: string;
    vehicleRef: string;
    progressPct: number;
    checkpoints: DbCheckpoint[];
  }>,
) {
  try {
    await db.transaction(async (tx) => {
      for (const s of samples) {
        await tx
          .insert(shipments)
          .values({
            trackingId: s.trackingId,
            ownerUid,
            serviceType: s.serviceType,
            originCity: s.originCity,
            destinationCity: s.destinationCity,
            currentLocation: s.currentLocation,
            status: s.status,
            weightKg: s.weightKg,
            packages: s.packages,
            cargoDescription: s.cargoDescription,
            etaDate: s.etaDate,
            vehicleRef: s.vehicleRef,
            progressPct: s.progressPct,
            checkpoints: s.checkpoints,
          })
          .onConflictDoUpdate({
            target: shipments.trackingId,
            set: {
              currentLocation: s.currentLocation,
              status: s.status,
              progressPct: s.progressPct,
              checkpoints: s.checkpoints,
              updatedAt: new Date(),
            },
          });
      }
    });
  } catch (error) {
    console.error('Database sample seeding failed:', error);
    throw new Error('Could not seed sample shipments. Please try again later.', {
      cause: error,
    });
  }
}

export async function createEnquiry(input: {
  enquiryId: string;
  ownerUid: string;
  type: string;
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  serviceType?: string;
  loadWeightTonnes?: number;
  roleApplied?: string;
  message: string;
}) {
  try {
    const [row] = await db
      .insert(enquiries)
      .values({
        enquiryId: input.enquiryId,
        ownerUid: input.ownerUid,
        type: input.type,
        name: input.name,
        email: input.email,
        phone: input.phone,
        companyName: input.companyName ?? null,
        serviceType: input.serviceType ?? null,
        loadWeightTonnes:
          typeof input.loadWeightTonnes === 'number'
            ? input.loadWeightTonnes
            : null,
        roleApplied: input.roleApplied ?? null,
        message: input.message,
        status: 'new',
      })
      .returning();
    return row;
  } catch (error) {
    console.error('Database enquiry insert failed:', error);
    throw new Error('Could not submit enquiry. Please try again later.', {
      cause: error,
    });
  }
}

export async function listEnquiries(uid: string, isAdmin: boolean) {
  try {
    const baseQuery = db.select().from(enquiries);
    if (isAdmin) {
      return await baseQuery.orderBy(desc(enquiries.createdAt)).limit(50);
    }
    return await baseQuery
      .where(eq(enquiries.ownerUid, uid))
      .orderBy(desc(enquiries.createdAt))
      .limit(50);
  } catch (error) {
    console.error('Database enquiry list failed:', error);
    throw new Error('Database query failed. Please try again later.', {
      cause: error,
    });
  }
}
