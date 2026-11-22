import { useId } from 'react';

export type DieSides = 4 | 6 | 8 | 10 | 12 | 20 | 100;

interface PolyhedralDieProps {
  sides: DieSides;
  value: number;
  size?: 'lg' | 'md' | 'sm';
  rolling?: boolean;
}

const SIZE_CLASSES: Record<'lg' | 'md' | 'sm', string> = {
  lg: 'w-24 h-24 sm:w-28 sm:h-28',
  md: 'w-20 h-20 sm:w-22 sm:h-22',
  sm: 'w-14 h-14 sm:w-16 sm:h-16',
};

const D6_PIP_COORDS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [30, 30],
    [70, 70],
  ],
  3: [
    [30, 30],
    [50, 50],
    [70, 70],
  ],
  4: [
    [30, 30],
    [70, 30],
    [30, 70],
    [70, 70],
  ],
  5: [
    [30, 30],
    [70, 30],
    [50, 50],
    [30, 70],
    [70, 70],
  ],
  6: [
    [30, 28],
    [70, 28],
    [30, 50],
    [70, 50],
    [30, 72],
    [70, 72],
  ],
};

/**
 * Lightweight 3D-shaded polyhedral die SVG supporting D4, D6, D8, D10, D12, D20, and D100.
 * Zero heavy WebGL dependencies; crisp at every DPR in both light and dark modes.
 */
export function PolyhedralDie({ sides, value, size = 'md', rolling = false }: PolyhedralDieProps) {
  const uid = useId().replace(/:/g, '');
  const sizeClass = SIZE_CLASSES[size];

  // D6: Beveled realistic ivory cube with recessed high-contrast pips
  if (sides === 6) {
    const safeVal = Math.max(1, Math.min(6, Math.round(value)));
    const pips = D6_PIP_COORDS[safeVal] ?? D6_PIP_COORDS[1];
    return (
      <div
        className={`${sizeClass} relative select-none drop-shadow-[0_8px_14px_rgba(15,23,42,0.22)]`}
        aria-label={`D6 showing ${safeVal}`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`d6Body-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="55%" stopColor="#F1F5F9" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
            <linearGradient id={`d6Face-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
            <radialGradient id={`d6PipDark-${uid}`} cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0F172A" />
            </radialGradient>
            <radialGradient id={`d6PipRed-${uid}`} cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#9F1239" />
            </radialGradient>
          </defs>

          {/* Subtle 3D bottom extrusion */}
          <rect x="8" y="12" width="84" height="84" rx="18" fill="#64748B" opacity="0.45" />
          {/* Main beveled body */}
          <rect
            x="6"
            y="6"
            width="86"
            height="86"
            rx="18"
            fill={`url(#d6Body-${uid})`}
            stroke="#94A3B8"
            strokeWidth="2"
          />
          {/* Inner concave dish */}
          <rect
            x="14"
            y="14"
            width="70"
            height="70"
            rx="13"
            fill={`url(#d6Face-${uid})`}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          {/* Specular top-left highlight */}
          <path
            d="M22 16 H70"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.9"
          />

          {/* Recessed pips */}
          {pips.map(([cx, cy], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy + 1.2} r={safeVal === 1 ? 10.5 : 7.4} fill="#FFFFFF" opacity="0.8" />
              <circle
                cx={cx}
                cy={cy}
                r={safeVal === 1 ? 10 : 7.1}
                fill={safeVal === 1 ? `url(#d6PipRed-${uid})` : `url(#d6PipDark-${uid})`}
              />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // D4: Faceted Tetrahedron
  if (sides === 4) {
    return (
      <div
        className={`${sizeClass} relative select-none drop-shadow-[0_8px_14px_rgba(15,23,42,0.25)]`}
        aria-label={`D4 showing ${value}`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`d4Left-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
            <linearGradient id={`d4Right-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0369A1" />
              <stop offset="100%" stopColor="#0C4A6E" />
            </linearGradient>
          </defs>
          {/* Left lit facet */}
          <polygon points="50,8 10,86 50,74" fill={`url(#d4Left-${uid})`} stroke="#E0F2FE" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Right shaded facet */}
          <polygon points="50,8 90,86 50,74" fill={`url(#d4Right-${uid})`} stroke="#7DD3FC" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Bottom base edge */}
          <polygon points="10,86 90,86 50,74" fill="#075985" stroke="#BAE6FD" strokeWidth="1.2" strokeLinejoin="round" />
          {/* Crisp high-contrast value */}
          <text
            x="50"
            y="60"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FFFFFF"
            fontSize="28"
            fontWeight="800"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            style={{ filter: 'drop-shadow(0 1px 2px rgba(15,23,42,0.65))' }}
          >
            {rolling ? '·' : value}
          </text>
        </svg>
      </div>
    );
  }

  // D8: Octahedron
  if (sides === 8) {
    return (
      <div
        className={`${sizeClass} relative select-none drop-shadow-[0_8px_14px_rgba(15,23,42,0.25)]`}
        aria-label={`D8 showing ${value}`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`d8Center-${uid}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          {/* Outer faceted diamond */}
          <polygon points="50,5 12,50 50,95 88,50" fill="#065F46" stroke="#A7F3D0" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Left bevel */}
          <polygon points="50,5 12,50 24,62" fill="#10B981" opacity="0.8" />
          {/* Right bevel */}
          <polygon points="50,5 88,50 76,62" fill="#064E3B" opacity="0.9" />
          {/* Bottom bevel */}
          <polygon points="24,62 76,62 50,95" fill="#047857" opacity="0.85" />
          {/* Primary front triangular face */}
          <polygon
            points="50,12 22,64 78,64"
            fill={`url(#d8Center-${uid})`}
            stroke="#D1FAE5"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <text
            x="50"
            y="49"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FFFFFF"
            fontSize="26"
            fontWeight="800"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            style={{ filter: 'drop-shadow(0 1px 2px rgba(6,78,59,0.75))' }}
          >
            {rolling ? '·' : value}
          </text>
        </svg>
      </div>
    );
  }

  // D10 & D100: Pentagonal Trapezohedron (Kite-faceted)
  if (sides === 10 || sides === 100) {
    const isPercentile = sides === 100;
    const topColor = isPercentile ? '#F59E0B' : '#6366F1';
    const midColor = isPercentile ? '#B45309' : '#4338CA';
    const darkColor = isPercentile ? '#78350F' : '#312E81';
    const rimColor = isPercentile ? '#FDE68A' : '#C7D2FE';

    return (
      <div
        className={`${sizeClass} relative select-none drop-shadow-[0_8px_14px_rgba(15,23,42,0.26)]`}
        aria-label={`D${sides} showing ${value}`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`d10Face-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={topColor} />
              <stop offset="100%" stopColor={midColor} />
            </linearGradient>
          </defs>
          {/* Outer trapezohedron silhouette */}
          <polygon
            points="50,5 89,44 50,95 11,44"
            fill={darkColor}
            stroke={rimColor}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Left wing facet */}
          <polygon points="50,5 11,44 27,62 50,74" fill={midColor} opacity="0.88" />
          {/* Right wing facet */}
          <polygon points="50,5 89,44 73,62 50,74" fill={darkColor} opacity="0.95" />
          {/* Main kite center face */}
          <polygon
            points="50,9 77,46 50,74 23,46"
            fill={`url(#d10Face-${uid})`}
            stroke={rimColor}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {isPercentile && (
            <text
              x="50"
              y="26"
              textAnchor="middle"
              fill="#FEF3C7"
              fontSize="9"
              fontWeight="700"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            >
              %
            </text>
          )}
          <text
            x="50"
            y={isPercentile ? '49' : '46'}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FFFFFF"
            fontSize={isPercentile && value >= 100 ? '20' : '24'}
            fontWeight="800"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            style={{ filter: 'drop-shadow(0 1px 2px rgba(15,23,42,0.7))' }}
          >
            {rolling ? '·' : value}
          </text>
        </svg>
      </div>
    );
  }

  // D12: Dodecahedron (Pentagon-faceted)
  if (sides === 12) {
    return (
      <div
        className={`${sizeClass} relative select-none drop-shadow-[0_8px_14px_rgba(15,23,42,0.26)]`}
        aria-label={`D12 showing ${value}`}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <defs>
            <linearGradient id={`d12Center-${uid}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#BE123C" />
            </linearGradient>
          </defs>
          {/* Outer decagon hull */}
          <polygon
            points="50,5 76,14 92,36 92,64 76,86 50,95 24,86 8,64 8,36 24,14"
            fill="#881337"
            stroke="#FECDD3"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          {/* Facet edge spokes */}
          <g stroke="#FDA4AF" strokeWidth="1.1" opacity="0.65">
            <line x1="50" y1="5" x2="50" y2="21" />
            <line x1="92" y1="36" x2="77" y2="41" />
            <line x1="76" y1="86" x2="67" y2="73" />
            <line x1="24" y1="86" x2="33" y2="73" />
            <line x1="8" y1="36" x2="23" y2="41" />
          </g>
          {/* Central pentagonal face */}
          <polygon
            points="50,21 77,41 67,73 33,73 23,41"
            fill={`url(#d12Center-${uid})`}
            stroke="#FFE4E6"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <text
            x="50"
            y="51"
            textAnchor="middle"
            dominantBaseline="central"
            fill="#FFFFFF"
            fontSize="24"
            fontWeight="800"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            style={{ filter: 'drop-shadow(0 1px 2px rgba(76,5,25,0.75))' }}
          >
            {rolling ? '·' : value}
          </text>
        </svg>
      </div>
    );
  }

  // D20: Icosahedron (20-sided triangular faceted polyhedron with Nat 20 / Nat 1 cue)
  const isNat20 = !rolling && value === 20;
  const isNat1 = !rolling && value === 1;
  const primaryStart = isNat20 ? '#FACC15' : isNat1 ? '#F43F5E' : '#8B5CF6';
  const primaryEnd = isNat20 ? '#B45309' : isNat1 ? '#9F1239' : '#5B21B6';
  const hullColor = isNat20 ? '#78350F' : isNat1 ? '#4C0519' : '#3B0764';
  const rimStroke = isNat20 ? '#FEF08A' : isNat1 ? '#FECDD3' : '#DDD6FE';

  return (
    <div
      className={`${sizeClass} relative select-none drop-shadow-[0_8px_16px_rgba(15,23,42,0.28)]`}
      aria-label={`D20 showing ${value}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
        <defs>
          <linearGradient id={`d20Face-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={primaryStart} />
            <stop offset="100%" stopColor={primaryEnd} />
          </linearGradient>
        </defs>
        {/* Outer icosahedron hexagon */}
        <polygon
          points="50,4 89,27 89,73 50,96 11,73 11,27"
          fill={hullColor}
          stroke={rimStroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Surrounding triangular facets for 3D depth */}
        <polygon points="50,4 89,27 50,24" fill={primaryStart} opacity="0.45" />
        <polygon points="50,4 11,27 50,24" fill={primaryStart} opacity="0.65" />
        <polygon points="11,27 24,69 11,73" fill={primaryEnd} opacity="0.7" />
        <polygon points="89,27 76,69 89,73" fill={hullColor} opacity="0.85" />
        <polygon points="24,69 76,69 50,96" fill={primaryEnd} opacity="0.6" />
        {/* Inner edge lines */}
        <g stroke={rimStroke} strokeWidth="1.1" opacity="0.7">
          <line x1="50" y1="4" x2="50" y2="24" />
          <line x1="11" y1="27" x2="24" y2="69" />
          <line x1="89" y1="27" x2="76" y2="69" />
          <line x1="11" y1="73" x2="24" y2="69" />
          <line x1="89" y1="73" x2="76" y2="69" />
        </g>
        {/* Central elevated equilateral triangle */}
        <polygon
          points="50,24 76,69 24,69"
          fill={`url(#d20Face-${uid})`}
          stroke={rimStroke}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <text
          x="50"
          y="53"
          textAnchor="middle"
          dominantBaseline="central"
          fill={isNat20 ? '#0F172A' : '#FFFFFF'}
          fontSize="22"
          fontWeight="900"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {rolling ? '·' : value}
        </text>
      </svg>
    </div>
  );
}
