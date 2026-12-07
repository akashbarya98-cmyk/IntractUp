'use client';

import React from 'react';

interface SpatialCornerBracketsProps {
  /** Accent palette matching the host card or active Neural Intent */
  tone?: 'violet' | 'cyan' | 'emerald' | 'amber';
  /** Corner inset class (default 'inset-2.5') */
  insetClass?: string;
}

/**
 * Precision L-shaped 8px hairline corner brackets for flagship Spatial OS cards.
 * Place inside a `group relative` container so brackets illuminate crisply on hover.
 */
export function SpatialCornerBrackets({
  tone = 'violet',
  insetClass = 'inset-2',
}: SpatialCornerBracketsProps) {
  const toneClasses =
    tone === 'amber'
      ? 'border-amber-600/35 group-hover:border-amber-500 dark:border-amber-400/30 dark:group-hover:border-amber-300 group-hover:drop-shadow-[0_0_6px_rgba(245,158,11,0.55)]'
      : tone === 'cyan'
        ? 'border-cyan-600/35 group-hover:border-[#06B6D4] dark:border-cyan-400/35 dark:group-hover:border-[#22D3EE] group-hover:drop-shadow-[0_0_6px_rgba(6,182,212,0.58)]'
        : tone === 'emerald'
          ? 'border-emerald-600/35 group-hover:border-emerald-500 dark:border-emerald-400/35 dark:group-hover:border-emerald-300 group-hover:drop-shadow-[0_0_6px_rgba(16,185,129,0.55)]'
          : 'border-slate-500/35 group-hover:border-[#6D28D9] dark:border-cyan-400/30 dark:group-hover:border-[#22D3EE] group-hover:drop-shadow-[0_0_6px_rgba(34,211,238,0.5)]';

  const baseBracket = `absolute h-2 w-2 transition-all duration-300 ease-out opacity-55 group-hover:opacity-100 ${toneClasses}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute ${insetClass} z-30`}
    >
      {/* Top-Left L Bracket */}
      <span className={`${baseBracket} left-0 top-0 border-l-[1.5px] border-t-[1.5px]`} />
      {/* Top-Right L Bracket */}
      <span className={`${baseBracket} right-0 top-0 border-r-[1.5px] border-t-[1.5px]`} />
      {/* Bottom-Left L Bracket */}
      <span className={`${baseBracket} bottom-0 left-0 border-b-[1.5px] border-l-[1.5px]`} />
      {/* Bottom-Right L Bracket */}
      <span className={`${baseBracket} bottom-0 right-0 border-b-[1.5px] border-r-[1.5px]`} />
    </div>
  );
}
