import React from 'react';

interface Tower3DBlockProps {
  height: number;
  maxHeight: number;
  notes?: number[];
  isGiven: boolean;
  isSelected: boolean;
  hasConflict: boolean;
  isJustBuilt: boolean;
  demolishingHeight: number | null;
}

export const Tower3DBlock: React.FC<Tower3DBlockProps> = ({
  height,
  maxHeight,
  notes = [],
  isGiven,
  isSelected,
  hasConflict,
  isJustBuilt,
  demolishingHeight,
}) => {
  const displayHeight = height > 0 ? height : demolishingHeight ?? 0;
  const isDemolishing = height === 0 && demolishingHeight !== null;

  if (displayHeight === 0) {
    if (notes.length > 0) {
      const cols = maxHeight <= 4 ? 'grid-cols-2' : 'grid-cols-3';
      return (
        <div
          className={`w-full h-full p-1.5 grid ${cols} gap-0.5 place-items-center select-none pointer-events-none`}
          data-testid="cell-notes"
        >
          {Array.from({ length: maxHeight }, (_, i) => i + 1).map((num) => {
            const active = notes.includes(num);
            return (
              <span
                key={num}
                className={`text-[10px] sm:text-xs font-semibold tabular-nums leading-none ${
                  active
                    ? 'text-[var(--seed-accent)] dark:text-slate-100'
                    : 'text-transparent'
                }`}
              >
                {num}
              </span>
            );
          })}
        </div>
      );
    }

    return (
      <div className="relative w-full h-full flex items-center justify-center">
        <div
          className={`w-[54%] h-[54%] rounded-md border border-dashed transition-colors duration-150 ${
            isSelected
              ? 'border-[var(--seed-accent)] bg-[var(--seed-accent-soft)]'
              : 'border-slate-300/80 dark:border-slate-700/80'
          }`}
        />
      </div>
    );
  }

  // Slight top-down 3D perspective depth scaled cleanly in SVG viewBox (0..100)
  const ratio = displayHeight / maxHeight;
  const dx = Math.round(5 + ratio * 11); // oblique horizontal extrusion
  const dy = Math.round(6 + ratio * 13); // oblique vertical extrusion

  // Keep the entire extruded tower centered comfortably inside 100x100 cell coordinates
  const roofW = 64;
  const roofH = 62;
  const rx = Math.round(50 - roofW / 2 - dx * 0.45);
  const ry = Math.round(50 - roofH / 2 - dy * 0.45);

  const roofFill = hasConflict
    ? '#ef4444'
    : isGiven
      ? '#334155'
      : 'var(--seed-accent)';

  const southFill = hasConflict
    ? '#b91c1c'
    : isGiven
      ? '#1e293b'
      : 'var(--seed-accent)';

  const eastFill = hasConflict
    ? '#991b1b'
    : isGiven
      ? '#0f172a'
      : 'var(--seed-accent)';

  const roofOpacity = !hasConflict && !isGiven ? 0.72 + ratio * 0.28 : 1;

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center select-none pointer-events-none ${
        isDemolishing
          ? 'animate-tower-demolish'
          : isJustBuilt
            ? 'animate-tower-rise'
            : ''
      }`}
    >
      {isDemolishing && (
        <div className="absolute inset-2 rounded-lg border-2 border-amber-500/60 animate-dust-burst" />
      )}

      <svg
        viewBox="0 0 100 100"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        {/* Ground Cast Shadow */}
        <polygon
          points={`${rx + dx + 3},${ry + dy + 4} ${rx + roofW + dx + 3},${ry + dy + 4} ${rx + roofW + dx + 3},${ry + roofH + dy + 4} ${rx + dx + 3},${ry + roofH + dy + 4}`}
          fill="rgba(15, 23, 42, 0.18)"
        />

        {/* South Facade (front/bottom 3D wall) */}
        <polygon
          points={`${rx},${ry + roofH} ${rx + roofW},${ry + roofH} ${rx + roofW + dx},${ry + roofH + dy} ${rx + dx},${ry + roofH + dy}`}
          fill={southFill}
          opacity={roofOpacity}
          style={!hasConflict && !isGiven ? { filter: 'brightness(0.72)' } : undefined}
        />

        {/* East Facade (right 3D wall) */}
        <polygon
          points={`${rx + roofW},${ry} ${rx + roofW + dx},${ry + dy} ${rx + roofW + dx},${ry + roofH + dy} ${rx + roofW},${ry + roofH}`}
          fill={eastFill}
          opacity={roofOpacity}
          style={!hasConflict && !isGiven ? { filter: 'brightness(0.52)' } : undefined}
        />

        {/* Architectural Window Strips on South Wall */}
        {Array.from({ length: Math.min(displayHeight, 3) }).map((_, rowIdx) => {
          const t = (rowIdx + 0.5) / Math.min(displayHeight, 3);
          const x1 = rx + 8 + dx * t;
          const x2 = rx + roofW - 8 + dx * t;
          const y = ry + roofH + dy * t;
          return (
            <line
              key={rowIdx}
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Rooftop Slab */}
        <rect
          x={rx}
          y={ry}
          width={roofW}
          height={roofH}
          rx="7"
          fill={roofFill}
          opacity={roofOpacity}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.5"
        />

        {/* Inner Rooftop Parapet */}
        <rect
          x={rx + 5}
          y={ry + 5}
          width={roofW - 10}
          height={roofH - 10}
          rx="4"
          fill="none"
          stroke={isGiven ? 'rgba(251,191,36,0.45)' : 'rgba(255,255,255,0.25)'}
          strokeWidth="1.2"
        />

        {/* Height Number */}
        <text
          x={rx + roofW / 2}
          y={ry + roofH / 2 + 2}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#ffffff"
          fontSize="25"
          fontWeight="700"
          style={{ fontVariantNumeric: 'tabular-nums' }}
        >
          {displayHeight}
        </text>

        {/* Story Indicator Dots */}
        {Array.from({ length: displayHeight }).map((_, i) => {
          const spacing = 7;
          const totalW = (displayHeight - 1) * spacing;
          const cx = rx + roofW / 2 - totalW / 2 + i * spacing;
          const cy = ry + roofH - 10;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="2"
              fill={isGiven ? '#fde68a' : 'rgba(255,255,255,0.85)'}
            />
          );
        })}
      </svg>
    </div>
  );
};
