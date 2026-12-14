import React from 'react';

export const SkyscraperConstructionArt: React.FC = () => {
  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-b from-slate-100 via-slate-50 to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 shadow-sm"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 640 400"
        className="w-full h-auto block select-none"
        role="img"
        aria-label="Stylized skyscraper under construction"
      >
        <defs>
          {/* Architectural drafting grid */}
          <pattern
            id="archGrid"
            width="32"
            height="32"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 32 0 L 0 0 0 32"
              fill="none"
              className="stroke-slate-300/45 dark:stroke-slate-700/35"
              strokeWidth="0.75"
            />
          </pattern>

          {/* Diagonal glass facade sheen */}
          <linearGradient id="glassSheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.34" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.16" />
          </linearGradient>

          {/* Soft sky halo */}
          <radialGradient id="skyHalo" cx="54%" cy="32%" r="55%">
            <stop offset="0%" stopColor="var(--seed-accent)" stopOpacity="0.16" />
            <stop offset="70%" stopColor="var(--seed-accent)" stopOpacity="0.03" />
            <stop offset="100%" stopColor="var(--seed-accent)" stopOpacity="0" />
          </radialGradient>

          {/* Warm crane amber gradient */}
          <linearGradient id="craneAmber" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>

        {/* Background Grid & Atmospheric Glow */}
        <rect width="640" height="400" fill="url(#archGrid)" />
        <rect width="640" height="400" fill="url(#skyHalo)" />

        {/* Distant Horizon Skyline Silhouettes (matching up-right 2.5D projection) */}
        <g className="fill-slate-200/80 dark:fill-slate-800/70">
          {/* Far left tower */}
          <polygon points="36,360 36,232 94,232 94,360" />
          <polygon
            points="94,232 114,224 114,352 94,360"
            className="fill-slate-300/75 dark:fill-slate-800/95"
          />

          {/* Mid-left stepped building */}
          <polygon points="104,360 104,268 158,268 158,360" />
          <polygon points="116,268 116,204 148,204 148,268" />
          <polygon
            points="148,204 166,196 166,352 148,360"
            className="fill-slate-300/70 dark:fill-slate-800/90"
          />

          {/* Mid-right overlapping tower */}
          <polygon points="446,360 446,198 506,198 506,360" />
          <polygon
            points="506,198 528,189 528,351 506,360"
            className="fill-slate-300/80 dark:fill-slate-800/95"
          />

          {/* Far right building */}
          <polygon points="540,360 540,252 596,252 596,360" />
          <polygon
            points="596,252 612,245 612,353 596,360"
            className="fill-slate-300/70 dark:fill-slate-800/90"
          />
        </g>

        {/* Subtle window bands on background silhouettes */}
        <g className="stroke-slate-100/80 dark:stroke-slate-700/50" strokeWidth="1.5">
          <line x1="46" y1="252" x2="84" y2="252" />
          <line x1="46" y1="272" x2="84" y2="272" />
          <line x1="46" y1="292" x2="84" y2="292" />
          <line x1="456" y1="220" x2="496" y2="220" />
          <line x1="456" y1="242" x2="496" y2="242" />
          <line x1="456" y1="264" x2="496" y2="264" />
          <line x1="456" y1="286" x2="496" y2="286" />
        </g>

        {/* Ground Plaza & Street Plane */}
        <rect
          x="16"
          y="360"
          width="608"
          height="6"
          rx="3"
          className="fill-slate-300 dark:fill-slate-700"
        />
        <line
          x1="24"
          y1="376"
          x2="616"
          y2="376"
          className="stroke-slate-300/70 dark:stroke-slate-700/60"
          strokeWidth="1.2"
          strokeDasharray="8 6"
        />

        {/* ============================================================
            HERO SKYSCRAPER UNDER CONSTRUCTION (Watertight 2.5D Oblique)
            Front face: x 220..348 | Depth offset: (+40, -16) up-right
           ============================================================ */}

        {/* Soft architectural drop shadow on ground */}
        <ellipse
          cx="316"
          cy="364"
          rx="116"
          ry="8"
          className="fill-slate-400/25 dark:fill-black/45"
        />

        {/* 1. Completed Lower & Mid Tower Section (Floors 1 to 8: y=194..360) */}
        <g>
          {/* Front glass curtain wall */}
          <rect
            x="220"
            y="194"
            width="128"
            height="166"
            fill="var(--seed-accent)"
          />
          <rect
            x="220"
            y="194"
            width="128"
            height="166"
            fill="url(#glassSheen)"
          />

          {/* Side shaded depth wall (+40, -16) */}
          <polygon
            points="348,194 388,178 388,344 348,360"
            fill="var(--seed-accent)"
          />
          <polygon
            points="348,194 388,178 388,344 348,360"
            fill="#0f172a"
            fillOpacity="0.34"
          />

          {/* Top concrete deck slab at y=194 (watertight seam) */}
          <polygon
            points="220,194 260,178 388,178 348,194"
            className="fill-slate-300 dark:fill-slate-600"
          />

          {/* Vertical architectural mullions (front) */}
          <g stroke="#ffffff" strokeOpacity="0.28" strokeWidth="1.5">
            <line x1="246" y1="194" x2="246" y2="334" />
            <line x1="272" y1="194" x2="272" y2="334" />
            <line x1="298" y1="194" x2="298" y2="334" />
            <line x1="324" y1="194" x2="324" y2="334" />
          </g>

          {/* Horizontal spandrel floor bands (front + matching (-16) side slope) */}
          {[214, 234, 254, 274, 294, 314, 334].map((yPos, idx) => (
            <g key={idx}>
              <line
                x1="220"
                y1={yPos}
                x2="348"
                y2={yPos}
                stroke="#ffffff"
                strokeOpacity="0.35"
                strokeWidth="2"
              />
              <line
                x1="348"
                y1={yPos}
                x2="388"
                y2={yPos - 16}
                stroke="#ffffff"
                strokeOpacity="0.18"
                strokeWidth="1.5"
              />
            </g>
          ))}

          {/* Architectural diagonal facade reflection highlight */}
          <polygon
            points="232,202 264,202 316,326 284,326"
            fill="#ffffff"
            fillOpacity="0.12"
          />

          {/* Ground Podium Lobby Entrance */}
          <rect
            x="220"
            y="334"
            width="128"
            height="26"
            className="fill-slate-900/65 dark:fill-slate-950/80"
          />
          <rect x="234" y="340" width="20" height="20" rx="1" fill="#fde68a" fillOpacity="0.78" />
          <rect x="262" y="340" width="44" height="20" rx="1" fill="#fef3c7" fillOpacity="0.88" />
          <rect x="314" y="340" width="20" height="20" rx="1" fill="#fde68a" fillOpacity="0.78" />
        </g>

        {/* 2. External Construction Hoist Elevator on Left Edge */}
        <g>
          {/* Steel mast rail */}
          <rect
            x="206"
            y="112"
            width="6"
            height="248"
            className="fill-slate-400 dark:fill-slate-600"
          />
          {[132, 162, 192, 222, 252, 282, 312, 342].map((yPos) => (
            <line
              key={yPos}
              x1="206"
              y1={yPos}
              x2="220"
              y2={yPos}
              className="stroke-slate-500 dark:stroke-slate-500"
              strokeWidth="1.5"
            />
          ))}
          {/* Hoist lift cage */}
          <rect
            x="196"
            y="224"
            width="20"
            height="26"
            rx="2"
            fill="url(#craneAmber)"
          />
          <rect
            x="200"
            y="229"
            width="12"
            height="12"
            rx="1"
            className="fill-slate-900/75"
          />
        </g>

        {/* 3. Active Construction Zone: Central Concrete Core + Exposed Steel Skeleton (y=104..194) */}
        <g>
          {/* Inner reinforced concrete elevator core */}
          <rect
            x="264"
            y="96"
            width="48"
            height="96"
            className="fill-slate-400/80 dark:fill-slate-700/90"
          />
          <polygon
            points="312,96 336,86 336,182 312,192"
            className="fill-slate-500/80 dark:fill-slate-800/95"
          />

          {/* Partially installed glass curtain wall on floor 9 (half-clad!) */}
          <rect
            x="222"
            y="164"
            width="76"
            height="30"
            fill="var(--seed-accent)"
            fillOpacity="0.84"
          />
          <line
            x1="246"
            y1="164"
            x2="246"
            y2="194"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />
          <line
            x1="272"
            y1="164"
            x2="272"
            y2="194"
            stroke="#ffffff"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />

          {/* Horizontal steel deck floor slabs (floors 9, 10, 11) with matching (-16) side */}
          {[164, 134, 104].map((yPos, idx) => (
            <g key={idx}>
              <polygon
                points={`220,${yPos} 260,${yPos - 16} 388,${yPos - 16} 348,${yPos}`}
                className="fill-slate-300/75 dark:fill-slate-600/70"
              />
              <rect
                x="220"
                y={yPos - 2}
                width="128"
                height="4.5"
                className="fill-slate-600 dark:fill-slate-400"
              />
              <polygon
                points={`348,${yPos - 2} 388,${yPos - 18} 388,${yPos - 13.5} 348,${yPos + 2.5}`}
                className="fill-slate-700 dark:fill-slate-500"
              />
            </g>
          ))}

          {/* Steel I-beam vertical columns (front + matching (-16) depth side) */}
          <g className="stroke-slate-700 dark:stroke-slate-300" strokeWidth="3" strokeLinecap="square">
            <line x1="222" y1="104" x2="222" y2="194" />
            <line x1="262" y1="104" x2="262" y2="194" />
            <line x1="305" y1="104" x2="305" y2="194" />
            <line x1="346" y1="104" x2="346" y2="194" />
            {/* Side depth steel columns */}
            <line x1="368" y1="95" x2="368" y2="185" strokeOpacity="0.7" />
            <line x1="387" y1="88" x2="387" y2="178" strokeOpacity="0.65" />
          </g>

          {/* Structural diagonal X-bracing on exposed floors */}
          <g className="stroke-slate-600/75 dark:stroke-slate-400/65" strokeWidth="1.6">
            <line x1="222" y1="134" x2="262" y2="164" />
            <line x1="262" y1="134" x2="222" y2="164" />
            <line x1="305" y1="134" x2="346" y2="164" />
            <line x1="346" y1="134" x2="305" y2="164" />
            <line x1="222" y1="104" x2="262" y2="134" />
            <line x1="305" y1="104" x2="346" y2="134" />
            {/* Side X-bracing */}
            <line x1="348" y1="164" x2="387" y2="118" />
            <line x1="348" y1="134" x2="387" y2="148" />
          </g>

          {/* Safety perimeter guardrail bands in construction amber */}
          <g stroke="#f59e0b" strokeWidth="2" strokeDasharray="6 4">
            <line x1="220" y1="186" x2="348" y2="186" />
            <line x1="220" y1="156" x2="348" y2="156" />
            <line x1="220" y1="126" x2="348" y2="126" />
          </g>
        </g>

        {/* 4. Tower Crane Rising Above the Core */}
        <g>
          {/* Vertical Crane Lattice Mast */}
          <rect
            x="280"
            y="38"
            width="14"
            height="62"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.4"
          />
          <g stroke="#f59e0b" strokeWidth="1.5">
            <line x1="280" y1="48" x2="294" y2="60" />
            <line x1="294" y1="48" x2="280" y2="60" />
            <line x1="280" y1="62" x2="294" y2="74" />
            <line x1="294" y1="62" x2="280" y2="74" />
            <line x1="280" y1="76" x2="294" y2="88" />
            <line x1="294" y1="76" x2="280" y2="88" />
          </g>

          {/* Crane Apex Peak & Support Cables */}
          <polygon
            points="280,38 287,18 294,38"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.2"
          />
          <line x1="287" y1="19" x2="184" y2="42" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.2" />
          <line x1="287" y1="19" x2="452" y2="42" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.2" />

          {/* Operator Cabin */}
          <rect
            x="294"
            y="44"
            width="14"
            height="13"
            rx="2"
            fill="url(#craneAmber)"
          />
          <rect x="297" y="47" width="8" height="6" rx="1" className="fill-slate-900/80" />

          {/* Horizontal Jib Boom + Counter-Jib */}
          <rect
            x="170"
            y="38"
            width="302"
            height="8"
            rx="1.5"
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.2"
          />
          {/* Jib truss diagonals */}
          <g stroke="#f59e0b" strokeWidth="1.3">
            {[182, 202, 222, 242, 262, 304, 324, 344, 364, 384, 404, 424, 444].map((xPos) => (
              <line key={xPos} x1={xPos} y1="38" x2={xPos + 12} y2="46" />
            ))}
          </g>

          {/* Counterweight Blocks (left side of boom) */}
          <rect
            x="176"
            y="46"
            width="28"
            height="14"
            rx="2"
            className="fill-slate-600 dark:fill-slate-400"
          />
          <line x1="184" y1="46" x2="184" y2="60" className="stroke-slate-400 dark:stroke-slate-700" strokeWidth="1.2" />
          <line x1="194" y1="46" x2="194" y2="60" className="stroke-slate-400 dark:stroke-slate-700" strokeWidth="1.2" />

          {/* Trolley & Hoisted Tower Glass Module (animated gentle hover/lift) */}
          <g className="animate-crane-hoist">
            {/* Trolley carriage on boom */}
            <rect
              x="408"
              y="44"
              width="24"
              height="7"
              rx="1.5"
              className="fill-slate-700 dark:fill-slate-300"
            />
            {/* Twin steel hoist cables */}
            <line x1="415" y1="51" x2="415" y2="80" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.2" />
            <line x1="425" y1="51" x2="425" y2="80" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.2" />
            {/* Hook block */}
            <rect x="413" y="79" width="14" height="6" rx="1" fill="#f59e0b" />

            {/* Rigging spreader slings */}
            <line x1="420" y1="85" x2="394" y2="104" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.2" />
            <line x1="420" y1="85" x2="446" y2="104" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.2" />

            {/* Suspended Prefab 2.5D Tower Module (matching up-right projection) */}
            <g>
              <rect
                x="390"
                y="104"
                width="48"
                height="24"
                fill="var(--seed-accent)"
              />
              <rect
                x="390"
                y="104"
                width="48"
                height="24"
                fill="url(#glassSheen)"
              />
              <polygon
                points="390,104 404,98 452,98 438,104"
                fill="var(--seed-accent)"
                fillOpacity="0.72"
              />
              <polygon
                points="438,104 452,98 452,122 438,128"
                fill="var(--seed-accent)"
              />
              <polygon
                points="438,104 452,98 452,122 438,128"
                fill="#0f172a"
                fillOpacity="0.32"
              />
              <line x1="406" y1="104" x2="406" y2="128" stroke="#ffffff" strokeOpacity="0.38" strokeWidth="1.3" />
              <line x1="422" y1="104" x2="422" y2="128" stroke="#ffffff" strokeOpacity="0.38" strokeWidth="1.3" />
            </g>
          </g>
        </g>

        {/* Subtle Warning Beacons on Crane Tip */}
        <circle cx="287" cy="17" r="3" fill="#ef4444" />
        <circle cx="472" cy="42" r="2.5" fill="#ef4444" />
      </svg>
    </div>
  );
};
