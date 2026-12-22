import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface DbCheckpoint {
  stage:
    | 'booked'
    | 'picked_up'
    | 'in_transit'
    | 'customs_hub'
    | 'out_for_delivery'
    | 'delivered'
    | 'cancelled';
  location: string;
  timestamp: string;
  note: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Non-PII operational tracking records (safe for exact trackingId lookup)
export const shipments = pgTable('shipments', {
  trackingId: text('tracking_id').primaryKey(),
  ownerUid: text('owner_uid')
    .notNull()
    .references(() => users.uid),
  serviceType: text('service_type').notNull(),
  originCity: text('origin_city').notNull(),
  destinationCity: text('destination_city').notNull(),
  currentLocation: text('current_location').notNull(),
  status: text('status').notNull().default('booked'),
  weightKg: doublePrecision('weight_kg').notNull(),
  packages: integer('packages').notNull(),
  cargoDescription: text('cargo_description').notNull(),
  etaDate: text('eta_date').notNull(),
  vehicleRef: text('vehicle_ref').notNull(),
  progressPct: integer('progress_pct').notNull().default(12),
  checkpoints: jsonb('checkpoints').$type<DbCheckpoint[]>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Private freight booking records containing shipper PII
export const bookings = pgTable('bookings', {
  bookingId: text('booking_id').primaryKey(),
  trackingId: text('tracking_id')
    .notNull()
    .unique()
    .references(() => shipments.trackingId),
  ownerUid: text('owner_uid')
    .notNull()
    .references(() => users.uid),
  serviceType: text('service_type').notNull(),
  originCity: text('origin_city').notNull(),
  destinationCity: text('destination_city').notNull(),
  pickupAddress: text('pickup_address').notNull(),
  deliveryAddress: text('delivery_address').notNull(),
  pickupDate: text('pickup_date').notNull(),
  contactName: text('contact_name').notNull(),
  contactEmail: text('contact_email').notNull(),
  contactPhone: text('contact_phone').notNull(),
  companyName: text('company_name').notNull().default(''),
  weightKg: doublePrecision('weight_kg').notNull(),
  packages: integer('packages').notNull(),
  dimensions: text('dimensions'),
  specialNotes: text('special_notes'),
  insuranceOptIn: boolean('insurance_opt_in').notNull().default(false),
  estimatedCostInr: integer('estimated_cost_inr').notNull(),
  status: text('status').notNull().default('booked'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Private quote requests, contact messages, and career applications
export const enquiries = pgTable('enquiries', {
  enquiryId: text('enquiry_id').primaryKey(),
  ownerUid: text('owner_uid')
    .notNull()
    .references(() => users.uid),
  type: text('type').notNull(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  companyName: text('company_name'),
  serviceType: text('service_type'),
  loadWeightTonnes: doublePrecision('load_weight_tonnes'),
  roleApplied: text('role_applied'),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  shipments: many(shipments),
  bookings: many(bookings),
  enquiries: many(enquiries),
}));

export const shipmentsRelations = relations(shipments, ({ one }) => ({
  owner: one(users, {
    fields: [shipments.ownerUid],
    references: [users.uid],
  }),
  booking: one(bookings, {
    fields: [shipments.trackingId],
    references: [bookings.trackingId],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  owner: one(users, {
    fields: [bookings.ownerUid],
    references: [users.uid],
  }),
  shipment: one(shipments, {
    fields: [bookings.trackingId],
    references: [shipments.trackingId],
  }),
}));

export const enquiriesRelations = relations(enquiries, ({ one }) => ({
  owner: one(users, {
    fields: [enquiries.ownerUid],
    references: [users.uid],
  }),
}));
