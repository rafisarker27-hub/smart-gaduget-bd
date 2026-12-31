interface ChargerProductVisualProps {
  className?: string;
}

export function ChargerProductVisual({ className = '' }: ChargerProductVisualProps) {
  return (
    <div
      role="img"
      aria-label="Ugreen Nexode 65W GaN 3-Port Fast Charger"
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#EDF5FC] via-[#E2EDF7] to-[#D6E4F2] ${className}`}
    >
      <svg
        viewBox="0 0 400 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id="chargerShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0A2463" stopOpacity="0.22" />
            <stop offset="65%" stopColor="#0A2463" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0A2463" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bodyFront" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2E3748" />
            <stop offset="55%" stopColor="#1B2230" />
            <stop offset="100%" stopColor="#101520" />
          </linearGradient>
          <linearGradient id="bodySide" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#4A5568" />
            <stop offset="100%" stopColor="#252E3E" />
          </linearGradient>
          <linearGradient id="bodyTop" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5C687C" />
            <stop offset="100%" stopColor="#2A3342" />
          </linearGradient>
          <linearGradient id="metalPin" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="204" cy="312" rx="112" ry="22" fill="url(#chargerShadow)" />

        {/* Folding Prongs (Left Back) */}
        <rect x="92" y="182" width="38" height="10" rx="3" transform="rotate(-14 92 182)" fill="url(#metalPin)" />
        <rect x="96" y="218" width="38" height="10" rx="3" transform="rotate(-14 96 218)" fill="url(#metalPin)" />

        {/* Charger Side Face */}
        <path
          d="M126 128 C126 116 134 106 146 102 L222 82 C230 80 238 82 244 88 L272 108 L184 294 L138 264 C130 258 126 249 126 239 V128Z"
          fill="url(#bodySide)"
        />

        {/* Charger Top Highlight */}
        <path
          d="M136 110 L218 88 C227 86 236 88 242 93 L278 118 C272 114 264 113 255 116 L172 138 C162 141 153 139 146 134 L132 122 C130 118 131 112 136 110Z"
          fill="url(#bodyTop)"
        />

        {/* Main Front Matte Body */}
        <rect
          x="166"
          y="126"
          width="118"
          height="172"
          rx="18"
          transform="rotate(-8 225 212)"
          fill="url(#bodyFront)"
          stroke="#4B5568"
          strokeWidth="1.5"
        />

        {/* Port Face Plate (Right Side Gloss) */}
        <g transform="rotate(-8 225 212)">
          <rect x="178" y="138" width="94" height="148" rx="12" fill="#141A26" stroke="#334155" strokeWidth="1" />

          {/* Status LED */}
          <circle cx="225" cy="156" r="2.8" fill="#0EA5E9" />

          {/* USB-C 1 */}
          <rect x="206" y="172" width="38" height="14" rx="7" fill="#06090F" stroke="#475569" strokeWidth="1.2" />
          <rect x="213" y="177.5" width="24" height="3" rx="1.5" fill="#94A3B8" />
          <text x="225" y="198" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="Source Code Pro, monospace" fontWeight="600">
            C1 · 65W
          </text>

          {/* USB-C 2 */}
          <rect x="206" y="208" width="38" height="14" rx="7" fill="#06090F" stroke="#475569" strokeWidth="1.2" />
          <rect x="213" y="213.5" width="24" height="3" rx="1.5" fill="#94A3B8" />
          <text x="225" y="234" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="Source Code Pro, monospace" fontWeight="600">
            C2 · 65W
          </text>

          {/* USB-A */}
          <rect x="199" y="244" width="52" height="18" rx="4" fill="#06090F" stroke="#475569" strokeWidth="1.2" />
          <rect x="206" y="248" width="38" height="5" rx="1.5" fill="#6D28D9" fillOpacity="0.85" />
          <text x="225" y="275" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontFamily="Instrument Sans, sans-serif" fontWeight="600">
            65W GaN
          </text>
        </g>

        {/* Subtle Side Engraving */}
        <g transform="rotate(-14 150 220)">
          <rect x="141" y="196" width="16" height="4" rx="2" fill="#F97316" fillOpacity="0.85" />
        </g>
      </svg>
    </div>
  );
}
