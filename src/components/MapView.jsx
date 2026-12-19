import { useMemo } from 'react';

const ROUTE = [
  [60, 214],
  [60, 175],
  [106, 175],
  [106, 135],
  [152, 135],
  [152, 95],
  [210, 95],
  [210, 60],
  [298, 60],
];

function pointAt(progress) {
  const clamped = Math.min(1, Math.max(0, progress));
  const segments = [];
  let total = 0;
  for (let i = 1; i < ROUTE.length; i += 1) {
    const [x1, y1] = ROUTE[i - 1];
    const [x2, y2] = ROUTE[i];
    const length = Math.hypot(x2 - x1, y2 - y1);
    segments.push({ x1, y1, x2, y2, length });
    total += length;
  }
  let target = clamped * total;
  for (const segment of segments) {
    if (target <= segment.length) {
      const ratio = segment.length === 0 ? 0 : target / segment.length;
      return {
        x: segment.x1 + (segment.x2 - segment.x1) * ratio,
        y: segment.y1 + (segment.y2 - segment.y1) * ratio,
      };
    }
    target -= segment.length;
  }
  return { x: ROUTE[ROUTE.length - 1][0], y: ROUTE[ROUTE.length - 1][1] };
}

export default function MapView({ progress = 0, height = 210, showCourier = true, className = '' }) {
  const routePoints = ROUTE.map(([x, y]) => `${x},${y}`).join(' ');
  const courier = useMemo(() => pointAt(progress), [progress]);

  return (
    <div className={`map ${className}`} style={{ height }}>
      <svg viewBox="0 0 360 260" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Delivery map">
        <defs>
          <linearGradient id="mapBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EEF3F9" />
            <stop offset="100%" stopColor="#E4EDF6" />
          </linearGradient>
          <filter id="pinShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#0B1220" floodOpacity="0.22" />
          </filter>
        </defs>

        <rect width="360" height="260" fill="url(#mapBg)" />

        {/* blocks */}
        {[
          [8, 8, 44, 44], [68, 8, 30, 44], [114, 8, 30, 44], [160, 8, 42, 44], [218, 8, 74, 44], [306, 8, 46, 44],
          [8, 68, 44, 20], [68, 68, 30, 20], [114, 68, 30, 20], [160, 68, 42, 20], [306, 68, 46, 20],
          [8, 103, 44, 24], [68, 103, 30, 24], [114, 103, 30, 24], [160, 103, 42, 24], [306, 103, 46, 24],
          [8, 143, 44, 24], [68, 143, 30, 24], [114, 143, 30, 24], [160, 143, 42, 24], [218, 143, 74, 24], [306, 143, 46, 24],
          [8, 183, 44, 24], [68, 183, 30, 24], [114, 183, 30, 24], [160, 183, 42, 24], [218, 183, 74, 24], [306, 183, 46, 24],
          [8, 223, 44, 30], [68, 223, 30, 30], [114, 223, 30, 30], [160, 223, 42, 30], [218, 223, 74, 30], [306, 223, 46, 30],
        ].map(([x, y, w, h], index) => (
          <rect key={index} x={x} y={y} width={w} height={h} rx="4" fill={index % 3 === 0 ? '#DEE8F2' : '#E7EEF6'} />
        ))}

        {/* park + water */}
        <rect x="220" y="103" width="70" height="34" rx="6" fill="#D3EBDD" />
        <circle cx="252" cy="120" r="6" fill="#B7DFC6" />
        <circle cx="268" cy="112" r="4.5" fill="#B7DFC6" />

        {/* roads */}
        {[60, 106, 152, 210, 298].map((x) => (
          <line key={`v${x}`} x1={x} y1="0" x2={x} y2="260" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
        ))}
        {[60, 95, 135, 175, 215].map((y) => (
          <line key={`h${y}`} x1="0" y1={y} x2="360" y2={y} stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
        ))}
        <line x1="0" y1="95" x2="360" y2="95" stroke="#F6C667" strokeWidth="4" opacity="0.55" />

        {/* route */}
        <polyline points={routePoints} fill="none" stroke="#FF5A1F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
        <polyline points={routePoints} fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeDasharray="4 8" strokeLinecap="round" opacity="0.85" />

        {/* store pin */}
        <g filter="url(#pinShadow)">
          <circle cx="60" cy="214" r="13" fill="#FFFFFF" />
          <text x="60" y="219" textAnchor="middle" fontSize="13">🏪</text>
        </g>

        {/* home pin */}
        <g filter="url(#pinShadow)">
          <circle cx="298" cy="60" r="13" fill="#FFFFFF" />
          <text x="298" y="65" textAnchor="middle" fontSize="13">🏠</text>
        </g>

        {/* courier */}
        {showCourier && (
          <g>
            <circle cx={courier.x} cy={courier.y} r="17" fill="#FF5A1F" opacity="0.16">
              <animate attributeName="r" values="14;22;14" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.26;0.02;0.26" dur="2.4s" repeatCount="indefinite" />
            </circle>
            <g filter="url(#pinShadow)">
              <circle cx={courier.x} cy={courier.y} r="12" fill="#0B1220" />
              <text x={courier.x} y={courier.y + 4.5} textAnchor="middle" fontSize="12">🛵</text>
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
