/**
 * Detailed brand emblems for holographic display.
 * Single-color SVGs using currentColor — works with .hologram glow.
 */

type Props = { brand: string; size?: number; className?: string }

export function BrandLogo({ brand, size = 88, className }: Props) {
  const baseProps = {
    width: size,
    height: size,
    viewBox: '0 0 100 100',
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    className,
  }

  switch (brand) {
    case 'BMW':
      return (
        <svg {...baseProps}>
          <defs>
            <path id="bmw-arc-top" d="M 16 50 A 34 34 0 0 1 84 50" />
            <path id="bmw-arc-bot" d="M 84 50 A 34 34 0 0 1 16 50" />
          </defs>
          {/* Outer thick ring */}
          <circle cx="50" cy="50" r="46" strokeWidth="2.8" />
          <circle cx="50" cy="50" r="38" strokeWidth="1.8" />
          {/* Quartered inner roundel with alternating fills */}
          <path d="M 50 50 L 50 16 A 34 34 0 0 1 84 50 Z" fill="currentColor" stroke="none" opacity="0.14" />
          <path d="M 50 50 L 50 84 A 34 34 0 0 1 16 50 Z" fill="currentColor" stroke="none" opacity="0.14" />
          {/* Cross dividers */}
          <line x1="50" y1="16" x2="50" y2="84" strokeWidth="1.4" />
          <line x1="16" y1="50" x2="84" y2="50" strokeWidth="1.4" />
          {/* BMW text — top arc */}
          <text fontFamily="Bebas Neue, Impact, sans-serif" fontSize="9" letterSpacing="0.32em" fill="currentColor" stroke="none">
            <textPath href="#bmw-arc-top" startOffset="50%" textAnchor="middle">B M W</textPath>
          </text>
          {/* Decorative dots top/bottom */}
          <circle cx="50" cy="8" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="50" cy="92" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      )

    case 'Mercedes-Benz':
      return (
        <svg {...baseProps}>
          {/* Outer ring */}
          <circle cx="50" cy="50" r="46" strokeWidth="2.5" />
          <circle cx="50" cy="50" r="38" strokeWidth="0.8" opacity="0.4" />
          {/* Three-pointed star polygon */}
          <path
            d="M 50 8 L 43.5 46 L 11.9 72 L 50 58 L 88.1 72 L 56.5 46 Z"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinejoin="round"
            opacity="0.95"
          />
          {/* Inner depth lines on each arm */}
          <g strokeWidth="0.6" opacity="0.5">
            <line x1="50" y1="8" x2="50" y2="50" />
            <line x1="11.9" y1="72" x2="50" y2="50" />
            <line x1="88.1" y1="72" x2="50" y2="50" />
          </g>
          <circle cx="50" cy="50" r="1.6" fill="currentColor" stroke="none" />
        </svg>
      )

    case 'Porsche':
      return (
        <svg {...baseProps}>
          {/* Shield outline */}
          <path d="M 50 4 L 86 14 L 86 42 Q 86 76 50 96 Q 14 76 14 42 L 14 14 Z" strokeWidth="2.2" />
          {/* Inner shield */}
          <path d="M 50 12 L 78 20 L 78 42 Q 78 70 50 86 Q 22 70 22 42 L 22 20 Z" strokeWidth="0.8" opacity="0.45" />
          {/* PORSCHE banner */}
          <line x1="22" y1="26" x2="78" y2="26" strokeWidth="1" />
          <text x="50" y="22" textAnchor="middle" fontFamily="Bebas Neue, Impact, sans-serif" fontSize="10" letterSpacing="0.22em" fill="currentColor" stroke="none">PORSCHE</text>
          {/* STUTTGART */}
          <text x="50" y="36" textAnchor="middle" fontFamily="Bebas Neue, Impact, sans-serif" fontSize="6" letterSpacing="0.18em" fill="currentColor" stroke="none">STUTTGART</text>
          {/* Quartered shield below */}
          <line x1="50" y1="42" x2="50" y2="86" strokeWidth="1" />
          <line x1="22" y1="64" x2="78" y2="64" strokeWidth="1" />
          {/* Antler stripes — top-right & bottom-left */}
          <g strokeWidth="1.4">
            <line x1="54" y1="48" x2="76" y2="48" />
            <line x1="54" y1="54" x2="76" y2="54" />
            <line x1="54" y1="60" x2="76" y2="60" />
            <line x1="24" y1="68" x2="46" y2="68" />
            <line x1="24" y1="74" x2="46" y2="74" />
            <line x1="24" y1="80" x2="46" y2="80" />
          </g>
          {/* Prancing horse silhouette — simplified (top-left & bottom-right quadrants) */}
          <g fill="currentColor" stroke="none" opacity="0.85">
            {/* Top-left small horse abstract */}
            <path d="M 34 50 L 36 48 L 38 49 L 39 52 L 42 53 L 41 56 L 38 56 L 37 60 L 35 60 L 35 56 L 33 56 L 32 58 L 31 56 L 32 52 Z" />
            {/* Bottom-right small horse abstract */}
            <path d="M 62 76 L 64 74 L 66 75 L 67 78 L 70 79 L 69 82 L 66 82 L 65 86 L 63 86 L 63 82 L 61 82 L 60 84 L 59 82 L 60 78 Z" />
          </g>
        </svg>
      )

    case 'Toyota':
      return (
        <svg {...baseProps}>
          <ellipse cx="50" cy="50" rx="46" ry="29" strokeWidth="3" />
          <ellipse cx="50" cy="50" rx="40" ry="24" strokeWidth="0.8" opacity="0.35" />
          <ellipse cx="50" cy="50" rx="11" ry="22" strokeWidth="3" />
          <ellipse cx="50" cy="36" rx="28" ry="8" strokeWidth="3" />
        </svg>
      )

    case 'Honda':
      return (
        <svg {...baseProps}>
          {/* Chamfered trapezoid frame (wider at top, like real Honda) */}
          <path d="M 18 26 L 26 18 L 74 18 L 82 26 L 82 74 L 74 82 L 26 82 L 18 74 Z" strokeWidth="2.6" />
          <path d="M 22 28 L 28 22 L 72 22 L 78 28 L 78 72 L 72 78 L 28 78 L 22 72 Z" strokeWidth="0.8" opacity="0.4" />
          {/* Bold H */}
          <g strokeWidth="7" strokeLinecap="square">
            <line x1="34" y1="32" x2="34" y2="68" />
            <line x1="66" y1="32" x2="66" y2="68" />
            <line x1="34" y1="50" x2="66" y2="50" />
          </g>
        </svg>
      )

    case 'Land Rover':
      return (
        <svg {...baseProps}>
          <defs>
            <path id="lr-top" d="M 22 51 A 28 12 0 0 1 78 51" />
            <path id="lr-bot" d="M 22 49 A 28 12 0 0 0 78 49" />
          </defs>
          {/* Outer & inner ellipses */}
          <ellipse cx="50" cy="50" rx="46" ry="22" strokeWidth="2.5" />
          <ellipse cx="50" cy="50" rx="40" ry="17" strokeWidth="1" opacity="0.45" />
          <ellipse cx="50" cy="50" rx="34" ry="13" strokeWidth="0.6" opacity="0.3" />
          {/* Curved LAND on top arc */}
          <text fontFamily="Bebas Neue, Impact, sans-serif" fontSize="10" letterSpacing="0.3em" fill="currentColor" stroke="none">
            <textPath href="#lr-top" startOffset="50%" textAnchor="middle">LAND</textPath>
          </text>
          {/* Curved ROVER on bottom arc — path runs left→right but sweep=0 makes it bulge down */}
          <text fontFamily="Bebas Neue, Impact, sans-serif" fontSize="10" letterSpacing="0.22em" fill="currentColor" stroke="none">
            <textPath href="#lr-bot" startOffset="50%" textAnchor="middle">ROVER</textPath>
          </text>
          {/* Small connecting dots between */}
          <circle cx="14" cy="50" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="86" cy="50" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      )

    case 'Jeep':
      return (
        <svg {...baseProps}>
          {/* JEEP wordmark */}
          <text x="50" y="40" textAnchor="middle" fontFamily="Bebas Neue, Impact, sans-serif" fontSize="34" fill="currentColor" stroke="none" letterSpacing="0.06em">JEEP</text>
          {/* Underline */}
          <line x1="18" y1="48" x2="82" y2="48" strokeWidth="1" opacity="0.4" />
          {/* Grille frame */}
          <rect x="22" y="56" width="56" height="30" rx="3" strokeWidth="2" />
          {/* 7-slot grille */}
          <g strokeWidth="2.6">
            <line x1="28" y1="60" x2="28" y2="82" />
            <line x1="35" y1="60" x2="35" y2="82" />
            <line x1="42" y1="60" x2="42" y2="82" />
            <line x1="50" y1="60" x2="50" y2="82" />
            <line x1="58" y1="60" x2="58" y2="82" />
            <line x1="65" y1="60" x2="65" y2="82" />
            <line x1="72" y1="60" x2="72" y2="82" />
          </g>
          {/* Round headlights flanking */}
          <circle cx="14" cy="70" r="5" strokeWidth="2" />
          <circle cx="14" cy="70" r="2" fill="currentColor" stroke="none" opacity="0.6" />
          <circle cx="86" cy="70" r="5" strokeWidth="2" />
          <circle cx="86" cy="70" r="2" fill="currentColor" stroke="none" opacity="0.6" />
        </svg>
      )

    default:
      return (
        <svg {...baseProps}>
          <circle cx="50" cy="50" r="44" strokeWidth="2" />
          <text x="50" y="62" textAnchor="middle" fontFamily="Bebas Neue, Impact, sans-serif" fontSize="42" fill="currentColor" stroke="none">{brand.charAt(0)}</text>
        </svg>
      )
  }
}
