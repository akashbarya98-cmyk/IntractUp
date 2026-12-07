'use client';

import React from 'react';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';

interface XrayNodeTagProps {
  label: string;
  className?: string;
}

/**
 * Renders a non-intrusive monospace spatial metadata tag in the top-right corner
 * of flagship UI cards ONLY while Holographic Blueprint / X-Ray Vision mode is active.
 */
export function XrayNodeTag({ label, className = '' }: XrayNodeTagProps) {
  const { xrayMode } = useSpatialExperience();
  if (!xrayMode) return null;

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute right-2.5 top-2.5 z-30 inline-flex max-w-[calc(100%-1.25rem)] items-center gap-1.5 truncate rounded border border-cyan-500/50 bg-white/90 px-2 py-0.5 font-mono-tabular text-[9px] font-bold uppercase tracking-[0.12em] text-[#0E7490] shadow-[0_0_12px_-3px_rgba(6,182,212,0.45)] dark:border-cyan-400/50 dark:bg-[#060C16]/92 dark:text-[#67E8F9] ${className}`}
    >
      <span className="h-1 w-1 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_6px_#22D3EE]" />
      <span className="truncate">{label}</span>
    </span>
  );
}
