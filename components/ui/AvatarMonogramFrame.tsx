'use client';

import React from 'react';
import { Crown } from 'lucide-react';

export type AvatarAccent =
  | 'amber'
  | 'violet'
  | 'cyan'
  | 'indigo'
  | 'emerald'
  | 'rose';

interface AvatarMonogramFrameProps {
  initials: string;
  accent: AvatarAccent;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isPresident?: boolean;
  isActive?: boolean;
  shape?: 'circle' | 'rounded';
  darkSurface?: boolean;
}

const RING_GRADIENTS: Record<AvatarAccent, string> = {
  amber: 'from-amber-300 via-yellow-400 to-violet-500',
  violet: 'from-violet-400 via-fuchsia-400 to-cyan-400',
  cyan: 'from-cyan-300 via-sky-400 to-indigo-500',
  indigo: 'from-indigo-400 via-violet-400 to-sky-400',
  emerald: 'from-emerald-300 via-teal-400 to-cyan-400',
  rose: 'from-rose-400 via-fuchsia-400 to-violet-500',
};

const ACTIVE_GLOWS: Record<AvatarAccent, string> = {
  amber: 'shadow-[0_0_26px_rgba(251,191,36,0.52)]',
  violet: 'shadow-[0_0_24px_rgba(124,58,237,0.5)]',
  cyan: 'shadow-[0_0_24px_rgba(6,182,212,0.5)]',
  indigo: 'shadow-[0_0_24px_rgba(99,102,241,0.5)]',
  emerald: 'shadow-[0_0_24px_rgba(16,185,129,0.45)]',
  rose: 'shadow-[0_0_24px_rgba(244,63,94,0.45)]',
};

const INNER_TINTS: Record<AvatarAccent, string> = {
  amber: 'from-amber-500/20 via-transparent to-violet-500/15 text-amber-700 dark:text-amber-200',
  violet: 'from-violet-500/20 via-transparent to-cyan-500/15 text-violet-700 dark:text-violet-200',
  cyan: 'from-cyan-500/20 via-transparent to-indigo-500/15 text-cyan-800 dark:text-cyan-200',
  indigo: 'from-indigo-500/20 via-transparent to-sky-500/15 text-indigo-700 dark:text-indigo-200',
  emerald: 'from-emerald-500/20 via-transparent to-cyan-500/15 text-emerald-800 dark:text-emerald-200',
  rose: 'from-rose-500/20 via-transparent to-violet-500/15 text-rose-700 dark:text-rose-200',
};

const DARK_INNER_TINTS: Record<AvatarAccent, string> = {
  amber: 'from-amber-400/25 via-[#131118] to-violet-500/20 text-amber-200',
  violet: 'from-violet-500/25 via-[#11101C] to-cyan-500/20 text-violet-200',
  cyan: 'from-cyan-400/25 via-[#0D131D] to-indigo-500/20 text-cyan-200',
  indigo: 'from-indigo-500/25 via-[#101220] to-sky-500/20 text-indigo-200',
  emerald: 'from-emerald-400/25 via-[#0D1816] to-cyan-500/20 text-emerald-200',
  rose: 'from-rose-500/25 via-[#1A1016] to-violet-500/20 text-rose-200',
};

const SIZE_CLASSES: Record<
  NonNullable<AvatarMonogramFrameProps['size']>,
  { outer: string; text: string; crown: string }
> = {
  sm: { outer: 'h-10 w-10', text: 'text-xs', crown: 'h-3.5 w-3.5' },
  md: { outer: 'h-12 w-12', text: 'text-sm', crown: 'h-4 w-4' },
  lg: { outer: 'h-14 w-14', text: 'text-base', crown: 'h-4 w-4' },
  xl: { outer: 'h-16 w-16', text: 'text-lg', crown: 'h-5 w-5' },
};

export function AvatarMonogramFrame({
  initials,
  accent,
  size = 'md',
  isPresident = false,
  isActive = false,
  shape = 'circle',
  darkSurface = false,
}: AvatarMonogramFrameProps) {
  const radiusOuter = shape === 'circle' ? 'rounded-full' : 'rounded-2xl';
  const radiusInner = shape === 'circle' ? 'rounded-full' : 'rounded-[14px]';
  const dim = SIZE_CLASSES[size];

  return (
    <span
      className={`relative inline-flex shrink-0 ${dim.outer} ${radiusOuter} bg-gradient-to-br p-[2px] transition-all duration-200 ${
        RING_GRADIENTS[accent]
      } ${isActive ? ACTIVE_GLOWS[accent] : 'shadow-sm'}`}
    >
      <span
        className={`relative flex h-full w-full items-center justify-center overflow-hidden ${radiusInner} bg-gradient-to-br font-display font-extrabold tracking-tight ${
          dim.text
        } ${
          darkSurface
            ? `bg-[#0C0C14] ${DARK_INNER_TINTS[accent]}`
            : `bg-white dark:bg-[#0D0D15] ${INNER_TINTS[accent]}`
        }`}
      >
        {/* Subtle top-edge specular sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/15 to-transparent"
        />
        <span className="relative z-10">{initials}</span>
      </span>

      {/* Subtle President Crest Indicator */}
      {isPresident && (
        <span
          aria-hidden="true"
          className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-slate-950/60 bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 shadow-md"
        >
          <Crown className="h-2.5 w-2.5" strokeWidth={1.75} />
        </span>
      )}
    </span>
  );
}
