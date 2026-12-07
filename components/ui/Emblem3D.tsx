'use client';

import React from 'react';
import {
  Award,
  Crown,
  HeartHandshake,
  Mic,
  Network,
  ShieldCheck,
  Sparkles,
  Trophy,
} from 'lucide-react';

interface IsometricPillarBadgeProps {
  variant: 'network' | 'voice' | 'wellness';
}

/**
 * Stylized 3D isometric glass cube / layered floating 3D emblem for Our Growth Promise cards.
 * Built purely with CSS 3D geometry, specular bevels, and Lucide icons (zero external URLs).
 */
export function IsometricPillarBadge({ variant }: IsometricPillarBadgeProps) {
  const styles =
    variant === 'voice'
      ? {
          backPlate:
            'from-[#0891B2]/35 via-[#06B6D4]/25 to-[#7C3AED]/35 border-[#06B6D4]/45',
          frontCube:
            'from-[#0891B2] via-[#06B6D4] to-[#6366F1] border-[#A5F3FC]/65 shadow-[inset_0_1px_2px_rgba(255,255,255,0.65),0_12px_24px_-8px_rgba(6,182,212,0.55)]',
          orbAccent: 'bg-[#67E8F9] shadow-[0_0_10px_#06B6D4]',
          icon: Mic,
        }
      : variant === 'wellness'
        ? {
            backPlate:
              'from-[#7C3AED]/35 via-[#EC4899]/25 to-[#6366F1]/35 border-[#C4B5FD]/45',
            frontCube:
              'from-[#7C3AED] via-[#A855F7] to-[#EC4899] border-[#F5D0FE]/65 shadow-[inset_0_1px_2px_rgba(255,255,255,0.65),0_12px_24px_-8px_rgba(168,85,247,0.52)]',
            orbAccent: 'bg-[#F9A8D4] shadow-[0_0_10px_#EC4899]',
            icon: HeartHandshake,
          }
        : {
            backPlate:
              'from-[#6D28D9]/35 via-[#6366F1]/25 to-[#06B6D4]/35 border-[#A78BFA]/45',
            frontCube:
              'from-[#6D28D9] via-[#7C3AED] to-[#0891B2] border-[#DDD6FE]/65 shadow-[inset_0_1px_2px_rgba(255,255,255,0.65),0_12px_24px_-8px_rgba(124,58,237,0.55)]',
            orbAccent: 'bg-[#C4B5FD] shadow-[0_0_10px_#7C3AED]',
            icon: Network,
          };

  const Icon = styles.icon;

  return (
    <div
      aria-hidden="true"
      className="preserve-3d relative flex h-14 w-14 shrink-0 items-center justify-center"
    >
      {/* Grounded contact shadow beneath the floating 3D cube */}
      <span className="absolute -bottom-1.5 h-2.5 w-10 rounded-full bg-slate-950/20 blur-[5px] dark:bg-black/65" />

      {/* Back Isometric Glass Base Plane (rotated 45deg diamond bevel) */}
      <span
        className={`absolute h-11 w-11 rotate-12 rounded-2xl border bg-gradient-to-br backdrop-blur-sm transition-transform duration-300 group-hover:rotate-[22deg] group-hover:scale-105 ${styles.backPlate}`}
      />

      {/* Front Elevated 3D Specular Glass Cube */}
      <span
        className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-2xl border bg-gradient-to-br text-white transition-transform duration-300 group-hover:-translate-y-0.5 ${styles.frontCube}`}
      >
        {/* Top-left internal glass glare */}
        <span className="pointer-events-none absolute inset-x-1.5 top-1 h-2 rounded-full bg-gradient-to-b from-white/55 to-transparent" />
        <Icon className="relative z-10 h-5 w-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.35)]" />
      </span>

      {/* Orbiting Floating Micro-Node Accent */}
      <span
        className={`absolute -right-0.5 -top-0.5 z-20 h-2.5 w-2.5 rounded-full border border-white/80 ${styles.orbAccent}`}
      />
    </div>
  );
}

export type MetallicRankTier = 'bronze' | 'silver' | 'gold' | 'newcomer';

interface MetallicRankMedal3DProps {
  tier: MetallicRankTier;
  label: string;
  code: string;
  unlocked: boolean;
  isCurrent: boolean;
  pausedOnLoss?: boolean;
  size?: 'sm' | 'lg';
}

const MEDAL_MATERIALS: Record<
  MetallicRankTier,
  {
    rim: string;
    face: string;
    innerRing: string;
    text: string;
    glow: string;
    backFace: string;
  }
> = {
  bronze: {
    rim: 'from-[#FDBA74] via-[#B45309] to-[#78350F]',
    face: 'from-[#FED7AA] via-[#D97706] to-[#92400E]',
    innerRing: 'border-[#FEF3C7]/55',
    text: 'text-[#451A03]',
    glow: 'shadow-[inset_0_2px_2px_rgba(255,255,255,0.65),inset_0_-2px_4px_rgba(69,26,3,0.55),0_10px_24px_-6px_rgba(217,119,6,0.58)]',
    backFace: 'from-[#92400E] via-[#B45309] to-[#451A03] text-[#FEF3C7]',
  },
  silver: {
    rim: 'from-[#FFFFFF] via-[#94A3B8] to-[#475569]',
    face: 'from-[#F8FAFC] via-[#CBD5E1] to-[#64748B]',
    innerRing: 'border-white/75',
    text: 'text-slate-900',
    glow: 'shadow-[inset_0_2px_2px_rgba(255,255,255,0.88),inset_0_-2px_4px_rgba(15,23,42,0.45),0_10px_24px_-6px_rgba(148,163,184,0.55)]',
    backFace: 'from-[#475569] via-[#64748B] to-[#1E293B] text-white',
  },
  gold: {
    rim: 'from-[#FEF08A] via-[#EAB308] to-[#A16207]',
    face: 'from-[#FEF9C3] via-[#FACC15] to-[#CA8A04]',
    innerRing: 'border-[#FEFCE8]/80',
    text: 'text-[#422006]',
    glow: 'shadow-[inset_0_2px_3px_rgba(255,255,255,0.85),inset_0_-2px_4px_rgba(113,63,18,0.55),0_12px_28px_-6px_rgba(250,204,21,0.65)]',
    backFace: 'from-[#CA8A04] via-[#A16207] to-[#422006] text-[#FEF9C3]',
  },
  newcomer: {
    rim: 'from-[#C4B5FD] via-[#7C3AED] to-[#0891B2]',
    face: 'from-[#A78BFA] via-[#7C3AED] to-[#06B6D4]',
    innerRing: 'border-white/55',
    text: 'text-white',
    glow: 'shadow-[inset_0_2px_2px_rgba(255,255,255,0.6),inset_0_-2px_4px_rgba(15,23,42,0.45),0_10px_22px_-6px_rgba(124,58,237,0.55)]',
    backFace: 'from-[#5B21B6] via-[#4C1D95] to-[#164E63] text-white',
  },
};

/**
 * 3D Metallic Rank Coin/Medal with layered bevels, metallic sheen gradients,
 * and a smooth 3D hover flip (rotateY(180deg)) revealing the verified reverse engraving.
 */
export function MetallicRankMedal3D({
  tier,
  label,
  code,
  unlocked,
  isCurrent,
  pausedOnLoss = false,
  size = 'sm',
}: MetallicRankMedal3DProps) {
  const mat = MEDAL_MATERIALS[tier];
  const isLarge = size === 'lg';
  const dimClass = isLarge ? 'h-14 w-14' : 'h-11 w-11';
  const iconClass = isLarge ? 'h-6 w-6' : 'h-4 w-4';

  const FrontIcon =
    isCurrent && pausedOnLoss
      ? ShieldCheck
      : tier === 'gold'
        ? Crown
        : tier === 'silver'
          ? Trophy
          : tier === 'bronze'
            ? Award
            : Sparkles;

  return (
    <div
      className={`coin-flip-trigger relative ${dimClass} [perspective:700px]`}
      title={`${label} (${code}) · Hover to inspect 3D medal`}
    >
      <div
        className={`coin-flip-body preserve-3d relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          !unlocked ? 'opacity-45 grayscale' : ''
        }`}
      >
        {/* Front Embossed Metallic Coin Face */}
        <div
          className={`backface-hidden absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br p-[2.5px] ${mat.rim} ${mat.glow}`}
        >
          <div
            className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br ${mat.face} ${mat.text}`}
          >
            {/* Diagonal metallic sheen reflection */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 -top-2 h-full w-1/2 -rotate-12 bg-gradient-to-r from-transparent via-white/55 to-transparent"
            />
            {/* Engraved recessed coin inner bevel ring */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-[3px] rounded-full border ${mat.innerRing}`}
            />
            <FrontIcon className={`relative z-10 ${iconClass}`} strokeWidth={2} />
          </div>
        </div>

        {/* Reverse Engraved Verified Coin Face (visible on 180deg Y flip) */}
        <div
          className={`backface-hidden coin-back-face absolute inset-0 flex items-center justify-center rounded-full bg-gradient-to-br p-[2.5px] ${mat.rim} ${mat.glow}`}
        >
          <div
            className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-full bg-gradient-to-br text-center ${mat.backFace}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-[3px] rounded-full border border-white/30"
            />
            <span className="font-mono-tabular text-[8px] font-extrabold uppercase tracking-wider opacity-90">
              {code}
            </span>
            <span className="font-mono-tabular text-[6.5px] font-bold uppercase tracking-widest opacity-75">
              IU·26
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
