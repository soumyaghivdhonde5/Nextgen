import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  BRAND_ASSETS,
  COMPANY_INFO,
  SERVICE_OFFERINGS,
  formatInr,
} from '../data/logisticsData';
import { ServiceCode } from '../types/logistics';
import { MediaFrame } from '../components/MediaFrame';

interface ServicesPageProps {
  onBookService: (service: ServiceCode) => void;
}

type CategoryFilter = 'ALL' | 'TRANSPORT' | 'RELOCATION' | 'HANDLING' | 'WAREHOUSE';

const FILTER_TABS: { id: CategoryFilter; label: string }[] = [
  { id: 'ALL', label: 'All Services' },
  { id: 'TRANSPORT', label: 'Transportation' },
  { id: 'RELOCATION', label: 'Relocation & Packing' },
  { id: 'HANDLING', label: 'Handling & Delivery' },
  { id: 'WAREHOUSE', label: 'Warehousing' },
];

export const ServicesPage: React.FC<ServicesPageProps> = ({
  onBookService,
}) => {
  const [filter, setFilter] = useState<CategoryFilter>('ALL');

  const filteredServices = SERVICE_OFFERINGS.filter((item) => {
    if (filter === 'ALL') return true;
    if (filter === 'TRANSPORT') return item.code === 'FTL';
    if (filter === 'RELOCATION') return item.code === 'PTL' || item.code === 'OCEAN';
    if (filter === 'HANDLING') return item.code === 'COLD_CHAIN' || item.code === 'AIR';
    return item.code === '3PL';
  });

  return (
    <div className="bg-[#F4F6F8]">
      {/* Page Banner */}
      <section className="relative pt-32 pb-20 bg-[#0A0A0A] text-white">
        <div className="absolute inset-0">
          <MediaFrame
            src={BRAND_ASSETS.warehouse3PL}
            alt="NextGen Cargo modern warehousing facility with black racking and cyan floor lines"
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/95 via-[#0A0A0A]/80 to-[#0A0A0A]/55"
          />
        </div>
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8">
          <p className="text-sm font-semibold text-[#079FC0] mb-3">
            Our Services · {COMPANY_INFO.tagline}
          </p>
          <h1
            className="font-display font-bold tracking-tight text-white max-w-3xl leading-[1.08] mb-5"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
          >
            Six core logistics services built for safe, reliable delivery
          </h1>
          <p className="text-base text-neutral-200 max-w-2xl leading-relaxed">
            From commercial highway transportation and secure warehousing to
            household packing, shifting, loading, and doorstep delivery — every
            service runs under one accountable team.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-white border-b border-neutral-200 sticky top-16 md:top-[72px] z-30">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-4 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-1 p-1 bg-[#F4F6F8] rounded-lg shrink-0">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-[#0A0A0A] text-white'
                    : 'text-neutral-600 hover:text-[#0A0A0A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <p className="hidden md:block text-xs text-neutral-500 whitespace-nowrap shrink-0 tabular-nums">
            Showing {filteredServices.length} of {SERVICE_OFFERINGS.length} services
          </p>
        </div>
      </section>

      {/* Alternating Detailed Service Blocks */}
      <section className="py-16 sm:py-20">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 space-y-20">
          {filteredServices.map((service, index) => {
            const reversed = index % 2 === 1;
            return (
              <article
                key={service.code}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch pb-16 border-b border-neutral-200 last:border-b-0 last:pb-0"
              >
                <div
                  className={`lg:col-span-6 ${
                    reversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <MediaFrame
                    src={service.imageUrl}
                    alt={service.imageAlt}
                    className="w-full h-full min-h-[280px] lg:min-h-[400px] rounded-lg border border-neutral-200"
                  />
                </div>

                <div
                  className={`lg:col-span-6 flex flex-col justify-center ${
                    reversed ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  <p className="text-xs font-semibold text-[#079FC0] mb-2 tabular-nums">
                    {service.number} · {service.transitWindow}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A0A0A] tracking-tight mb-4">
                    {service.title}
                  </h2>
                  <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-6">
                    {service.description}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-neutral-200 mb-6">
                    <div>
                      <p className="text-xs text-neutral-500">Capacity</p>
                      <p className="text-sm font-semibold text-[#0A0A0A] mt-0.5 tabular-nums">
                        {service.capacityRange}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-500">Coverage</p>
                      <p className="text-sm font-semibold text-[#0A0A0A] mt-0.5">
                        {service.coverage}
                      </p>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-xs text-neutral-500">Starting From</p>
                      <p className="text-sm font-semibold text-[#0A0A0A] mt-0.5 tabular-nums">
                        {formatInr(service.minChargeInr)}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-2.5 mb-6">
                    {service.highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-start gap-2.5 text-sm text-neutral-700"
                      >
                        <Check className="w-4 h-4 text-[#079FC0] mt-0.5 shrink-0" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <p className="text-xs text-neutral-500 mb-6">
                    Ideal for: {service.idealFor.join(' · ')}
                  </p>

                  <div>
                    <button
                      type="button"
                      onClick={() => onBookService(service.code)}
                      className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] transition-colors whitespace-nowrap"
                    >
                      Book {service.shortTitle}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Transparent Comparison Matrix */}
      <section className="py-16 bg-white border-t border-neutral-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">
              Rate Benchmark
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A0A0A] tracking-tight">
              Compare service options at a glance
            </h2>
          </div>

          <div className="overflow-x-auto border border-neutral-200 rounded-lg">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#F4F6F8] border-b border-neutral-200 text-xs font-semibold text-neutral-600">
                  <th className="py-3.5 px-5">Service</th>
                  <th className="py-3.5 px-5">Transit Window</th>
                  <th className="py-3.5 px-5">Typical Volume</th>
                  <th className="py-3.5 px-5">Base Rate / kg</th>
                  <th className="py-3.5 px-5">Minimum Charge</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {SERVICE_OFFERINGS.map((s) => (
                  <tr key={s.code} className="hover:bg-[#F4F6F8]/70 transition-colors">
                    <td className="py-4 px-5 font-semibold text-[#0A0A0A] whitespace-nowrap">
                      {s.shortTitle}
                    </td>
                    <td className="py-4 px-5 text-neutral-600 whitespace-nowrap">
                      {s.transitWindow}
                    </td>
                    <td className="py-4 px-5 text-neutral-600 whitespace-nowrap">
                      {s.capacityRange}
                    </td>
                    <td className="py-4 px-5 font-mono text-neutral-800 tabular-nums whitespace-nowrap">
                      {formatInr(s.baseRatePerKg)}/kg
                    </td>
                    <td className="py-4 px-5 font-mono font-medium text-[#0A0A0A] tabular-nums whitespace-nowrap">
                      {formatInr(s.minChargeInr)}
                    </td>
                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onBookService(s.code)}
                        className="text-xs font-semibold text-[#079FC0] hover:text-[#0684A0] underline underline-offset-2"
                      >
                        Select &amp; Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};
