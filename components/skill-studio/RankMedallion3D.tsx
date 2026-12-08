'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Move, ShieldCheck, Sparkles } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { useSecondaryWebGLSlot } from '@/hooks/use-secondary-webgl-slot';
import { isWebGLAvailable } from '@/lib/webgl-support';
import {
  mountRankMedallion3D,
  type MedallionTierKind,
  type RankMedallionController,
} from '@/lib/rank-medallion-3d';
import { MetallicRankMedal3D } from '@/components/ui/Emblem3D';

export interface RankMedallion3DProps {
  tier: MedallionTierKind;
  tierName: string;
  tierCode: string;
  tierTitle: string;
  rankIndex: number;
  pausedOnLoss: boolean;
  promotionSignal: number;
  shieldSignal: number;
}

const subscribeNoop = () => () => {};
const getServerWebGLSnapshot = () => false;

const TIER_FINISH_META: Record<
  MedallionTierKind,
  { finish: string; badgeClass: string }
> = {
  newcomer: {
    finish: 'Satin Anodized Gunmetal',
    badgeClass:
      'border-slate-500/35 bg-slate-500/12 text-slate-700 dark:border-slate-400/30 dark:text-slate-300',
  },
  bronze: {
    finish: 'Brushed Antique Copper-Bronze',
    badgeClass:
      'border-amber-700/40 bg-amber-700/12 text-amber-800 dark:border-amber-500/40 dark:bg-amber-600/15 dark:text-amber-300',
  },
  silver: {
    finish: 'Mirror-Polished Titanium Chrome',
    badgeClass:
      'border-cyan-500/40 bg-cyan-500/12 text-cyan-800 dark:border-cyan-400/35 dark:bg-cyan-400/15 dark:text-cyan-200',
  },
  gold: {
    finish: '24K Brushed Gold · Holographic Rim',
    badgeClass:
      'border-amber-400/55 bg-amber-400/18 text-amber-900 dark:border-amber-300/45 dark:bg-amber-400/15 dark:text-amber-200',
  },
};

class MedallionErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function MedallionTouchFallback({
  tier,
  tierName,
  tierCode,
  pausedOnLoss,
}: Pick<
  RankMedallion3DProps,
  'tier' | 'tierName' | 'tierCode' | 'pausedOnLoss'
>) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6">
      <div className="scale-150">
        <MetallicRankMedal3D
          tier={tier}
          label={tierName}
          code={tierCode}
          unlocked
          isCurrent
          pausedOnLoss={pausedOnLoss}
          size="lg"
        />
      </div>
      <p className="mt-4 font-mono-tabular text-[11px] font-semibold text-slate-500 dark:text-slate-400">
        {tierName} · Minted Rank Seal
      </p>
    </div>
  );
}

function RankMedallionCanvas({
  tier,
  tierName,
  tierCode,
  rankIndex,
  pausedOnLoss,
  promotionSignal,
  shieldSignal,
}: Omit<RankMedallion3DProps, 'tierTitle'>) {
  const { theme } = useTheme();
  const { xrayMode } = useSpatialExperience();
  const prefersReducedMotion = useSafeReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<RankMedallionController | null>(null);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const prevPromotionRef = useRef(promotionSignal);
  const prevShieldRef = useRef(shieldSignal);
  const [isDragging, setIsDragging] = useState(false);

  const webglSupported = useSyncExternalStore(
    subscribeNoop,
    isWebGLAvailable,
    getServerWebGLSnapshot
  );
  const [runtimeFailed, setRuntimeFailed] = useState(false);

  useEffect(() => {
    if (!webglSupported || runtimeFailed) return;
    const container = containerRef.current;
    if (!container) return;

    let controller: RankMedallionController | null = null;
    try {
      controller = mountRankMedallion3D(
        container,
        tier,
        theme,
        pausedOnLoss,
        prefersReducedMotion,
        () => setRuntimeFailed(true)
      );
      controllerRef.current = controller;
      if (xrayMode) {
        controller.setXrayMode(true);
      }
    } catch {
      queueMicrotask(() => setRuntimeFailed(true));
      return;
    }

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver((entries) => {
            const entry = entries[0];
            if (!entry || !controller) return;
            const { width, height } = entry.contentRect;
            if (width > 0 && height > 0) {
              controller.resize(width, height);
            }
          })
        : null;
    resizeObserver?.observe(container);

    const intersectionObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry || !controller) return;
              controller.setVisible(entry.isIntersecting);
            },
            { threshold: 0.05 }
          )
        : null;
    intersectionObserver?.observe(container);

    return () => {
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      controller?.dispose();
      controllerRef.current = null;
    };
    // Mount once on WebGL availability; reactive props sync below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglSupported, runtimeFailed]);

  useEffect(() => {
    controllerRef.current?.setTier(tier, rankIndex);
  }, [tier, rankIndex]);

  useEffect(() => {
    controllerRef.current?.setTheme(theme);
  }, [theme]);

  useEffect(() => {
    controllerRef.current?.setXrayMode(xrayMode);
  }, [xrayMode]);

  useEffect(() => {
    controllerRef.current?.setPausedOnLoss(pausedOnLoss);
  }, [pausedOnLoss]);

  useEffect(() => {
    controllerRef.current?.setReducedMotion(prefersReducedMotion);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (promotionSignal !== prevPromotionRef.current) {
      prevPromotionRef.current = promotionSignal;
      controllerRef.current?.triggerPromotionBurst(tier === 'gold');
    }
  }, [promotionSignal, tier]);

  useEffect(() => {
    if (shieldSignal !== prevShieldRef.current) {
      prevShieldRef.current = shieldSignal;
      controllerRef.current?.triggerShieldRipple();
    }
  }, [shieldSignal]);

  if (!webglSupported || runtimeFailed) {
    return (
      <MedallionTouchFallback
        tier={tier}
        tierName={tierName}
        tierCode={tierCode}
        pausedOnLoss={pausedOnLoss}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        draggingRef.current = true;
        setIsDragging(true);
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        const dx = e.clientX - lastPointerRef.current.x;
        const dy = e.clientY - lastPointerRef.current.y;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        controllerRef.current?.applyDrag(dx, dy);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        setIsDragging(false);
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      }}
      onPointerCancel={() => {
        draggingRef.current = false;
        setIsDragging(false);
      }}
      className={`relative h-full w-full select-none touch-pan-y ${
        isDragging ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      aria-label={`Interactive 3D machined ${tierName} rank medallion. Drag to inspect from any angle.`}
    />
  );
}

export default function RankMedallion3D(props: RankMedallion3DProps) {
  const meta = TIER_FINISH_META[props.tier];
  const stageRef = useRef<HTMLDivElement | null>(null);
  const slotActive = useSecondaryWebGLSlot('rank-medallion', stageRef);

  return (
    <div className="surface-inner flex flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-[#F4F6FB] dark:border-white/[0.08] dark:bg-[#0B0B13]">
      {/* Top Metal Finish Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 px-4 py-3 dark:border-white/[0.07]">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-wider ${meta.badgeClass}`}
          >
            {props.tier === 'gold' && <Sparkles className="h-3 w-3" />}
            <span>{props.tierName}</span>
          </span>
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            {props.tierTitle}
          </span>
        </div>

        <span className="inline-flex items-center gap-1 font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Move className="h-3 w-3 text-[#6D28D9] dark:text-[#22D3EE]" />
          <span>Drag 360°</span>
        </span>
      </div>

      {/* 3D WebGL Machined Medallion Stage (zero backdrop-filter over canvas) */}
      <div ref={stageRef} className="relative h-60 w-full sm:h-64">
        <MedallionErrorBoundary
          fallback={
            <MedallionTouchFallback
              tier={props.tier}
              tierName={props.tierName}
              tierCode={props.tierCode}
              pausedOnLoss={props.pausedOnLoss}
            />
          }
        >
          {slotActive ? (
            <RankMedallionCanvas
              tier={props.tier}
              tierName={props.tierName}
              tierCode={props.tierCode}
              rankIndex={props.rankIndex}
              pausedOnLoss={props.pausedOnLoss}
              promotionSignal={props.promotionSignal}
              shieldSignal={props.shieldSignal}
            />
          ) : (
            <MedallionTouchFallback
              tier={props.tier}
              tierName={props.tierName}
              tierCode={props.tierCode}
              pausedOnLoss={props.pausedOnLoss}
            />
          )}
        </MedallionErrorBoundary>
      </div>

      {/* Bottom Finish & Pause-on-Loss Shield Telemetry Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/8 bg-white/90 px-4 py-2.5 text-[11px] dark:border-white/[0.07] dark:bg-[#0E0E17]">
        <span className="font-mono-tabular font-semibold text-slate-600 dark:text-slate-300">
          PBR Finish: {meta.finish}
        </span>
        {props.pausedOnLoss ? (
          <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-amber-700 dark:text-amber-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Amber Shield Active</span>
          </span>
        ) : (
          <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
            Minted Seal · {props.tierCode}
          </span>
        )}
      </div>
    </div>
  );
}
