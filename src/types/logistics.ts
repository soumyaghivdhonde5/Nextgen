export type PageRoute =
  | 'home'
  | 'services'
  | 'track'
  | 'booking'
  | 'about'
  | 'contact';

export type ServiceCode =
  | '3PL'
  | 'FTL'
  | 'PTL'
  | 'AIR'
  | 'OCEAN'
  | 'COLD_CHAIN';

export type ShipmentStatus =
  | 'booked'
  | 'picked_up'
  | 'in_transit'
  | 'customs_hub'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface TrackingCheckpoint {
  stage: ShipmentStatus;
  location: string;
  timestamp: string;
  note: string;
}

export interface ShipmentRecord {
  trackingId: string;
  ownerId: string;
  serviceType: ServiceCode;
  originCity: string;
  destinationCity: string;
  currentLocation: string;
  status: ShipmentStatus;
  weightKg: number;
  packages: number;
  cargoDescription: string;
  etaDate: string;
  vehicleRef: string;
  progressPct: number;
  checkpoints: TrackingCheckpoint[];
  createdAt?: unknown;
  updatedAt?: unknown;
  isDemoSample?: boolean;
}

export interface BookingRecord {
  bookingId: string;
  trackingId: string;
  ownerId: string;
  serviceType: ServiceCode;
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
  insuranceOptIn?: boolean;
  estimatedCostInr: number;
  status: ShipmentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EnquiryType = 'quote' | 'contact' | 'career';

export interface EnquiryRecord {
  enquiryId: string;
  ownerId: string;
  type: EnquiryType;
  name: string;
  email: string;
  phone: string;
  companyName?: string;
  serviceType?: string;
  loadWeightTonnes?: number;
  roleApplied?: string;
  message: string;
  status: 'new' | 'reviewed' | 'resolved';
  createdAt?: unknown;
}

export interface ServiceOffering {
  code: ServiceCode;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  transitWindow: string;
  capacityRange: string;
  coverage: string;
  baseRatePerKg: number;
  minChargeInr: number;
  imageUrl: string;
  imageAlt: string;
  highlights: string[];
  idealFor: string[];
}
