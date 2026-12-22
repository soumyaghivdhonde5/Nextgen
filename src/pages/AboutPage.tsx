import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS, COMPANY_INFO } from '../data/logisticsData';
import { PageRoute } from '../types/logistics';
import { MediaFrame } from '../components/MediaFrame';

interface AboutPageProps {
  onNavigate: (page: PageRoute) => void;
}

const HUBS = [
  { city: 'New Delhi NCR', region: 'North', area: '240,000 sq ft', bays: '42 dock bays', specialty: 'Corporate HQ & Cargo Hub' },
  { city: 'Chandigarh', region: 'North', area: '85,000 sq ft', bays: '16 dock bays', specialty: 'Regional Relocation & Parcels' },
  { city: 'Mumbai (Bhiwandi)', region: 'West', area: '310,000 sq ft', bays: '56 dock bays', specialty: 'Commercial Cargo & Warehousing' },
  { city: 'Pune (Chakan)', region: 'West', area: '145,000 sq ft', bays: '24 dock bays', specialty: 'Industrial Shifting & Storage' },
  { city: 'Ahmedabad', region: 'West', area: '95,000 sq ft', bays: '18 dock bays', specialty: 'Gujarat Transport & Loading Hub' },
  { city: 'Bengaluru', region: 'South', area: '180,000 sq ft', bays: '32 dock bays', specialty: 'IT Office Shifting & Door-to-Door' },
  { city: 'Chennai', region: 'South', area: '130,000 sq ft', bays: '22 dock bays', specialty: 'Commercial Cargo & Distribution' },
  { city: 'Hyderabad', region: 'South', area: '110,000 sq ft', bays: '20 dock bays', specialty: 'Household Relocation & Storage' },
  { city: 'Kolkata', region: 'East', area: '105,000 sq ft', bays: '19 dock bays', specialty: 'Eastern Freight & Cross-Dock' },
  { city: 'Guwahati', region: 'East', area: '62,000 sq ft', bays: '12 dock bays', specialty: 'Northeast Delivery Gateway' },
];

const MILESTONES = [
  { year: '2014', title: 'Founded in New Delhi NCR', note: 'Started dedicated transportation and safe cargo movement along NCR and Mumbai highways.' },
  { year: '2018', title: 'Packers & Movers Division', note: 'Launched professional household and commercial shifting teams across major Indian metros.' },
  { year: '2021', title: 'Secure Warehousing Network', note: 'Opened clean, CCTV-monitored storage hubs offering short-term and long-term logistics support.' },
  { year: '2024', title: 'Door-to-Door Express Reach', note: 'Expanded last-mile delivery vans to cover 18,500+ pin codes with verified digital handovers.' },
  { year: '2026', title: 'Unified Tracking & Booking', note: 'Brought online freight booking, instant quotes, and live shipment tracking into one platform.' },
];

const REGIONS = ['All', 'North', 'West', 'South', 'East'] as const;

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const [region, setRegion] = useState<(typeof REGIONS)[number]>('All');

  const visibleHubs =
    region === 'All' ? HUBS : HUBS.filter((h) => h.region === region);

  return (
    <div className="bg-[#F4F6F8]">
      {/* Hero Banner */}
      <section className="relative pt-32 pb-20 bg-[#0A0A0A] text-white">
        <div className="absolute inset-0">
          <MediaFrame
            src={BRAND_ASSETS.packersMovers}
            alt="NextGen Cargo relocation team carefully packing boxes"
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/95 via-[#0A0A0A]/82 to-[#0A0A0A]/55"
          />
        </div>
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8">
          <p className="text-sm font-semibold text-[#079FC0] mb-3">
            About {COMPANY_INFO.name}
          </p>
          <h1
            className="font-display font-bold tracking-tight text-white max-w-3xl leading-[1.08] mb-5"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
          >
            {COMPANY_INFO.tagline}
          </h1>
          <p className="text-base text-neutral-200 max-w-2xl leading-relaxed">
            {COMPANY_INFO.brandMessage}. We combine trained packing crews,
            modern closed containers, secure warehousing, and live tracking
            so every customer consignment reaches safely and on time.
          </p>
        </div>
      </section>

      {/* Story + Visual Split */}
      <section className="py-20 bg-white border-b border-neutral-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">Our Story</p>
            <h2 className="font-display text-3xl font-bold text-[#0A0A0A] tracking-tight mb-5">
              A customer-focused partner for cargo, shifting, and storage
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-4">
              NextGen Cargo and Logistics was built around a straightforward
              commitment: treat every pallet, parcel, office workstation, and
              household box with disciplined care and honest communication.
            </p>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-6">
              Whether you are a manufacturer dispatching bulk cargo, a wholesaler
              managing regional inventory, or a family moving across states, our
              dedicated team coordinates packing, loading, highway transport, and
              final doorstep delivery under one roof.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-5 border-t border-neutral-200">
              <div>
                <p className="font-display text-2xl font-bold text-[#0A0A0A] tabular-nums">
                  12+ yrs
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Operating legacy</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#0A0A0A] tabular-nums">
                  850+
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Trained staff</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#0A0A0A] tabular-nums">
                  99.6%
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Safe delivery rate</p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-6">
            <MediaFrame
              src={BRAND_ASSETS.warehouse3PL}
              alt="Clean high-bay warehouse facility with black racking and cyan safety lines"
              className="w-full h-full min-h-[340px] rounded-lg border border-neutral-200"
            />
          </div>
        </div>
      </section>

      {/* Milestones */}
      <section className="py-20 bg-[#F4F6F8] border-b border-neutral-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">
              Growth Timeline
            </p>
            <h2 className="font-display text-3xl font-bold text-[#0A0A0A] tracking-tight">
              A steady track record of reliable growth
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {MILESTONES.map((m) => (
              <div
                key={m.year}
                className="pt-5 border-t-2 border-[#079FC0] flex flex-col"
              >
                <p className="font-mono text-lg font-bold text-[#079FC0] tabular-nums mb-2">
                  {m.year}
                </p>
                <h3 className="font-display text-base font-bold text-[#0A0A0A] mb-2">
                  {m.title}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {m.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Regional Hub Directory */}
      <section className="py-20 bg-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-[#079FC0] mb-2">
                Pan-India Network
              </p>
              <h2 className="font-display text-3xl font-bold text-[#0A0A0A] tracking-tight">
                Regional hubs and warehousing centers
              </h2>
            </div>
            <div className="flex items-center gap-1 p-1 bg-[#F4F6F8] rounded-lg self-start md:self-auto">
              {REGIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRegion(r)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    region === r
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-neutral-600 hover:text-[#0A0A0A]'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-neutral-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F4F6F8] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                  <th className="py-3.5 px-5">Hub Location</th>
                  <th className="py-3.5 px-5">Region</th>
                  <th className="py-3.5 px-5">Facility Area</th>
                  <th className="py-3.5 px-5">Loading Capacity</th>
                  <th className="py-3.5 px-5">Primary Specialty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {visibleHubs.map((h) => (
                  <tr key={h.city} className="hover:bg-[#F4F6F8]/70">
                    <td className="py-4 px-5 font-semibold text-[#0A0A0A] whitespace-nowrap">
                      {h.city}
                    </td>
                    <td className="py-4 px-5 text-neutral-600 whitespace-nowrap">
                      {h.region}
                    </td>
                    <td className="py-4 px-5 font-mono text-neutral-800 tabular-nums whitespace-nowrap">
                      {h.area}
                    </td>
                    <td className="py-4 px-5 text-neutral-600 tabular-nums whitespace-nowrap">
                      {h.bays}
                    </td>
                    <td className="py-4 px-5 text-neutral-700">{h.specialty}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-8 border-t border-neutral-200">
            <p className="text-sm text-neutral-600">
              Need a quote, facility walkthrough, or want to join our team?
            </p>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Contact &amp; Careers
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
