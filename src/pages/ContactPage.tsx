import React, { useState } from 'react';
import { User } from 'firebase/auth';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  COMPANY_INFO,
  OPEN_ROLES,
  SERVICE_OFFERINGS,
  buildWhatsAppLink,
  generateEnquiryId,
} from '../data/logisticsData';
import { authFetch } from '../lib/firebase';
import { EnquiryType } from '../types/logistics';
import { MediaFrame } from '../components/MediaFrame';

interface ContactPageProps {
  user: User | null;
  onSignIn: () => Promise<User | null>;
}

const OFFICES = [
  {
    city: 'New Delhi NCR (Corporate HQ)',
    address: COMPANY_INFO.address,
    phone: COMPANY_INFO.phoneDisplay,
  },
  {
    city: 'Mumbai Regional Office',
    address: 'Tower B, Bhiwandi Trade Center, Thane – 421302',
    phone: COMPANY_INFO.phoneDisplay,
  },
  {
    city: 'Bengaluru South Desk',
    address: 'Phase 2, Peenya Industrial Corridor, Bengaluru – 560058',
    phone: COMPANY_INFO.phoneDisplay,
  },
];

export const ContactPage: React.FC<ContactPageProps> = ({ user, onSignIn }) => {
  const [tab, setTab] = useState<EnquiryType>('contact');
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [serviceType, setServiceType] = useState<string>(SERVICE_OFFERINGS[0].title);
  const [roleApplied, setRoleApplied] = useState(OPEN_ROLES[0].title);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successRef, setSuccessRef] = useState('');
  const [lastWhatsAppHref, setLastWhatsAppHref] = useState(buildWhatsAppLink());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessRef('');

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (phone.trim().replace(/\D/g, '').length < 8) {
      setErrorMsg('Please enter a valid phone number.');
      return;
    }
    if (message.trim().length < 4) {
      setErrorMsg('Please include a brief message.');
      return;
    }

    const waHref = buildWhatsAppLink(
      `Hello NextGen Cargo and Logistics,\nName: ${name.trim()}\nPhone: ${phone.trim()}\nTopic: ${tab === 'quote' ? serviceType : tab === 'career' ? roleApplied : 'General Enquiry'}\nMessage: ${message.trim()}`,
    );

    setSubmitting(true);
    try {
      let activeUser = user;
      if (!activeUser) {
        activeUser = await onSignIn();
      }
      if (!activeUser) {
        setErrorMsg('Please sign in with Google to submit online, or message us directly on WhatsApp.');
        setSubmitting(false);
        return;
      }

      const enquiryId = generateEnquiryId();
      const response = await authFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          enquiryId,
          type: tab,
          name: name.trim().slice(0, 100),
          email: email.trim().slice(0, 120),
          phone: phone.trim().slice(0, 32),
          ...(companyName.trim() ? { companyName: companyName.trim().slice(0, 120) } : {}),
          ...(tab === 'quote' ? { serviceType: serviceType.slice(0, 40) } : {}),
          ...(tab === 'career' ? { roleApplied } : {}),
          message: message.trim().slice(0, 1000),
        }),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Submission failed.');
      }

      setLastWhatsAppHref(waHref);
      setSuccessRef(enquiryId);
      setMessage('');
      setPhone('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Submission failed. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F4F6F8] min-h-screen">
      {/* Header Banner */}
      <section className="relative pt-32 pb-20 bg-[#0A0A0A] text-white">
        <div className="absolute inset-0">
          <MediaFrame
            src={BRAND_ASSETS.heroHighway}
            alt="NextGen Cargo highway truck"
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/95 via-[#0A0A0A]/82 to-[#0A0A0A]/55"
          />
        </div>
        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8">
          <p className="text-sm font-semibold text-[#079FC0] mb-3">
            Contact &amp; Careers
          </p>
          <h1
            className="font-display font-bold tracking-tight text-white max-w-2xl leading-[1.08] mb-4"
            style={{ fontSize: 'clamp(2.25rem, 4vw, 3.4rem)' }}
          >
            Speak directly with our logistics desk
          </h1>
          <p className="text-base text-neutral-200 max-w-2xl leading-relaxed">
            Call {COMPANY_INFO.phoneDisplay}, message us on WhatsApp, or email{' '}
            {COMPANY_INFO.email} for fast quotes, pickup support, and open
            operations roles.
          </p>
        </div>
      </section>

      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Office Directory + WhatsApp + Maps Card */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0A0A0A] mb-2">
                Regional Dispatch Offices
              </h2>
              <p className="text-sm text-neutral-600">
                Support hours: Mon – Sat, 08:00 to 21:00 IST. 24/7 dispatch
                assistance active for live consignments.
              </p>
            </div>

            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {OFFICES.map((office) => (
                <div key={office.city} className="py-5">
                  <h3 className="text-sm font-bold text-[#0A0A0A] mb-2">
                    {office.city}
                  </h3>
                  <p className="flex items-start gap-2.5 text-sm text-neutral-600 mb-1.5">
                    <MapPin className="w-4 h-4 text-[#079FC0] shrink-0 mt-0.5" />
                    <span>{office.address}</span>
                  </p>
                  <p className="flex items-center gap-2.5 text-sm text-neutral-600 tabular-nums">
                    <Phone className="w-4 h-4 text-[#079FC0] shrink-0" />
                    <a
                      href={COMPANY_INFO.phoneHref}
                      className="hover:text-[#079FC0] transition-colors"
                    >
                      {office.phone}
                    </a>
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2.5 text-sm text-neutral-700">
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#079FC0] shrink-0" />
                <a
                  href={COMPANY_INFO.emailHref}
                  className="hover:text-[#079FC0] transition-colors"
                >
                  {COMPANY_INFO.email}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <a
                  href={buildWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#079FC0] transition-colors"
                >
                  WhatsApp Support · {COMPANY_INFO.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#079FC0] shrink-0" />
                <span>Average quote response: under 2 business hours</span>
              </p>
            </div>

            {/* Hub Location Card with external Google Maps link */}
            <div className="rounded-lg overflow-hidden bg-[#0A0A0A] border border-neutral-800 p-6 text-white">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#079FC0] mb-1">
                Location Map
              </p>
              <p className="text-sm font-bold mb-1">Corporate HQ · New Delhi NCR</p>
              <p className="text-xs text-neutral-300 leading-relaxed mb-4">
                {COMPANY_INFO.address}
              </p>
              <a
                href={COMPANY_INFO.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                Open in Google Maps
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Tabbed Enquiry / Careers Form */}
          <div className="lg:col-span-7">
            <div className="flex items-center gap-1 p-1 bg-neutral-200/80 rounded-lg mb-6 w-fit">
              {[
                { id: 'contact' as EnquiryType, label: 'General Enquiry' },
                { id: 'quote' as EnquiryType, label: 'Free Quote' },
                { id: 'career' as EnquiryType, label: 'Careers' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    setSuccessRef('');
                    setErrorMsg('');
                  }}
                  className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                    tab === item.id
                      ? 'bg-[#0A0A0A] text-white'
                      : 'text-neutral-700 hover:text-[#0A0A0A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {successRef ? (
              <div className="bg-white border border-neutral-200 rounded-lg p-8">
                <div className="flex items-center gap-3 text-[#079FC0] mb-3">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <h3 className="font-display text-xl font-bold text-[#0A0A0A]">
                    {tab === 'career' ? 'Application received' : 'Message received'}
                  </h3>
                </div>
                <p className="text-sm text-neutral-600 mb-2">
                  Our team has logged your submission and will respond shortly.
                </p>
                <p className="font-mono text-xs text-neutral-500 mb-6">
                  Reference ID: {successRef}
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={lastWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-md bg-[#25D366] text-white hover:bg-[#1EBE5B] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Continue on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => setSuccessRef('')}
                    className="px-5 py-2.5 text-sm font-semibold rounded-md bg-[#0A0A0A] text-white hover:bg-neutral-800 transition-colors"
                  >
                    Send Another Message
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="bg-white border border-neutral-200 rounded-lg p-6 sm:p-8 space-y-5"
              >
                <h2 className="font-display text-xl font-bold text-[#0A0A0A]">
                  {tab === 'contact'
                    ? 'Send us a message'
                    : tab === 'quote'
                      ? 'Request a free logistics quote'
                      : 'Apply for an open position'}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-md text-sm text-[#0A0A0A] tabular-nums focus:outline-none focus:border-[#079FC0]"
                    />
                  </div>
                  <div>
                    {tab === 'quote' ? (
                      <>
                        <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Type of Service
                        </label>
                        <select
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
                      </>
                    ) : tab === 'career' ? (
                      <>
                        <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Role Applying For
                        </label>
                        <select
                          value={roleApplied}
                          onChange={(e) => setRoleApplied(e.target.value)}
                          className="w-full px-3.5 py-2.5 bg-white border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                        >
                          {OPEN_ROLES.map((r) => (
                            <option key={r.title} value={r.title}>
                              {r.title}
                            </option>
                          ))}
                        </select>
                      </>
                    ) : (
                      <>
                        <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                          Company (optional)
                        </label>
                        <input
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0]"
                        />
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    {tab === 'career'
                      ? 'Experience Summary & Links'
                      : 'How can our logistics team assist you?'}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      tab === 'career'
                        ? 'Summarize your logistics/operations experience and current location...'
                        : 'Share pickup/delivery locations, goods description, or existing tracking ID...'
                    }
                    className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-md text-sm text-[#0A0A0A] focus:outline-none focus:border-[#079FC0] resize-none"
                  />
                </div>

                {errorMsg && <p className="text-xs text-rose-600">{errorMsg}</p>}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-neutral-500">
                    {user
                      ? `Signed in as ${user.email}`
                      : 'Google sign-in prompted on submit, or chat via WhatsApp.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={buildWhatsAppLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold rounded-md border border-neutral-300 text-[#0A0A0A] hover:border-[#25D366] transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      WhatsApp
                    </a>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-3 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                    >
                      {submitting
                        ? 'Sending...'
                        : tab === 'career'
                          ? 'Submit Application'
                          : 'Send Message'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Open Roles Directory */}
        <div className="mt-20 pt-14 border-t border-neutral-200">
          <div className="max-w-2xl mb-10">
            <p className="text-sm font-semibold text-[#079FC0] mb-2">
              Open Positions
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0A0A0A] tracking-tight">
              Grow your logistics career with us
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {OPEN_ROLES.map((role) => (
              <div
                key={role.title}
                className="bg-white border border-neutral-200 rounded-lg p-6 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-neutral-500 mb-1">
                    {role.location} · {role.type}
                  </p>
                  <h3 className="font-display text-lg font-bold text-[#0A0A0A] mb-2">
                    {role.title}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">
                    {role.summary}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => {
                      setRoleApplied(role.title);
                      setTab('career');
                      setSuccessRef('');
                      window.scrollTo({ top: 320, behavior: 'smooth' });
                    }}
                    className="text-xs font-semibold text-[#079FC0] hover:text-[#0684A0] underline underline-offset-4"
                  >
                    Apply for this role
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
