import React from 'react';
import { HUB_COORDS } from '../data/logisticsData';
import { ShipmentStatus } from '../types/logistics';

interface CorridorMapProps {
  originCity: string;
  destinationCity: string;
  progressPct: number;
  status: ShipmentStatus;
}

const MAJOR_HUBS = [
  'New Delhi NCR',
  'Mumbai',
  'Bengaluru',
  'Chennai',
  'Hyderabad',
  'Kolkata',
  'Ahmedabad',
  'Pune',
  'Nagpur',
  'Jaipur',
  'Kochi',
  'Guwahati',
];

export const CorridorMap: React.FC<CorridorMapProps> = ({
  originCity,
  destinationCity,
  progressPct,
  status,
}) => {
  const start = HUB_COORDS[originCity] || { x: 42, y: 24 };
  const end = HUB_COORDS[destinationCity] || { x: 26, y: 60 };

  // Smooth quadratic Bezier arc control point
  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const ctrlX = midX - dy * 0.16;
  const ctrlY = midY + dx * 0.16;

  // Position of moving vehicle marker along Bezier curve
  const t = Math.max(0, Math.min(1, progressPct / 100));
  const curX =
    (1 - t) * (1 - t) * start.x + 2 * (1 - t) * t * ctrlX + t * t * end.x;
  const curY =
    (1 - t) * (1 - t) * start.y + 2 * (1 - t) * t * ctrlY + t * t * end.y;

  const fullPath = `M ${start.x} ${start.y} Q ${ctrlX} ${ctrlY} ${end.x} ${end.y}`;

  const isCancelled = status === 'cancelled';

  return (
    <div className="relative bg-[#0A0A0A] rounded-lg border border-neutral-800 overflow-hidden h-full min-h-[360px] flex flex-col">
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
        <div>
          <p className="text-xs font-medium text-neutral-400">Active Corridor</p>
          <p className="text-sm font-semibold text-white">
            {originCity} <span className="text-[#079FC0] mx-1">&rarr;</span>{' '}
            {destinationCity}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-neutral-400">Progress</p>
          <p className="font-mono text-sm font-semibold text-[#079FC0] tabular-nums">
            {isCancelled ? 'Halted' : `${progressPct}%`}
          </p>
        </div>
      </div>

      <div className="relative flex-1 p-4 flex items-center justify-center">
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full max-h-[360px]"
          role="img"
          aria-label={`Freight corridor map from ${originCity} to ${destinationCity}`}
        >
          <defs>
            <pattern
              id="gridPattern"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 10 0 L 0 0 0 10"
                fill="none"
                stroke="rgba(148,163,184,0.08)"
                strokeWidth="0.35"
              />
            </pattern>
            <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#079FC0" />
              <stop offset="100%" stopColor="#FFFFFF" />
            </linearGradient>
          </defs>

          <rect width="100" height="100" fill="url(#gridPattern)" />

          <path
            d="M 38 6 L 46 8 L 50 18 L 56 26 L 68 30 L 82 24 L 91 31 L 84 40 L 76 44 L 74 52 L 62 64 L 56 79 L 47 93 L 39 94 L 33 84 L 26 68 L 21 56 L 14 48 L 21 40 L 29 31 L 32 18 Z"
            fill="rgba(26, 26, 26, 0.9)"
            stroke="rgba(255, 255, 255, 0.18)"
            strokeWidth="0.55"
          />

          {/* Background national highway corridor mesh */}
          <g stroke="rgba(148,163,184,0.16)" strokeWidth="0.4" fill="none">
            <line x1="42" y1="24" x2="26" y2="60" />
            <line x1="26" y1="60" x2="43" y2="80" />
            <line x1="43" y1="80" x2="55" y2="80" />
            <line x1="55" y1="80" x2="73" y2="44" />
            <line x1="73" y1="44" x2="42" y2="24" />
            <line x1="42" y1="24" x2="48" y2="52" />
            <line x1="48" y1="52" x2="46" y2="66" />
            <line x1="46" y1="66" x2="43" y2="80" />
            <line x1="73" y1="44" x2="86" y2="30" />
          </g>

          {/* Network hubs */}
          {MAJOR_HUBS.map((hub) => {
            const c = HUB_COORDS[hub];
            if (!c) return null;
            const isEndpoint = hub === originCity || hub === destinationCity;
            return (
              <g key={hub}>
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={isEndpoint ? 1.8 : 0.85}
                  fill={isEndpoint ? '#079FC0' : 'rgba(163,163,163,0.45)'}
                />
                {!isEndpoint && (
                  <text
                    x={c.x + 1.8}
                    y={c.y + 0.8}
                    fontSize="2.35"
                    fill="rgba(212,212,212,0.58)"
                    fontFamily="DM Sans, sans-serif"
                  >
                    {hub.replace(' NCR', '')}
                  </text>
                )}
              </g>
            );
          })}

          <path
            d={fullPath}
            fill="none"
            stroke={isCancelled ? '#F43F5E' : 'rgba(7, 159, 192, 0.35)'}
            strokeWidth="0.9"
            strokeDasharray="2 1.6"
          />

          {!isCancelled && (
            <path
              d={fullPath}
              fill="none"
              stroke="url(#routeGrad)"
              strokeWidth="1.25"
              pathLength={100}
              strokeDasharray={`${progressPct} 100`}
              strokeLinecap="round"
            />
          )}

          <g>
            <circle cx={start.x} cy={start.y} r="2.6" fill="#0A0A0A" stroke="#079FC0" strokeWidth="0.9" />
            <text
              x={start.x}
              y={start.y - 4.2}
              textAnchor="middle"
              fontSize="2.9"
              fontWeight="600"
              fill="#FFFFFF"
              fontFamily="DM Sans, sans-serif"
            >
              {originCity.replace(' NCR', '')}
            </text>
          </g>

          <g>
            <circle cx={end.x} cy={end.y} r="2.6" fill="#0A0A0A" stroke="#FFFFFF" strokeWidth="0.9" />
            <text
              x={end.x}
              y={end.y + 5.8}
              textAnchor="middle"
              fontSize="2.9"
              fontWeight="600"
              fill="#FFFFFF"
              fontFamily="DM Sans, sans-serif"
            >
              {destinationCity.replace(' NCR', '')}
            </text>
          </g>

          {!isCancelled && progressPct > 0 && progressPct < 100 && (
            <g>
              <circle cx={curX} cy={curY} r="3.6" fill="rgba(7, 159, 192, 0.25)" />
              <circle cx={curX} cy={curY} r="1.9" fill="#079FC0" stroke="#FFFFFF" strokeWidth="0.55" />
            </g>
          )}
        </svg>
      </div>

      <div className="px-5 py-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-neutral-400">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-[#079FC0] inline-block" />
            Origin Hub
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-white inline-block" />
            Destination
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#079FC0] inline-block" />
            Current Position
          </span>
        </div>
        <span>NH-48 / NH-44 / Coastal Corridors</span>
      </div>
    </div>
  );
};
