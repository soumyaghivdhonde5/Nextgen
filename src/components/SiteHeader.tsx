import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BRAND_ASSETS, SERVICE_OFFERINGS } from '../data/logisticsData';
import { PageRoute, ServiceCode } from '../types/logistics';
import { MediaFrame } from './MediaFrame';

interface SiteHeaderProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onBookService?: (service: ServiceCode) => void;
}

const NAV_ITEMS: { id: PageRoute; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'track', label: 'Track' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  currentPage,
  onNavigate,
  onBookService,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
    setServicesOpen(false);
  };

  const handleSelectService = (code: ServiceCode) => {
    setServicesOpen(false);
    setMobileOpen(false);
    if (onBookService) {
      onBookService(code);
    } else {
      onNavigate('services');
    }
  };

  return (
    <header
      className={`no-print fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#0A0A0A]/96 backdrop-blur-md border-b border-white/10'
          : 'bg-[#0A0A0A]/80 backdrop-blur-sm border-b border-white/5'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark + single-line wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 text-left shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#079FC0] rounded"
        >
          <MediaFrame
            src={BRAND_ASSETS.logo}
            alt="NextGen Cargo and Logistics logo"
            className="w-9 h-9 rounded-md border border-white/15 shrink-0"
            imgClassName="object-cover scale-125"
          />
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            NextGen Cargo
          </span>
        </button>

        {/* Zone 2: 5 single-line nav links with Services dropdown */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            if (item.id === 'services') {
              return (
                <div
                  key={item.id}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  <button
                    type="button"
                    aria-expanded={servicesOpen}
                    onClick={() => setServicesOpen((prev) => !prev)}
                    className={`relative py-1 inline-flex items-center gap-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#079FC0] rounded ${
                      active ? 'text-white' : 'text-neutral-300 hover:text-white'
                    }`}
                  >
                    <span>Services</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-150 ${
                        servicesOpen ? 'rotate-180 text-[#079FC0]' : ''
                      }`}
                    />
                  </button>
                  <span
                    aria-hidden="true"
                    className={`block h-[2px] -mt-0.5 rounded-full bg-[#079FC0] transition-opacity duration-200 ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                  />

                  {servicesOpen && (
                    <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 w-[320px]">
                      <div className="bg-[#0A0A0A] border border-white/15 rounded-lg shadow-2xl overflow-hidden py-2">
                        <button
                          type="button"
                          onClick={() => handleNav('services')}
                          className="w-full text-left px-4 py-2.5 text-xs font-semibold text-[#079FC0] border-b border-white/10 hover:bg-white/5 transition-colors"
                        >
                          View All 6 Services &rarr;
                        </button>
                        {SERVICE_OFFERINGS.map((service) => (
                          <button
                            key={service.code}
                            type="button"
                            onClick={() => handleSelectService(service.code)}
                            className="w-full text-left px-4 py-2.5 hover:bg-white/5 transition-colors flex items-center justify-between gap-3"
                          >
                            <span className="text-sm font-medium text-neutral-100 whitespace-nowrap truncate">
                              {service.title}
                            </span>
                            <span className="font-mono text-[11px] text-[#079FC0] shrink-0">
                              {service.number}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#079FC0] rounded ${
                  active ? 'text-white' : 'text-neutral-300 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`block h-[2px] mt-0.5 rounded-full bg-[#079FC0] transition-opacity duration-200 ${
                    active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md text-white hover:bg-white/10 transition-colors shrink-0"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0A0A0A] border-t border-white/10 px-5 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white/10 text-[#079FC0]'
                      : 'text-neutral-200 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </header>
  );
};
