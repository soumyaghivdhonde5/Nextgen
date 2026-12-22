import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  AlertCircle,
  Check,
  Copy,
  Package,
  Printer,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import {
  BRAND_ASSETS,
  SAMPLE_SHIPMENTS,
  SERVICE_NAMES,
  STATUS_LABELS,
  STATUS_ORDER,
  STATUS_STYLES,
} from '../data/logisticsData';
import { ADMIN_EMAIL, authFetch } from '../lib/firebase';
import { ShipmentRecord, ShipmentStatus } from '../types/logistics';
import { CorridorMap } from '../components/CorridorMap';
import { MediaFrame } from '../components/MediaFrame';

interface TrackPageProps {
  user: User | null;
  initialTrackingId: string;
  onNavigateBooking: () => void;
}

export const TrackPage: React.FC<TrackPageProps> = ({
  user,
  initialTrackingId,
  onNavigateBooking,
}) => {
  const [queryInput, setQueryInput] = useState(
    initialTrackingId || SAMPLE_SHIPMENTS[0].trackingId,
  );
  const [shipment, setShipment] = useState<ShipmentRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [myShipments, setMyShipments] = useState<ShipmentRecord[]>([]);
  const [loadingMine, setLoadingMine] = useState(false);

  // Admin status update controls
  const isAdmin =
    Boolean(user?.emailVerified) &&
    user?.email === ADMIN_EMAIL;
  const [newStatus, setNewStatus] = useState<ShipmentStatus>('in_transit');
  const [newLocation, setNewLocation] = useState('');
  const [newNote, setNewNote] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updateFeedback, setUpdateFeedback] = useState('');

  const lookupShipment = async (rawId: string) => {
    const cleaned = rawId.trim().toUpperCase();
    if (!cleaned) return;
    setLoading(true);
    setNotFound(false);
    setUpdateFeedback('');

    try {
      const response = await fetch(`/api/shipments/${encodeURIComponent(cleaned)}`);
      if (response.ok) {
        const body = (await response.json()) as { shipment?: ShipmentRecord };
        if (body.shipment) {
          setShipment(body.shipment);
          setNewStatus(body.shipment.status);
          setNewLocation(body.shipment.currentLocation);
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn('Shipment API lookup note:', err);
    }

    // Resolve built-in sample corridor manifests
    const sample = SAMPLE_SHIPMENTS.find(
      (s) => s.trackingId.toUpperCase() === cleaned,
    );
    if (sample) {
      setShipment(sample);
      setNewStatus(sample.status);
      setNewLocation(sample.currentLocation);
      setNotFound(false);
    } else {
      setShipment(null);
      setNotFound(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (initialTrackingId) {
      setQueryInput(initialTrackingId);
      void lookupShipment(initialTrackingId);
    } else {
      void lookupShipment(SAMPLE_SHIPMENTS[0].trackingId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTrackingId]);

  useEffect(() => {
    const loadMyShipments = async () => {
      if (!user) {
        setMyShipments([]);
        return;
      }
      setLoadingMine(true);
      try {
        const response = await authFetch('/api/shipments');
        if (response.ok) {
          const body = (await response.json()) as { shipments?: ShipmentRecord[] };
          setMyShipments(body.shipments || []);
        } else {
          setMyShipments([]);
        }
      } catch (err) {
        console.error('Failed to list shipments:', err);
        setMyShipments([]);
      } finally {
        setLoadingMine(false);
      }
    };
    void loadMyShipments();
  }, [user, isAdmin]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    void lookupShipment(queryInput);
  };

  const handleCopyId = async () => {
    if (!shipment) return;
    try {
      await navigator.clipboard.writeText(shipment.trackingId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleAdminUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shipment || !isAdmin || shipment.isDemoSample) return;
    setUpdatingStatus(true);
    setUpdateFeedback('');

    try {
      const response = await authFetch(
        `/api/shipments/${encodeURIComponent(shipment.trackingId)}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: newStatus,
            currentLocation: (newLocation.trim() || shipment.currentLocation).slice(0, 100),
            note: (newNote.trim() || `Status updated to ${STATUS_LABELS[newStatus]}.`).slice(0, 200),
          }),
        },
      );
      if (!response.ok) {
        const body = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Could not update status.');
      }
      const body = (await response.json()) as { shipment: ShipmentRecord };
      setShipment(body.shipment);
      setNewNote('');
      setUpdateFeedback('Live tracking milestone saved.');
    } catch (err) {
      setUpdateFeedback(
        err instanceof Error ? err.message : 'Failed to update status.',
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const activeStageIndex = shipment
    ? STATUS_ORDER.indexOf(shipment.status)
    : -1;

  return (
    <div className="bg-[#F4F6F8] min-h-screen">
      {/* Tracking Banner */}
      <section className="no-print relative pt-32 pb-16 bg-[#0A0A0A] text-white">
        <div className="absolute inset-0">
          <MediaFrame
            src={BRAND_ASSETS.heroHighway}
            alt="NextGen Cargo highway truck carrying freight"
            className="w-full h-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A]/95 via-[#0A0A0A]/85 to-[#0A0A0A]/65"
          />
        </div>

        <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8">
          <p className="text-sm font-semibold text-[#079FC0] mb-3">
            Live Waybill Tracking
          </p>
          <h1
            className="font-display font-bold tracking-tight text-white max-w-2xl leading-[1.08] mb-6"
            style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.2rem)' }}
          >
            Track any consignment from dispatch to delivery
          </h1>

          <form
            onSubmit={handleSearch}
            className="max-w-2xl flex flex-col sm:flex-row gap-3"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-neutral-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Enter Waybill / Tracking ID (e.g. NGC-2026-4081)"
                className="w-full pl-11 pr-4 py-3.5 bg-[#141414]/95 border border-white/20 rounded-md text-sm text-white font-mono placeholder:text-neutral-400 focus:outline-none focus:border-[#079FC0]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-7 py-3.5 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
            >
              {loading ? 'Searching...' : 'Track Waybill'}
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-300">
            <span className="text-neutral-400">Sample consignments:</span>
            {SAMPLE_SHIPMENTS.map((s) => (
              <button
                key={s.trackingId}
                type="button"
                onClick={() => {
                  setQueryInput(s.trackingId);
                  void lookupShipment(s.trackingId);
                }}
                className={`font-mono underline underline-offset-4 transition-colors ${
                  shipment?.trackingId === s.trackingId
                    ? 'text-[#079FC0] decoration-[#079FC0]'
                    : 'text-neutral-200 decoration-white/30 hover:text-[#079FC0]'
                }`}
              >
                {s.trackingId}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Tracking Result */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 py-12">
        {loading && (
          <div className="bg-white border border-neutral-200 rounded-lg p-12 text-center">
            <Truck className="w-8 h-8 text-[#079FC0] mx-auto mb-3" />
            <p className="text-sm font-medium text-neutral-700">
              Retrieving waybill status...
            </p>
          </div>
        )}

        {!loading && notFound && (
          <div className="bg-white border border-neutral-200 rounded-lg p-10 text-center max-w-xl mx-auto">
            <AlertCircle className="w-9 h-9 text-[#079FC0] mx-auto mb-3" />
            <h2 className="font-display text-xl font-bold text-[#0A0A0A] mb-2">
              Waybill not found
            </h2>
            <p className="text-sm text-neutral-600 mb-6">
              We could not locate <span className="font-mono font-medium">{queryInput.toUpperCase()}</span>.
              Check the tracking number or test one of the live sample waybills above.
            </p>
            <button
              type="button"
              onClick={onNavigateBooking}
              className="px-5 py-2.5 text-sm font-semibold rounded-md bg-[#0A0A0A] text-white hover:bg-neutral-800 transition-colors"
            >
              Book a New Shipment
            </button>
          </div>
        )}

        {!loading && shipment && (
          <div className="space-y-8">
            {/* Summary Header Card */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200">
                <div>
                  <div className="flex flex-wrap items-center gap-3 mb-2">
                    <span className="font-mono text-2xl font-bold text-slate-900 tracking-tight">
                      {shipment.trackingId}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyId}
                      aria-label="Copy tracking ID"
                      className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                    {shipment.isDemoSample && (
                      <span className="text-xs text-slate-500">
                        · Sample corridor manifest
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600">
                    {SERVICE_NAMES[shipment.serviceType]} · {shipment.originCity}{' '}
                    &rarr; {shipment.destinationCity}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-semibold ${STATUS_STYLES[shipment.status].bg} ${STATUS_STYLES[shipment.status].text} ${STATUS_STYLES[shipment.status].border}`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{STATUS_LABELS[shipment.status]}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="no-print inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Print Summary
                  </button>
                </div>
              </div>

              {/* 4-column telemetry metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-6">
                <div>
                  <p className="text-xs text-slate-500">Current Location</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1">
                    {shipment.currentLocation}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Estimated Delivery</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1 tabular-nums">
                    {shipment.etaDate}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Weight &amp; Pieces</p>
                  <p className="text-sm font-semibold text-slate-900 mt-1 tabular-nums">
                    {shipment.weightKg.toLocaleString('en-IN')} kg ·{' '}
                    {shipment.packages} pkgs
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Vehicle / Container</p>
                  <p className="font-mono text-sm font-medium text-slate-900 mt-1">
                    {shipment.vehicleRef}
                  </p>
                </div>
              </div>

              {/* 6-Stage Progress Rail */}
              {shipment.status !== 'cancelled' && (
                <div className="mt-8 pt-6 border-t border-slate-200 overflow-x-auto">
                  <div className="min-w-[600px] grid grid-cols-6 gap-2">
                    {STATUS_ORDER.map((stage, idx) => {
                      const done = idx <= activeStageIndex;
                      const current = idx === activeStageIndex;
                      return (
                        <div key={stage} className="flex flex-col">
                          <div className="flex items-center mb-2">
                            <div
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                                done
                                  ? current
                                    ? 'bg-[#079FC0] text-white'
                                    : 'bg-[#0A0A0A] text-white'
                                  : 'bg-neutral-100 text-neutral-400 border border-neutral-300'
                              }`}
                            >
                              {done && !current ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                idx + 1
                              )}
                            </div>
                            {idx < STATUS_ORDER.length - 1 && (
                              <div
                                className={`flex-1 h-0.5 ml-2 ${
                                  idx < activeStageIndex
                                    ? 'bg-[#0A0A0A]'
                                    : 'bg-neutral-200'
                                }`}
                              />
                            )}
                          </div>
                          <p
                            className={`text-xs font-medium ${
                              current
                                ? 'text-[#079FC0] font-semibold'
                                : done
                                  ? 'text-[#0A0A0A]'
                                  : 'text-neutral-400'
                            }`}
                          >
                            {STATUS_LABELS[stage]}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Split View: Corridor Map + Checkpoint Timeline */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6">
                <CorridorMap
                  originCity={shipment.originCity}
                  destinationCity={shipment.destinationCity}
                  progressPct={shipment.progressPct}
                  status={shipment.status}
                />
              </div>

              <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 sm:p-8 flex flex-col">
                <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-slate-200">
                  <div>
                    <h2 className="font-display text-lg font-bold text-slate-900">
                      Transit Milestone Log
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Cargo: {shipment.cargoDescription}
                    </p>
                  </div>
                  <Package className="w-5 h-5 text-slate-400 shrink-0" />
                </div>

                <ol className="space-y-5 flex-1">
                  {[...shipment.checkpoints].reverse().map((cp, idx) => (
                    <li
                      key={`${cp.stage}-${idx}`}
                      className="flex items-start gap-4 pb-5 border-b border-slate-100 last:border-b-0 last:pb-0"
                    >
                      <div
                        className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                          idx === 0 ? 'bg-[#079FC0]' : 'bg-neutral-300'
                        }`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">
                            {STATUS_LABELS[cp.stage]}
                          </p>
                          <span className="font-mono text-xs text-slate-500 tabular-nums">
                            {cp.timestamp}
                          </span>
                        </div>
                        <p className="text-xs font-medium text-slate-700 mt-0.5">
                          {cp.location}
                        </p>
                        <p className="text-xs text-slate-500 leading-relaxed mt-1">
                          {cp.note}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Admin Dispatch Update Panel */}
            {isAdmin && !shipment.isDemoSample && (
              <div className="no-print bg-[#0A0A0A] text-white rounded-lg p-6 sm:p-8 border border-neutral-800">
                <h3 className="font-display text-lg font-bold mb-1">
                  Dispatch Admin Status Update
                </h3>
                <p className="text-xs text-neutral-400 mb-5">
                  Push a live transit checkpoint update for {shipment.trackingId}.
                </p>
                <form
                  onSubmit={handleAdminUpdate}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
                >
                  <div className="md:col-span-3">
                    <label className="block text-xs text-neutral-300 mb-1.5">
                      Next Status
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value as ShipmentStatus)}
                      className="w-full px-3 py-2.5 bg-[#141414] border border-white/15 rounded-md text-sm text-white"
                    >
                      {Object.entries(STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs text-neutral-300 mb-1.5">
                      Checkpoint Location
                    </label>
                    <input
                      type="text"
                      value={newLocation}
                      onChange={(e) => setNewLocation(e.target.value)}
                      placeholder="Pune Chakan Hub"
                      className="w-full px-3 py-2.5 bg-[#141414] border border-white/15 rounded-md text-sm text-white"
                    />
                  </div>
                  <div className="md:col-span-4">
                    <label className="block text-xs text-neutral-300 mb-1.5">
                      Dispatch Note
                    </label>
                    <input
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Departed bay 6 on schedule"
                      className="w-full px-3 py-2.5 bg-[#141414] border border-white/15 rounded-md text-sm text-white"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={updatingStatus}
                      className="w-full px-4 py-2.5 text-sm font-semibold rounded-md bg-[#079FC0] text-white hover:bg-[#0684A0] disabled:opacity-60 transition-colors"
                    >
                      {updatingStatus ? 'Saving...' : 'Update'}
                    </button>
                  </div>
                </form>
                {updateFeedback && (
                  <p className="text-xs text-[#079FC0] mt-3">{updateFeedback}</p>
                )}
              </div>
            )}
          </div>
        )}

        {/* User's Saved Shipments Table */}
        {user && (
          <div className="no-print mt-14 bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {isAdmin ? 'All Active Dispatch Shipments' : 'Your Booked Shipments'}
                </h2>
                <p className="text-xs text-slate-500">
                  Click any waybill row to open its full route map and timeline.
                </p>
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {myShipments.length} record{myShipments.length === 1 ? '' : 's'}
              </span>
            </div>

            {loadingMine ? (
              <div className="p-8 text-sm text-slate-500 text-center">
                Loading shipments...
              </div>
            ) : myShipments.length === 0 ? (
              <div className="p-8 text-sm text-slate-500 text-center">
                No booked shipments yet. Create a booking to see live tracking here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-3 px-6">Waybill ID</th>
                      <th className="py-3 px-6">Service</th>
                      <th className="py-3 px-6">Corridor</th>
                      <th className="py-3 px-6">Weight</th>
                      <th className="py-3 px-6">Status</th>
                      <th className="py-3 px-6 text-right">ETA</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {myShipments.map((s) => (
                      <tr
                        key={s.trackingId}
                        onClick={() => {
                          setQueryInput(s.trackingId);
                          void lookupShipment(s.trackingId);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <td className="py-3.5 px-6 font-mono font-semibold text-[#079FC0] whitespace-nowrap">
                          {s.trackingId}
                        </td>
                        <td className="py-3.5 px-6 text-slate-700 whitespace-nowrap">
                          {s.serviceType}
                        </td>
                        <td className="py-3.5 px-6 text-slate-700 whitespace-nowrap">
                          {s.originCity} &rarr; {s.destinationCity}
                        </td>
                        <td className="py-3.5 px-6 text-slate-600 tabular-nums whitespace-nowrap">
                          {s.weightKg.toLocaleString('en-IN')} kg
                        </td>
                        <td className="py-3.5 px-6 font-medium text-slate-800 whitespace-nowrap">
                          {STATUS_LABELS[s.status]}
                        </td>
                        <td className="py-3.5 px-6 text-right text-slate-600 tabular-nums whitespace-nowrap">
                          {s.etaDate}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
