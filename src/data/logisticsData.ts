import {
  ServiceCode,
  ServiceOffering,
  ShipmentRecord,
  ShipmentStatus,
} from '../types/logistics';

export const COMPANY_INFO = {
  name: 'NextGen Cargo and Logistics',
  shortName: 'NextGen Cargo',
  tagline: 'We Pack. We Move. We Care.',
  brandMessage: 'Your Trusted Partner for Safe & Reliable Logistics Solutions',
  phoneRaw: '917249114418',
  phoneDisplay: '+91 72491 14418',
  phoneFormatted: '917249114418',
  phoneHref: 'tel:+917249114418',
  whatsappNumber: '917249114418',
  whatsappBase: 'https://wa.me/917249114418',
  email: 'sales@nextgencargo.in',
  emailHref: 'mailto:sales@nextgencargo.in',
  address: 'Plot 14, NH-48 Logistics Park, Sector 37, New Delhi NCR – 110045',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=NH-48+Logistics+Park+Sector+37+New+Delhi+110045',
};

export function buildWhatsAppLink(customMessage?: string): string {
  const text =
    customMessage ||
    'Hello NextGen Cargo and Logistics, I would like to enquire about your cargo and relocation services.';
  return `${COMPANY_INFO.whatsappBase}?text=${encodeURIComponent(text)}`;
}

export const BRAND_ASSETS = {
  logo: '/src/assets/images/ngc_cyan_logo_1797870605643.jpg',
  heroHighway: '/src/assets/images/ngc_hero_truck_1797870606909.jpg',
  packersMovers: '/src/assets/images/ngc_packers_movers_1797870607084.jpg',
  loadingBay: '/src/assets/images/ngc_loading_bay_1797870607497.jpg',
  doorToDoor: '/src/assets/images/ngc_door_to_door_1797870607844.jpg',
  warehouse3PL: '/src/assets/images/ngc_warehouse_cyan_1797870608107.jpg',
};

export const INDIAN_HUBS = [
  'New Delhi NCR',
  'Mumbai',
  'Bengaluru',
  'Chennai',
  'Hyderabad',
  'Pune',
  'Ahmedabad',
  'Kolkata',
  'Jaipur',
  'Surat',
  'Kochi',
  'Nagpur',
  'Lucknow',
  'Indore',
  'Guwahati',
  'Chandigarh',
  'Visakhapatnam',
  'Coimbatore',
];

export const HUB_COORDS: Record<string, { x: number; y: number }> = {
  'New Delhi NCR': { x: 42, y: 24 },
  Chandigarh: { x: 40, y: 18 },
  Jaipur: { x: 35, y: 31 },
  Lucknow: { x: 54, y: 31 },
  Ahmedabad: { x: 24, y: 46 },
  Surat: { x: 25, y: 52 },
  Indore: { x: 39, y: 48 },
  Mumbai: { x: 26, y: 60 },
  Pune: { x: 31, y: 63 },
  Nagpur: { x: 48, y: 52 },
  Kolkata: { x: 73, y: 44 },
  Guwahati: { x: 86, y: 30 },
  Hyderabad: { x: 46, y: 66 },
  Visakhapatnam: { x: 61, y: 61 },
  Bengaluru: { x: 43, y: 80 },
  Chennai: { x: 55, y: 80 },
  Coimbatore: { x: 40, y: 86 },
  Kochi: { x: 36, y: 90 },
};

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    code: 'FTL',
    number: '01',
    title: 'Cargo & Transportation',
    shortTitle: 'Cargo & Transportation',
    summary: 'Safe and reliable transportation of goods across India.',
    description:
      'Dedicated sealed containers, commercial trucks, and scheduled interstate freight built for manufacturers, wholesalers, distributors, and individual consignments with live waybill tracking.',
    transitWindow: '24 to 96 hrs pan-India',
    capacityRange: '500 kg to 35 MT loads',
    coverage: '420+ highway corridors',
    baseRatePerKg: 7.5,
    minChargeInr: 8500,
    imageUrl: BRAND_ASSETS.heroHighway,
    imageAlt: 'Modern white semi-trailer cargo truck driving along a city highway',
    highlights: [
      'Direct point-to-point transport with zero unnecessary trans-shipment',
      'Closed containers and heavy-duty trucks fitted with GPS monitoring',
      'Full transit documentation, e-way bill coordination, and digital e-POD',
      'Dedicated account support from dispatch booking to final handover',
    ],
    idealFor: ['Manufacturers', 'Wholesalers', 'Industrial Goods', 'Retail Supply'],
  },
  {
    code: 'PTL',
    number: '02',
    title: 'Packers & Movers',
    shortTitle: 'Packers & Movers',
    summary: 'Professional household and office relocation.',
    description:
      'End-to-end packing, protective wrapping, dismantling, labeling, transport, and unpacking managed by trained relocation crews using heavy-duty cartons, bubble wrap, and stretch film.',
    transitWindow: '1 to 5 days scheduled',
    capacityRange: '1 BHK to full corporate floor',
    coverage: '18,500+ Indian pin codes',
    baseRatePerKg: 10.5,
    minChargeInr: 4500,
    imageUrl: BRAND_ASSETS.packersMovers,
    imageAlt: 'Professional relocation team wrapping office chairs and packing cartons',
    highlights: [
      'Multi-layer protective packing for fragile electronics and furniture',
      'Systematic room-wise and desk-wise carton labeling',
      'Safe dismantling and reassembly of beds, racks, and office stations',
      'Optional transit insurance protection on high-value belongings',
    ],
    idealFor: ['Families', 'Corporate Offices', 'IT Parks', 'Banks & Retail'],
  },
  {
    code: 'COLD_CHAIN',
    number: '03',
    title: 'Loading & Unloading',
    shortTitle: 'Loading & Unloading',
    summary: 'Secure and efficient material handling.',
    description:
      'Trained material-handling teams equipped with hydraulic pallet jacks, trolleys, ramps, and lashing straps to prevent shifting, denting, or moisture damage at every dock and doorstep.',
    transitWindow: 'Same-day crew dispatch',
    capacityRange: 'Single pallet to full trailer',
    coverage: 'All major metro hubs',
    baseRatePerKg: 4.5,
    minChargeInr: 2500,
    imageUrl: BRAND_ASSETS.loadingBay,
    imageAlt: 'Logistics operator loading shrink-wrapped cargo pallet into trailer at dock',
    highlights: [
      'Balanced weight distribution and strapped container securing',
      'Safe heavy-machinery, appliance, and palletized freight handling',
      'Supervised dock checklist at both origin and destination gates',
      'Trained crews following workplace safety and zero-damage protocols',
    ],
    idealFor: ['Warehouses', 'Factory Floors', 'Home Moves', 'Project Cargo'],
  },
  {
    code: 'AIR',
    number: '04',
    title: 'Door-to-Door Delivery',
    shortTitle: 'Door-to-Door Delivery',
    summary: 'Convenient pickup and delivery services.',
    description:
      'Single-point pickup directly from your home, shop, factory, or office straight to the recipient’s doorstep—removing middlemen, terminal runs, and fragmented handovers.',
    transitWindow: '24 to 72 hrs express',
    capacityRange: '10 kg to 5 MT consignments',
    coverage: 'Pan-India doorstep reach',
    baseRatePerKg: 14.0,
    minChargeInr: 1800,
    imageUrl: BRAND_ASSETS.doorToDoor,
    imageAlt: 'White cargo delivery van parked outside contemporary building entrance with parcels',
    highlights: [
      'Scheduled doorstep pickup windows suited to your working hours',
      'Real-time status tracking ID issued instantly on booking',
      'Verified recipient OTP and digital signature proof of delivery',
      'Dedicated WhatsApp and phone updates at key transit checkpoints',
    ],
    idealFor: ['E-commerce', 'Urgent Spares', 'SMEs', 'Personal Parcels'],
  },
  {
    code: 'OCEAN',
    number: '05',
    title: 'Domestic & Commercial Shifting',
    shortTitle: 'Domestic & Commercial Shifting',
    summary: 'Reliable residential and commercial relocation.',
    description:
      'Smooth local and interstate shifting solutions covering apartments, villas, showrooms, retail outlets, and branch offices with coordinated timing that minimizes downtime.',
    transitWindow: '2 to 7 days interstate',
    capacityRange: 'Partial LCV to full fleet',
    coverage: '28 states & union territories',
    baseRatePerKg: 11.5,
    minChargeInr: 5500,
    imageUrl: BRAND_ASSETS.packersMovers,
    imageAlt: 'Commercial relocation professionals moving labeled office boxes on trolley',
    highlights: [
      'Pre-move survey and transparent written quotation with no hidden fees',
      'Weekend and after-hours shifting slots for business continuity',
      'Intercity containerized transport safeguarding against dust and rain',
      'Dedicated move coordinator reachable directly on +91 72491 14418',
    ],
    idealFor: ['Homeowners', 'Showrooms', 'Branch Offices', 'Distributors'],
  },
  {
    code: '3PL',
    number: '06',
    title: 'Warehousing & Logistics',
    shortTitle: 'Warehousing & Logistics',
    summary: 'Storage and logistics management solutions.',
    description:
      'Clean, secure, palletized short-term and long-term storage facilities featuring CCTV security, barcode inventory logs, cross-docking, kitting, and on-demand regional dispatch.',
    transitWindow: 'Same-day order release',
    capacityRange: '500 to 120,000 sq. ft.',
    coverage: '14 strategic regional hubs',
    baseRatePerKg: 5.2,
    minChargeInr: 6500,
    imageUrl: BRAND_ASSETS.warehouse3PL,
    imageAlt: 'Ultra-modern logistics warehouse with black racking and cyan safety lines',
    highlights: [
      '24/7 CCTV surveillance, fire safety systems, and moisture control',
      'Barcode inventory management with clear stock visibility',
      'Flexible monthly storage plans for household or commercial goods',
      'Integrated pick-pack, dispatch, and last-mile transport support',
    ],
    idealFor: ['Corporate Clients', 'Importers', 'Retail Brands', 'Seasonal Stock'],
  },
];

export const WHY_CHOOSE_US = [
  {
    num: '01',
    title: 'Safe Handling',
    description:
      'Protective packing materials, hydraulic handling tools, and trained loading supervisors protect every item from origin to destination.',
  },
  {
    num: '02',
    title: 'On-Time Delivery',
    description:
      'Disciplined route planning, dedicated vehicles, and proactive checkpoint monitoring keep commercial and household schedules intact.',
  },
  {
    num: '03',
    title: 'Trusted Service',
    description:
      'Transparent quotations, honest communication, and documented waybills trusted by corporate clients, wholesalers, and families.',
  },
  {
    num: '04',
    title: 'Dedicated Customer Support',
    description:
      'Reach our dispatch coordinators directly by phone or WhatsApp on +91 72491 14418 for instant quotes, pickup coordination, and live updates.',
  },
  {
    num: '05',
    title: 'Professional Team',
    description:
      'Uniformed, background-verified packers, drivers, and warehouse managers trained for careful handling and courteous doorstep service.',
  },
  {
    num: '06',
    title: 'Reliable Transportation',
    description:
      'Well-maintained closed containers, commercial trucks, and city delivery vans ready for both short-distance and nationwide moves.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Contact Us',
    description:
      'Call +91 72491 14418, message us on WhatsApp, or submit the online quote form with your pickup, delivery, and cargo details.',
  },
  {
    step: '02',
    title: 'Get Your Quote',
    description:
      'Receive a clear, competitive quotation tailored to your service type, volume, distance, and packing requirements.',
  },
  {
    step: '03',
    title: 'Schedule Pickup',
    description:
      'Pick a convenient date and time. Our team arrives with packing gear, performs secure loading, and issues your tracking ID.',
  },
  {
    step: '04',
    title: 'Safe & Secure Delivery',
    description:
      'Track your shipment online until it reaches the destination, where our crew completes careful unloading and digital handover.',
  },
];

export const STATUS_ORDER: ShipmentStatus[] = [
  'booked',
  'picked_up',
  'in_transit',
  'customs_hub',
  'out_for_delivery',
  'delivered',
];

export const STATUS_LABELS: Record<ShipmentStatus, string> = {
  booked: 'Booking Confirmed',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  customs_hub: 'Hub Sort / Transit',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export const STATUS_STYLES: Record<ShipmentStatus, { text: string; bg: string; border: string }> = {
  booked: { text: 'text-slate-800', bg: 'bg-slate-100', border: 'border-slate-300' },
  picked_up: { text: 'text-[#056980]', bg: 'bg-[#E6F6FA]', border: 'border-[#B5E2EC]' },
  in_transit: { text: 'text-[#056980]', bg: 'bg-[#E6F6FA]', border: 'border-[#079FC0]' },
  customs_hub: { text: 'text-slate-900', bg: 'bg-slate-100', border: 'border-slate-400' },
  out_for_delivery: { text: 'text-[#056980]', bg: 'bg-[#DDF3F8]', border: 'border-[#079FC0]' },
  delivered: { text: 'text-emerald-800', bg: 'bg-emerald-50', border: 'border-emerald-300' },
  cancelled: { text: 'text-rose-800', bg: 'bg-rose-50', border: 'border-rose-300' },
};

export const SERVICE_NAMES: Record<ServiceCode, string> = {
  FTL: 'Cargo & Transportation',
  PTL: 'Packers & Movers',
  COLD_CHAIN: 'Loading & Unloading',
  AIR: 'Door-to-Door Delivery',
  OCEAN: 'Domestic & Commercial Shifting',
  '3PL': 'Warehousing & Logistics',
};

export const SAMPLE_SHIPMENTS: ShipmentRecord[] = [
  {
    trackingId: 'NGC-2026-4081',
    ownerId: 'demo-seed',
    serviceType: 'FTL',
    originCity: 'New Delhi NCR',
    destinationCity: 'Mumbai',
    currentLocation: 'Vadodara Highway Hub, GJ',
    status: 'in_transit',
    weightKg: 14200,
    packages: 24,
    cargoDescription: 'Precision CNC automotive sub-assemblies on steel racks',
    etaDate: 'Dec 23, 2026',
    vehicleRef: 'HR-55-AN-8492 · 32ft Closed Container',
    progressPct: 68,
    isDemoSample: true,
    checkpoints: [
      {
        stage: 'booked',
        location: 'New Delhi NCR Dispatch Desk',
        timestamp: 'Dec 20, 2026 · 09:15 IST',
        note: 'Waybill issued and sealed 32ft container assigned.',
      },
      {
        stage: 'picked_up',
        location: 'Manesar Industrial Sector 8',
        timestamp: 'Dec 20, 2026 · 14:40 IST',
        note: 'Cargo loaded, e-lock seal #EL-90418 verified.',
      },
      {
        stage: 'in_transit',
        location: 'Jaipur Bypass Toll Checkpoint',
        timestamp: 'Dec 21, 2026 · 01:12 IST',
        note: 'On schedule via NH-48 corridor. Average speed 58 km/h.',
      },
      {
        stage: 'in_transit',
        location: 'Vadodara Highway Hub, GJ',
        timestamp: 'Dec 21, 2026 · 16:05 IST',
        note: 'Driver handover completed. 432 km remaining to Bhiwandi hub.',
      },
    ],
  },
  {
    trackingId: 'NGC-2026-7319',
    ownerId: 'demo-seed',
    serviceType: 'PTL',
    originCity: 'Bengaluru',
    destinationCity: 'Hyderabad',
    currentLocation: 'Shamshabad Cross-Dock Hub, TS',
    status: 'out_for_delivery',
    weightKg: 1850,
    packages: 11,
    cargoDescription: 'Household relocation cartons and wrapped furniture',
    etaDate: 'Dec 21, 2026',
    vehicleRef: 'TS-09-UB-3318 · Moving Van',
    progressPct: 90,
    isDemoSample: true,
    checkpoints: [
      {
        stage: 'booked',
        location: 'Bengaluru Peenya Terminal',
        timestamp: 'Dec 19, 2026 · 11:00 IST',
        note: 'Relocation booking verified.',
      },
      {
        stage: 'picked_up',
        location: 'Indiranagar, Bengaluru',
        timestamp: 'Dec 19, 2026 · 16:30 IST',
        note: '11 labeled boxes and wrapped furniture loaded carefully.',
      },
      {
        stage: 'in_transit',
        location: 'Kurnool NH-44 Relay Point',
        timestamp: 'Dec 20, 2026 · 07:45 IST',
        note: 'Overnight linehaul departed on time.',
      },
      {
        stage: 'customs_hub',
        location: 'Shamshabad Cross-Dock Hub, TS',
        timestamp: 'Dec 21, 2026 · 05:20 IST',
        note: 'Staged for local doorstep delivery.',
      },
      {
        stage: 'out_for_delivery',
        location: 'Banjara Hills, Hyderabad',
        timestamp: 'Dec 21, 2026 · 09:40 IST',
        note: 'Unloading crew dispatched for final handover.',
      },
    ],
  },
  {
    trackingId: 'NGC-2026-9502',
    ownerId: 'demo-seed',
    serviceType: 'OCEAN',
    originCity: 'Chennai',
    destinationCity: 'Kochi',
    currentLocation: 'Coimbatore Transit Hub, TN',
    status: 'customs_hub',
    weightKg: 6200,
    packages: 36,
    cargoDescription: 'Commercial office workstations and IT equipment',
    etaDate: 'Dec 24, 2026',
    vehicleRef: 'TN-01-CG-4412 · Closed Truck',
    progressPct: 76,
    isDemoSample: true,
    checkpoints: [
      {
        stage: 'booked',
        location: 'Chennai Dispatch Desk',
        timestamp: 'Dec 16, 2026 · 10:10 IST',
        note: 'Commercial shifting slot allocated.',
      },
      {
        stage: 'picked_up',
        location: 'Guindy Office Park, Chennai',
        timestamp: 'Dec 17, 2026 · 08:25 IST',
        note: 'All 36 assets wrapped and inventoried.',
      },
      {
        stage: 'customs_hub',
        location: 'Coimbatore Transit Hub, TN',
        timestamp: 'Dec 21, 2026 · 06:50 IST',
        note: 'Cleared intermediate check, en route to Kochi.',
      },
    ],
  },
  {
    trackingId: 'NGC-2026-6124',
    ownerId: 'demo-seed',
    serviceType: 'AIR',
    originCity: 'Pune',
    destinationCity: 'New Delhi NCR',
    currentLocation: 'Gurugram Sector 37, HR',
    status: 'delivered',
    weightKg: 480,
    packages: 18,
    cargoDescription: 'Urgent industrial electronics & door-to-door parcels',
    etaDate: 'Dec 20, 2026',
    vehicleRef: 'DL-01-NG-7041 · Express Van',
    progressPct: 100,
    isDemoSample: true,
    checkpoints: [
      {
        stage: 'booked',
        location: 'Pune Chakan Hub',
        timestamp: 'Dec 17, 2026 · 13:00 IST',
        note: 'Door-to-door express pickup confirmed.',
      },
      {
        stage: 'picked_up',
        location: 'Hinjewadi Phase 2, Pune',
        timestamp: 'Dec 18, 2026 · 04:15 IST',
        note: '18 sealed cartons collected from reception desk.',
      },
      {
        stage: 'out_for_delivery',
        location: 'South Delhi Sector 44',
        timestamp: 'Dec 20, 2026 · 08:15 IST',
        note: 'Final mile dispatch initiated.',
      },
      {
        stage: 'delivered',
        location: 'Gurugram Sector 37, HR',
        timestamp: 'Dec 20, 2026 · 11:08 IST',
        note: 'Digital e-POD signed by receiving manager. Safe delivery verified.',
      },
    ],
  },
];

export const OPEN_ROLES = [
  {
    title: 'Hub Operations Manager',
    location: 'New Delhi NCR / Bhiwandi',
    type: 'Full-Time',
    summary: 'Lead daily loading, unloading, dispatch scheduling, and barcode inventory accuracy.',
  },
  {
    title: 'Relocation Team Supervisor',
    location: 'Bengaluru / Hyderabad',
    type: 'Full-Time',
    summary: 'Coordinate household and office packers & movers crews with zero-damage standards.',
  },
  {
    title: 'Customer Support Executive',
    location: 'New Delhi NCR',
    type: 'Full-Time',
    summary: 'Manage phone and WhatsApp quotation inquiries, pickup slots, and tracking updates.',
  },
  {
    title: 'Warehouse & Inventory Coordinator',
    location: 'Pune / Mumbai',
    type: 'Full-Time',
    summary: 'Oversee safe palletized storage, cycle counts, and outbound dispatch manifests.',
  },
];

export function estimateFreightCost(params: {
  serviceType: ServiceCode;
  originCity: string;
  destinationCity: string;
  weightKg: number;
  insuranceOptIn: boolean;
}): {
  baseFreight: number;
  fuelSurcharge: number;
  insuranceFee: number;
  gstAmount: number;
  totalInr: number;
  estimatedDays: string;
  distanceKm: number;
} {
  const service =
    SERVICE_OFFERINGS.find((s) => s.code === params.serviceType) ||
    SERVICE_OFFERINGS[0];

  const a = HUB_COORDS[params.originCity] || { x: 42, y: 24 };
  const b = HUB_COORDS[params.destinationCity] || { x: 26, y: 60 };
  const rawDist = Math.hypot(a.x - b.x, a.y - b.y);
  const distanceKm =
    params.originCity === params.destinationCity
      ? 35
      : Math.max(180, Math.round(rawDist * 31));

  const distanceFactor = 0.72 + distanceKm / 1800;
  const safeWeight = Math.max(10, Number(params.weightKg) || 100);
  const calculatedBase = safeWeight * service.baseRatePerKg * distanceFactor;
  const baseFreight = Math.round(Math.max(service.minChargeInr, calculatedBase));
  const fuelSurcharge = Math.round(baseFreight * 0.1);
  const insuranceFee = params.insuranceOptIn ? Math.round(baseFreight * 0.03) : 0;
  const subTotal = baseFreight + fuelSurcharge + insuranceFee;
  const gstAmount = Math.round(subTotal * 0.18);
  const totalInr = subTotal + gstAmount;

  let estimatedDays = '2 – 4 days';
  if (params.serviceType === 'AIR') {
    estimatedDays = distanceKm > 1200 ? '1 – 2 days' : 'Same / Next day';
  } else if (params.serviceType === 'OCEAN') {
    estimatedDays = distanceKm > 1200 ? '4 – 6 days' : '2 – 4 days';
  } else if (params.serviceType === 'FTL') {
    estimatedDays = distanceKm > 1400 ? '3 – 4 days' : distanceKm > 600 ? '2 – 3 days' : '24 – 36 hrs';
  } else if (params.serviceType === '3PL') {
    estimatedDays = 'Immediate storage allocation';
  } else if (params.serviceType === 'COLD_CHAIN') {
    estimatedDays = 'Same-day crew dispatch';
  } else {
    estimatedDays = distanceKm > 1400 ? '3 – 5 days' : '2 – 4 days';
  }

  return {
    baseFreight,
    fuelSurcharge,
    insuranceFee,
    gstAmount,
    totalInr,
    estimatedDays,
    distanceKm,
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function generateTrackingId(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `NGC-2026-${randomDigits}`;
}

export function generateBookingId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.floor(100 + Math.random() * 900);
  return `BK-${ts}-${rnd}`;
}

export function generateEnquiryId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.floor(100 + Math.random() * 900);
  return `ENQ-${ts}-${rnd}`;
}
