import React from 'react';
import { User } from 'firebase/auth';
import {
  LogIn,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  buildWhatsAppLink,
  COMPANY_INFO,
  SERVICE_OFFERINGS,
} from '../data/logisticsData';
import { PageRoute, ServiceCode } from '../types/logistics';
import { MediaFrame } from './MediaFrame';

interface SiteFooterProps {
  onNavigate: (page: PageRoute) => void;
  onBookService?: (service: ServiceCode) => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  onNavigate,
  onBookService,
  user,
  onSignIn,
  onSignOut,
}) => {
  return (
    <footer className="no-print bg-[#0A0A0A] text-neutral-300 border-t border-white/10">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3 mb-4">
              <MediaFrame
                src={BRAND_ASSETS.logo}
                alt="NextGen Cargo and Logistics logo"
                className="w-10 h-10 rounded-md border border-white/15 shrink-0"
                imgClassName="object-cover scale-125"
              />
              <div>
                <p className="font-display text-lg font-bold text-white tracking-tight leading-tight">
                  {COMPANY_INFO.name}
                </p>
                <p className="text-xs font-medium text-[#079FC0]">
                  {COMPANY_INFO.tagline}
                </p>
              </div>
            </div>
            <p className="text-sm text-neutral-400 leading-relaxed max-w-sm mb-6">
              {COMPANY_INFO.brandMessage}. Serving corporate clients,
              manufacturers, wholesalers, and families across India.
            </p>

            {/* Social Media Links */}
            <div className="flex items-center gap-3">
              {[
                {
                  label: 'WhatsApp',
                  href: buildWhatsAppLink(),
                  path: 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20z',
                },
                {
                  label: 'LinkedIn',
                  href: 'https://linkedin.com',
                  path: 'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14zM8.5 17v-7H6v7h2.5zM7.25 8.75a1.45 1.45 0 1 0 0-2.9 1.45 1.45 0 0 0 0 2.9zM18 17v-4c0-2.1-1.1-3.1-2.6-3.1-1.2 0-1.7.7-2 1.1V10h-2.4v7h2.5v-3.5c0-.9.2-1.8 1.3-1.8s1.1 1 1.1 1.8V17H18z',
                },
                {
                  label: 'Instagram',
                  href: 'https://instagram.com',
                  path: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6.5-8.8a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0zM17 2H7a5 5 0 0 0-5 5v10a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5V7a5 5 0 0 0-5-5zm3 15a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10z',
                },
                {
                  label: 'Facebook',
                  href: 'https://facebook.com',
                  path: 'M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z',
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="w-9 h-9 rounded-md border border-white/15 bg-white/5 flex items-center justify-center text-neutral-300 hover:bg-[#079FC0] hover:border-[#079FC0] hover:text-white transition-colors"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { id: 'home' as PageRoute, label: 'Home' },
                { id: 'services' as PageRoute, label: 'Services' },
                { id: 'track' as PageRoute, label: 'Track Shipment' },
                { id: 'about' as PageRoute, label: 'About Us' },
                { id: 'contact' as PageRoute, label: 'Contact' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-neutral-400 hover:text-[#079FC0] transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Our Services</h3>
            <ul className="space-y-2.5 text-sm text-neutral-400">
              {SERVICE_OFFERINGS.map((service) => (
                <li key={service.code}>
                  <button
                    type="button"
                    onClick={() =>
                      onBookService
                        ? onBookService(service.code)
                        : onNavigate('services')
                    }
                    className="hover:text-[#079FC0] transition-colors text-left"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm text-neutral-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#079FC0] mt-0.5 shrink-0" />
                <span>{COMPANY_INFO.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#079FC0] shrink-0" />
                <a
                  href={COMPANY_INFO.phoneHref}
                  className="tabular-nums text-white hover:text-[#079FC0] transition-colors font-medium"
                >
                  {COMPANY_INFO.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <a
                  href={buildWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#25D366] transition-colors"
                >
                  Chat on WhatsApp
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#079FC0] shrink-0" />
                <a
                  href={COMPANY_INFO.emailHref}
                  className="hover:text-[#079FC0] transition-colors"
                >
                  {COMPANY_INFO.email}
                </a>
              </li>
            </ul>

            <div className="mt-6 pt-5 border-t border-white/10">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-neutral-400">Signed in as</p>
                    <p className="text-xs font-medium text-white truncate">
                      {user.displayName || user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-white/15 rounded-md text-neutral-200 hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium border border-white/15 rounded-md text-neutral-200 hover:bg-white/10 transition-colors whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#079FC0]" />
                  Client Portal Sign In
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY_INFO.name}. All rights
            reserved.
          </p>
          <p className="text-neutral-400">{COMPANY_INFO.tagline}</p>
        </div>
      </div>
    </footer>
  );
};
