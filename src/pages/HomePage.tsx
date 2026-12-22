import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Headphones,
  Home,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Paperclip,
  Phone,
  Search,
  ShieldCheck,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  COMPANY_INFO,
  HOW_IT_WORKS_STEPS,
  SAMPLE_SHIPMENTS,
  SERVICE_OFFERINGS,
  WHY_CHOOSE_US,
  buildWhatsAppLink,
} from '../data/logisticsData';
import { ADMIN_EMAIL } from '../lib/firebase';
import {
  SavedQuoteRecord,
  isAllowedAttachment,
  listSavedQuotes,
  saveFreeQuoteToFirebase,
} from '../lib/quotes';
import { PageRoute, ServiceCode } from '../types/logistics';
import { MediaFrame } from '../components/MediaFrame';

interface HomePageProps {
  user: User | null;
  onNavigate: (page: PageRoute) => void;
  onTrackId: (trackingId: string) => void;
  onBookService: (service: ServiceCode) => void;
  onSignIn: () => Promise<User | null>;
}

const SERVICE_ICONS: Record<ServiceCode, React.ReactNode> = {
  FTL: <Truck className="w-5 h-5" />,
  PTL: <Package className="w-5 h-5" />,
  COLD_CHAIN: <Layers className="w-5 h-5" />,
  AIR: <Home className="w-5 h-5" />,
  OCEAN: <MapPin className="w-5 h-5" />,
  '3PL': <Warehouse className="w-5 h-5" />,
};

const WHY_ICONS = [
  <ShieldCheck key="safe" className="w-5 h-5" />,
  <Clock key="time" className="w-5 h-5" />,
  <Award key="trust" className="w-5 h-5" />,
  <Headphones key="support" className="w-5 h-5" />,
  <Users key="team" className="w-5 h-5" />,
  <Truck key="transport" className="w-5 h-5" />,
];

export const HomePage: React.FC<HomePageProps> = ({
  user,
  onNavigate,
  onTrackId,
  onBookService,
  onSignIn,
}) => {
  const [quickTrack, setQuickTrack] = useState('');

  // 8-field Get a Free Quote form state
  const [customerName, setCustomerName] = useState(user?.displayName || '');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState(user?.email || '');
  const [pickupLocation, setPickupLocation] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState('');
  const [serviceType, setServiceType] = useState<string>(SERVICE_OFFERINGS[0].title);
  const [goodsDescription, setGoodsDescription] = useState('');
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedQuote, setSubmittedQuote] = useState<{
    quoteId: string;
    whatsAppHref: string;
    customerName: string;
    serviceType: string;
    savedInStorage: boolean;
    storageWarning?: string;
    storageUrl?: string;
    attachmentStorageUrl?: string;
  } | null>(null);

  const [savedQuotes, setSavedQuotes] = useState<SavedQuoteRecord[] | null>(null);
  const [loadingQuotes, setLoadingQuotes] = useState(false);
  const [quotesError, setQuotesError] = useState('');
  const isAdmin = Boolean(user?.emailVerified) && user?.email === ADMIN_EMAIL;

  const handleLoadSavedQuotes = async () => {
    setQuotesError('');
    setLoadingQuotes(true);
    try {
      const items = await listSavedQuotes();
      setSavedQuotes(items);
    } catch (err) {
      setQuotesError(
        err instanceof Error ? err.message : 'Unable to load saved quotes.',
      );
    } finally {
      setLoadingQuotes(false);
    }
  };

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickTrack.trim().toUpperCase();
    onTrackId(cleaned || SAMPLE_SHIPMENTS[0].trackingId);
  };

  const scrollToQuote = () => {
    const el = document.getElementById('quote');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const composeQuoteWhatsAppMessage = () => {
    const lines = [
      'Hello NextGen Cargo and Logistics, I would like a free quote:',
      customerName.trim() ? `Name: ${customerName.trim()}` : '',
      phoneNumber.trim() ? `Phone: ${phoneNumber.trim()}` : '',
      emailAddress.trim() ? `Email: ${emailAddress.trim()}` : '',
      pickupLocation.trim() ? `Pickup: ${pickupLocation.trim()}` : '',
      deliveryLocation.trim() ? `Delivery: ${deliveryLocation.trim()}` : '',
      serviceType ? `Service: ${serviceType}` : '',
      goodsDescription.trim() ? `Goods: ${goodsDescription.trim()}` : '',
      additionalRequirements.trim()
        ? `Requirements: ${additionalRequirements.trim()}`
        : '',
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (phoneNumber.trim().replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (pickupLocation.trim().length < 2 || deliveryLocation.trim().length < 2) {
      setErrorMsg('Please enter both pickup and delivery locations.');
      return;
    }
    if (goodsDescription.trim().length < 3) {
      setErrorMsg('Please briefly describe the goods to be moved.');
      return;
    }

    if (attachmentFile) {
      const fileError = isAllowedAttachment(attachmentFile);
      if (fileError) {
        setErrorMsg(fileError);
        return;
      }
    }

    const whatsAppHref = buildWhatsAppLink(composeQuoteWhatsAppMessage());

    setSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await onSignIn();
      }
      if (!activeUser) {
        setErrorMsg(
          'Sign in with Google to save your quote online, or click "Send via WhatsApp" below to message us directly.',
        );
        setSubmitting(false);
        return;
      }

      const result = await saveFreeQuoteToFirebase({
        customerName,
        phoneNumber,
        emailAddress,
        pickupLocation,
        deliveryLocation,
        serviceType,
        goodsDescription,
        additionalRequirements,
        attachmentFile,
      });

      setSubmittedQuote({
        quoteId: result.quoteId,
        whatsAppHref,
        customerName: customerName.trim(),
        serviceType,
        savedInStorage: result.savedInStorage,
        storageWarning: result.storageWarning,
        storageUrl: result.storageUrl,
        attachmentStorageUrl: result.attachmentStorageUrl,
      });
      setAttachmentFile(null);
      if (savedQuotes !== null) {
        void handleLoadSavedQuotes();
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to submit right now. You can also message us directly on WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F4F6F8]">
      {/* 1. Full-Width Hero Section */}
      <section className="relative min-h-[100svh] flex items-center bg-[#0A0A0A] text-white overflow-hidden">
        <div className="absolute inset-0">
          <MediaFrame
            src={BRAND_ASSETS.heroHighway}
            alt="White cargo semi-trailer truck traveling on an elevated highway with modern city skyline"
            className="w-full h-full"
            imgClassName="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/94 via-[#0A0A0A]/74 to-[#0A0A0A]/30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-transparent to-[#0A0A0A]/55"
          />
        </div>

        <div className="relative z-10 max-w-[1320px] w-full mx-auto px-5 sm:px-8 pt-28 pb-16">
          <div className="max-w-2xl animate-fade-up">
            <p className="text-sm sm:text-base font-semibold tracking-wide text-[#079FC0] mb-3">
              {COMPANY_INFO.tagline}
            </p>
            <h1
              className="font-display font-bold tracking-tight text-white leading-[1.05] mb-5"
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4.4rem)' }}
            >
              {COMPANY_INFO.name}
            </h1>
            <p className="text-lg sm:text-xl text-neutral-200 leading-relaxed max-w-xl mb-8">
              {COMPANY_INFO.brandMessage}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 mb-10">
              <button
                type="button"
                onClick={scrollToQuote}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] transition-colors whitespace-nowrap"
              >
                Get a Free Quote
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href={COMPANY_INFO.phoneHref}
                className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold rounded-md border border-white/30 bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition-colors whitespace-nowrap tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#079FC0]" />
                Call Us Now · {COMPANY_INFO.phoneDisplay}
              </a>
            </div>

            {/* Quick Waybill Tracker */}
            <div className="max-w-xl pt-6 border-t border-white/15">
              <p className="text-xs font-medium text-neutral-300 mb-2.5">
                Already have a shipment with us? Track live status:
              </p>
              <form
                onSubmit={handleTrackSubmit}
                className="flex flex-col sm:flex-row gap-2.5"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={quickTrack}
                    onChange={(e) => setQuickTrack(e.target.value)}
                    placeholder="Enter Tracking ID (e.g. NGC-2026-4081)"
                    aria-label="Tracking ID"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-[#0A0A0A]/80 border border-white/20 rounded-md text-sm text-white font-mono placeholder:text-neutral-400 focus:outline-none focus:border-[#079FC0]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold rounded-md bg-white text-[#0A0A0A] hover:bg-neutral-200 transition-colors whitespace-nowrap shrink-0"
                >
                  Track Now
                </button>
              </form>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400">
                <span>Try sample ID:</span>
                {SAMPLE_SHIPMENTS.slice(0, 2).map((s) => (
                  <button
                    key={s.trackingId}
                    type="button"
                    onClick={() => onTrackId(s.trackingId)}
                    className="font-mono text-neutral-200 hover:text-[#079FC0] underline underline-offset-4 transition-colors"
                  >
                    {s.trackingId}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Proof Strip */}
      <section className="bg-[#0A0A0A] text-white border-t border-white/10">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 py-10 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="border-t border-[#079FC0] pt-4">
            <p className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
              18,500+
            </p>
            <p className="text-sm text-neutral-400 mt-1">Pin codes served across India</p>
          </div>
          <div className="border-t border-white/15 pt-4">
            <p className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
              99.2%
            </p>
            <p className="text-sm text-neutral-400 mt-1">Safe &amp; on-time delivery rate</p>
          </div>
          <div className="border-t border-white/15 pt-4">
            <p className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
              420+
            </p>
            <p className="text-sm text-neutral-400 mt-1">Active cargo corridors</p>
          </div>
          <div className="border-t border-white/15 pt-4">
            <p className="font-display text-3xl sm:text-4xl font-bold tabular-nums">
              24/7
            </p>
            <p className="text-sm text-neutral-400 mt-1">Dispatch &amp; WhatsApp support</p>
          </div>
        </div>
      </section>

      {/* 2. Our Services (6 cards) */}
      <section id="services" className="py-20 sm:py-24 bg-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-[#079FC0] mb-2">
                Our Services
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] tracking-tight leading-tight">
                Complete cargo, shifting, and warehousing solutions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A0A0A] hover:text-[#079FC0] transition-colors self-start md:self-auto whitespace-nowrap"
            >
              View Full Service Details
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {SERVICE_OFFERINGS.map((service) => (
              <article
                key={service.code}
                className="group bg-[#F4F6F8] border border-neutral-200 rounded-lg overflow-hidden flex flex-col hover:border-[#079FC0] transition-colors"
              >
                <div className="aspect-[16/10] w-full overflow-hidden">
                  <MediaFrame
                    src={service.imageUrl}
                    alt={service.imageAlt}
                    className="w-full h-full"
                    imgClassName="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-md bg-[#0A0A0A] text-[#079FC0] flex items-center justify-center shrink-0">
                      {SERVICE_ICONS[service.code]}
                    </div>
                    <span className="font-mono text-xs font-medium text-neutral-500 tabular-nums">
                      {service.number} · {service.transitWindow}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0A0A0A] mb-2">
                    {service.title}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-5 flex-1">
                    {service.summary} {service.description}
                  </p>
                  <div className="flex items-center justify-between gap-4 pt-4 border-t border-neutral-200">
                    <button
                      type="button"
                      onClick={() => onBookService(service.code)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#079FC0] hover:text-[#0684A0] transition-colors whitespace-nowrap"
                    >
                      Book Now
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setServiceType(service.title);
                        scrollToQuote();
                      }}
                      className="text-xs font-semibold text-neutral-700 hover:text-[#0A0A0A] underline underline-offset-4 whitespace-nowrap"
                    >
                      Get Quote
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Why Choose Us */}
      <section className="py-20 sm:py-24 bg-[#0A0A0A] text-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">
              Why Choose Us
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              Built for safety, speed, and complete peace of mind
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {WHY_CHOOSE_US.map((item, idx) => (
              <div
                key={item.num}
                className="p-7 rounded-lg bg-[#141414] border border-white/10 hover:border-[#079FC0]/60 transition-colors"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-10 h-10 rounded-md bg-[#079FC0]/15 text-[#079FC0] flex items-center justify-center">
                    {WHY_ICONS[idx]}
                  </div>
                  <span className="font-mono text-xs text-neutral-500 tabular-nums">
                    {item.num}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. About Us */}
      <section className="py-20 sm:py-24 bg-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6">
            <MediaFrame
              src={BRAND_ASSETS.packersMovers}
              alt="NextGen Cargo relocation team packing household and office boxes carefully"
              className="w-full h-full min-h-[340px] rounded-lg border border-neutral-200"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">
              About Us
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] tracking-tight leading-tight mb-5">
              A customer-focused logistics partner you can rely on
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-4">
              <strong>NextGen Cargo and Logistics</strong> is dedicated to safe
              transportation, dependable delivery, and professional cargo
              management for businesses, manufacturers, wholesalers, and
              families across India.
            </p>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-6">
              Guided by our promise — <span className="font-semibold text-[#0A0A0A]">&ldquo;{COMPANY_INFO.tagline}&rdquo;</span> —
              we combine trained handling crews, clean modern containers, secure
              warehousing, and live online waybill tracking so every move arrives
              intact and on schedule.
            </p>
            <div className="grid grid-cols-3 gap-6 py-5 border-y border-neutral-200 mb-7">
              <div>
                <p className="font-display text-2xl font-bold text-[#0A0A0A] tabular-nums">
                  12+ yrs
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Logistics experience</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#0A0A0A] tabular-nums">
                  10+
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Regional hubs</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-[#0A0A0A] tabular-nums">
                  99.6%
                </p>
                <p className="text-xs text-neutral-500 mt-0.5">Safe handling score</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md bg-[#0A0A0A] text-white hover:bg-neutral-800 transition-colors whitespace-nowrap"
              >
                Learn More About Us
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('track')}
                className="text-sm font-semibold text-[#079FC0] hover:text-[#0684A0] underline underline-offset-4 whitespace-nowrap"
              >
                Track a Shipment
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 5. How It Works (4-Step Process) */}
      <section className="py-20 sm:py-24 bg-[#F4F6F8] border-y border-neutral-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">
              How It Works
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] tracking-tight leading-tight">
              Simple 4-step process from enquiry to safe delivery
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="pt-6 border-t-2 border-[#079FC0] flex flex-col"
              >
                <span className="font-mono text-2xl font-bold text-[#079FC0] tabular-nums mb-3">
                  {item.step}
                </span>
                <h3 className="font-display text-lg font-bold text-[#0A0A0A] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Get a Free Quote (8-Field Enquiry Form + WhatsApp) */}
      <section id="quote" className="py-20 sm:py-24 bg-white">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">
              Get a Free Quote
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] tracking-tight leading-tight mb-4">
              Request a fast, transparent logistics estimate
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-8">
              Share your pickup and delivery locations along with cargo details.
              Our team responds quickly with an honest quote — or connect with us
              directly on WhatsApp for immediate dispatch assistance.
            </p>

            <div className="space-y-4 p-6 rounded-lg bg-[#0A0A0A] text-white">
              <p className="text-xs font-semibold text-[#079FC0] uppercase tracking-wider">
                Direct Dispatch Assistance
              </p>
              <a
                href={COMPANY_INFO.phoneHref}
                className="flex items-center gap-3 text-base font-semibold hover:text-[#079FC0] transition-colors tabular-nums"
              >
                <Phone className="w-5 h-5 text-[#079FC0] shrink-0" />
                <span>{COMPANY_INFO.phoneDisplay}</span>
              </a>
              <a
                href={COMPANY_INFO.emailHref}
                className="flex items-center gap-3 text-sm text-neutral-300 hover:text-[#079FC0] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#079FC0] shrink-0" />
                <span>{COMPANY_INFO.email}</span>
              </a>
              <a
                href={buildWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center justify-center gap-2 w-full px-5 py-3 text-sm font-semibold rounded-md bg-[#25D366] text-white hover:bg-[#1EBE5B] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp Now
              </a>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submittedQuote ? (
              <div className="bg-[#F4F6F8] border border-neutral-200 rounded-lg p-8 sm:p-10">
                <div className="flex items-center gap-3 text-[#079FC0] mb-3">
                  <CheckCircle2 className="w-7 h-7 shrink-0" />
                  <h3 className="font-display text-2xl font-bold text-[#0A0A0A]">
                    Quote Enquiry Received
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-3">
                  Thank you, <strong>{submittedQuote.customerName}</strong>. Our
                  dispatch team has logged your request for{' '}
                  <strong>{submittedQuote.serviceType}</strong>.
                </p>
                <p className="font-mono text-xs text-neutral-500 mb-3">
                  Reference ID: {submittedQuote.quoteId}
                </p>

                {submittedQuote.savedInStorage && (
                  <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-700 mb-6 pb-5 border-b border-neutral-200">
                    {submittedQuote.storageUrl && (
                      <a
                        href={submittedQuote.storageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#079FC0] hover:underline"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        View Saved Quote Archive
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {submittedQuote.attachmentStorageUrl && (
                      <a
                        href={submittedQuote.attachmentStorageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#079FC0] hover:underline"
                      >
                        <Paperclip className="w-3.5 h-3.5" />
                        View Attached File
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}

                {submittedQuote.storageWarning && (
                  <p className="text-xs text-neutral-600 bg-white border border-neutral-200 rounded-md px-3.5 py-2.5 mb-6">
                    {submittedQuote.storageWarning}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={submittedQuote.whatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold rounded-md bg-[#25D366] text-white hover:bg-[#1EBE5B] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Continue on WhatsApp
                  </a>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold rounded-md bg-[#0A0A0A] text-white hover:bg-neutral-800 transition-colors whitespace-nowrap tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#079FC0]" />
                    Call {COMPANY_INFO.phoneDisplay}
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedQuote(null);
                      setGoodsDescription('');
                      setAdditionalRequirements('');
                      setAttachmentFile(null);
                    }}
                    className="px-4 py-3 text-sm font-medium text-neutral-600 hover:text-[#0A0A0A]"
                  >
                    Submit Another Quote
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleQuoteSubmit}
                className="bg-[#F4F6F8] border border-neutral-200 rounded-lg p-6 sm:p-8 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Customer Name *
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      required
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-email"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Email Address *
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      required
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-service"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Type of Service *
                    </label>
                    <select
                      id="quote-service"
                      value={serviceType}
                      onChange={(e) => setServiceType(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                    >
                      {SERVICE_OFFERINGS.map((s) => (
                        <option key={s.code} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="quote-pickup"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Pickup Location *
                    </label>
                    <input
                      id="quote-pickup"
                      type="text"
                      required
                      value={pickupLocation}
                      onChange={(e) => setPickupLocation(e.target.value)}
                      placeholder="City / Area / Pincode"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="quote-delivery"
                      className="block text-xs font-semibold text-neutral-700 mb-1.5"
                    >
                      Delivery Location *
                    </label>
                    <input
                      id="quote-delivery"
                      type="text"
                      required
                      value={deliveryLocation}
                      onChange={(e) => setDeliveryLocation(e.target.value)}
                      placeholder="City / Area / Pincode"
                      className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-goods"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Goods Description *
                  </label>
                  <input
                    id="quote-goods"
                    type="text"
                    required
                    value={goodsDescription}
                    onChange={(e) => setGoodsDescription(e.target.value)}
                    placeholder="e.g. 2 BHK household items, 15 industrial cartons, palletized machinery..."
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quote-notes"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Additional Requirements
                  </label>
                  <textarea
                    id="quote-notes"
                    rows={3}
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    placeholder="Preferred pickup date, floor / lift details, packing materials, storage duration..."
                    className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0] resize-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="quote-attachment"
                    className="block text-xs font-semibold text-neutral-700 mb-1.5"
                  >
                    Attach Photo or Packing List (Optional · Image / PDF / TXT / CSV, max 5 MB)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <label
                      htmlFor="quote-attachment"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-neutral-300 rounded-md text-xs font-semibold text-neutral-700 hover:border-[#079FC0] cursor-pointer transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5 text-[#079FC0]" />
                      {attachmentFile ? 'Change File' : 'Choose File'}
                    </label>
                    <input
                      id="quote-attachment"
                      type="file"
                      accept="image/*,.pdf,.txt,.csv"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (!file) {
                          setAttachmentFile(null);
                          return;
                        }
                        const err = isAllowedAttachment(file);
                        if (err) {
                          setErrorMsg(err);
                          e.target.value = '';
                          setAttachmentFile(null);
                        } else {
                          setErrorMsg('');
                          setAttachmentFile(file);
                        }
                      }}
                    />
                    {attachmentFile && (
                      <div className="flex items-center gap-2 text-xs text-neutral-700">
                        <span className="truncate max-w-[220px] font-medium">
                          {attachmentFile.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAttachmentFile(null)}
                          className="text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-medium text-rose-600">{errorMsg}</p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    {submitting ? 'Saving Quote...' : 'Get Free Quote'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <a
                    href={buildWhatsAppLink(composeQuoteWhatsAppMessage())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold rounded-md border border-neutral-300 bg-white text-[#0A0A0A] hover:border-[#25D366] hover:text-[#1EBE5B] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    Send via WhatsApp
                  </a>
                </div>
                <p className="text-xs text-neutral-500">
                  {user
                    ? `Signed in as ${user.email} — quotes and attachments save directly to your account.`
                    : 'Online submission prompts Google Sign-In, or message us directly via WhatsApp anytime.'}
                </p>
              </form>
            )}

            {user && (
              <div className="mt-6 bg-[#F4F6F8] border border-neutral-200 rounded-lg p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-bold text-[#0A0A0A]">
                      {isAdmin ? 'All Saved Customer Quotes' : 'Your Saved Quotes'}
                    </p>
                    <p className="text-xs text-neutral-500">
                      Load saved quote records and attached archive files.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={loadingQuotes}
                    onClick={() => void handleLoadSavedQuotes()}
                    className="px-4 py-2 text-xs font-semibold rounded-md bg-[#0A0A0A] text-white hover:bg-neutral-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                  >
                    {loadingQuotes
                      ? 'Loading...'
                      : savedQuotes === null
                        ? 'View Saved Quotes'
                        : 'Refresh'}
                  </button>
                </div>

                {quotesError && (
                  <p className="text-xs text-rose-600 mt-3">{quotesError}</p>
                )}

                {savedQuotes !== null && (
                  savedQuotes.length === 0 ? (
                    <p className="text-xs text-neutral-500 mt-4 pt-4 border-t border-neutral-200">
                      No saved quotes yet.
                    </p>
                  ) : (
                    <div className="mt-4 pt-4 border-t border-neutral-200 overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-neutral-200 text-neutral-500">
                            <th className="py-2 pr-4 font-semibold">Ref ID</th>
                            <th className="py-2 pr-4 font-semibold">Customer</th>
                            <th className="py-2 pr-4 font-semibold">Route</th>
                            <th className="py-2 pr-4 font-semibold">Service</th>
                            <th className="py-2 font-semibold text-right">Files</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-200">
                          {savedQuotes.map((q) => (
                            <tr key={q.quoteId}>
                              <td className="py-2.5 pr-4 font-mono font-semibold text-[#079FC0] whitespace-nowrap">
                                {q.quoteId}
                              </td>
                              <td className="py-2.5 pr-4 whitespace-nowrap">
                                <span className="font-medium text-[#0A0A0A]">{q.customerName}</span>
                                <span className="block text-neutral-500 tabular-nums">{q.phoneNumber}</span>
                              </td>
                              <td className="py-2.5 pr-4 text-neutral-700 whitespace-nowrap">
                                {q.pickupLocation} &rarr; {q.deliveryLocation}
                              </td>
                              <td className="py-2.5 pr-4 text-neutral-600 whitespace-nowrap">
                                {q.serviceType}
                              </td>
                              <td className="py-2.5 text-right whitespace-nowrap space-x-2">
                                {q.storageUrl && (
                                  <a
                                    href={q.storageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-[#079FC0] hover:underline"
                                  >
                                    JSON
                                  </a>
                                )}
                                {q.attachmentStorageUrl && (
                                  <a
                                    href={q.attachmentStorageUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-semibold text-[#0A0A0A] hover:underline"
                                  >
                                    File
                                  </a>
                                )}
                                {!q.storageUrl && !q.attachmentStorageUrl && (
                                  <span className="text-neutral-400">DB only</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 7. Contact Section */}
      <section className="py-20 bg-[#F4F6F8] border-t border-neutral-200">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">
              Contact Us
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0A0A0A] tracking-tight mb-4">
              Visit or reach our dispatch center anytime
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mb-7">
              Speak directly with our logistics desk for instant quotations,
              vehicle availability, and live shipment support across India.
            </p>

            <div className="space-y-4 text-sm text-neutral-700 mb-7">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#079FC0] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0A0A0A]">Phone</p>
                  <a
                    href={COMPANY_INFO.phoneHref}
                    className="hover:text-[#079FC0] transition-colors tabular-nums"
                  >
                    {COMPANY_INFO.phoneDisplay}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MessageCircle className="w-5 h-5 text-[#25D366] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0A0A0A]">WhatsApp</p>
                  <a
                    href={buildWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#079FC0] transition-colors"
                  >
                    Message {COMPANY_INFO.phoneDisplay} on WhatsApp
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#079FC0] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0A0A0A]">Email</p>
                  <a
                    href={COMPANY_INFO.emailHref}
                    className="hover:text-[#079FC0] transition-colors"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#079FC0] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#0A0A0A]">Business Address</p>
                  <p>{COMPANY_INFO.address}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={COMPANY_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#0A0A0A] text-white hover:bg-neutral-800 transition-colors whitespace-nowrap"
              >
                <MapPin className="w-4 h-4 text-[#079FC0]" />
                Open in Google Maps
              </a>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md border border-neutral-300 bg-white text-[#0A0A0A] hover:border-[#079FC0] transition-colors whitespace-nowrap"
              >
                Full Contact &amp; Careers
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Clean architectural Hub Map Card linking directly to Google Maps */}
          <div className="lg:col-span-6">
            <div className="h-full min-h-[340px] rounded-lg overflow-hidden bg-[#0A0A0A] border border-neutral-800 relative flex flex-col justify-between p-7">
              <svg
                viewBox="0 0 600 320"
                className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <pattern
                    id="homeMapGrid"
                    width="40"
                    height="40"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="rgba(255,255,255,0.12)"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="600" height="320" fill="url(#homeMapGrid)" />
                <path
                  d="M 0 230 Q 180 185, 310 155 T 600 90"
                  fill="none"
                  stroke="#079FC0"
                  strokeWidth="4"
                />
                <path
                  d="M 140 0 L 290 165 L 430 320"
                  fill="none"
                  stroke="rgba(255,255,255,0.28)"
                  strokeWidth="2.5"
                />
                <circle cx="300" cy="158" r="24" fill="rgba(7,159,192,0.22)" />
                <circle cx="300" cy="158" r="8" fill="#079FC0" stroke="#FFFFFF" strokeWidth="3" />
              </svg>

              <div className="relative z-10 flex items-center justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#079FC0]">
                  NH-48 Logistics Corridor
                </p>
                <span className="font-mono text-xs text-neutral-400">
                  Corporate HQ
                </span>
              </div>

              <div className="relative z-10 bg-[#141414]/95 border border-white/10 rounded-md p-5 max-w-md backdrop-blur-sm">
                <p className="font-display text-lg font-bold text-white mb-1">
                  {COMPANY_INFO.name}
                </p>
                <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                  {COMPANY_INFO.address}
                </p>
                <a
                  href={COMPANY_INFO.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#079FC0] hover:text-white transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Get Directions on Google Maps
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
