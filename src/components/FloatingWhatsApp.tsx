import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppLink } from '../data/logisticsData';

export const FloatingWhatsApp: React.FC = () => {
  return (
    <a
      href={buildWhatsAppLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with NextGen Cargo and Logistics on WhatsApp"
      className="no-print fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 h-12 px-4 rounded-full bg-[#25D366] text-white font-semibold text-sm shadow-lg hover:bg-[#1FB858] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#079FC0] focus-visible:ring-offset-2"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline whitespace-nowrap">WhatsApp Us</span>
    </a>
  );
};
