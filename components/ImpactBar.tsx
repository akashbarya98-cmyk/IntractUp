'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { IMPACT_METRICS, ImpactMetric } from '@/lib/interactup-data';
import { RevealSection } from '@/components/ui/RevealSection';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';

interface MonolithPalette {
  code: string;
  accentHex: string;
  baseGlowLight: string;
  baseGlowDark: string;
  counterAccentClass: string;
  edgeLineClass: string;
  shimmerDelay: string;
}

const MONOLITH_PALETTES: MonolithPalette[] = [
  {
    code: 'M-01',
    accentHex: '#7C3AED',
    baseGlowLight:
      'radial-gradient(ellipse at center, rgba(109, 40, 217, 0.28) 0%, rgba(8, 145, 178, 0.14) 48%, transparent 74%)',
    baseGlowDark:
      'radial-gradient(ellipse at center, rgba(139, 92, 246, 0.48) 0%, rgba(6, 182, 212, 0.2) 52%, transparent 74%)',
    counterAccentClass:
      'from-slate-950 via-[#5B21B6] to-[#0891B2] dark:from-white dark:via-[#DDD6FE] dark:to-[#67E8F9]',
    edgeLineClass:
      'from-transparent via-[#7C3AED]/70 to-transparent dark:via-[#A78BFA]/80',
    shimmerDelay: '0s',
  },
  {
    code: 'M-02',
    accentHex: '#06B6D4',
    baseGlowLight:
      'radial-gradient(ellipse at center, rgba(8, 145, 178, 0.28) 0%, rgba(109, 40, 217, 0.12) 50%, transparent 74%)',
    baseGlowDark:
      'radial-gradient(ellipse at center, rgba(34, 211, 238, 0.45) 0%, rgba(124, 58, 237, 0.18) 52%, transparent 74%)',
    counterAccentClass:
      'from-slate-950 via-[#0E7490] to-[#6D28D9] dark:from-white dark:via-[#A5F3FC] dark:to-[#C4B5FD]',
    edgeLineClass:
      'from-transparent via-[#0891B2]/70 to-transparent dark:via-[#22D3EE]/80',
    shimmerDelay: '1.6s',
  },
  {
    code: 'M-03',
    accentHex: '#6366F1',
    baseGlowLight:
      'radial-gradient(ellipse at center, rgba(79, 70, 229, 0.26) 0%, rgba(6, 182, 212, 0.12) 50%, transparent 74%)',
    baseGlowDark:
      'radial-gradient(ellipse at center, rgba(129, 140, 248, 0.46) 0%, rgba(56, 189, 248, 0.18) 52%, transparent 74%)',
    counterAccentClass:
      'from-slate-950 via-[#4338CA] to-[#0891B2] dark:from-white dark:via-[#C7D2FE] dark:to-[#67E8F9]',
    edgeLineClass:
      'from-transparent via-indigo-500/70 to-transparent dark:via-indigo-400/80',
    shimmerDelay: '3.2s',
  },
  {
    code: 'M-04',
    accentHex: '#10B981',
    baseGlowLight:
      'radial-gradient(ellipse at center, rgba(5, 150, 105, 0.26) 0%, rgba(8, 145, 178, 0.12) 50%, transparent 74%)',
    baseGlowDark:
      'radial-gradient(ellipse at center, rgba(52, 211, 153, 0.42) 0%, rgba(34, 211, 238, 0.2) 52%, transparent 74%)',
    counterAccentClass:
      'from-slate-950 via-[#047857] to-[#0891B2] dark:from-white dark:via-[#A7F3D0] dark:to-[#67E8F9]',
    edgeLineClass:
      'from-transparent via-emerald-500/70 to-transparent dark:via-emerald-400/80',
    shimmerDelay: '4.8s',
  },
];

function AnimatedCounter({
  target,
  suffix,
  start,
}: {
  target: number;
  suffix: string;
  start: boolean;
}) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    if (!start) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return;
    }

    let rafId = 0;
    const duration = 1100;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [start, target]);

  return (
    <span className="font-mono-tabular">
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

function MonolithPedestalCard({
  metric,
  inView,
  index,
}: {
  metric: ImpactMetric;
  inView: boolean;
  index: number;
}) {
  const prefersReducedMotion = useSafeReducedMotion();
  const palette = MONOLITH_PALETTES[index % MONOLITH_PALETTES.length];
  const [isHovered, setIsHovered] = useState(false);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 240, damping: 24, mass: 0.5 });
  const smoothY = useSpring(pointerY, { stiffness: 240, damping: 24, mass: 0.5 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const glareX = useTransform(smoothX, [-0.5, 0.5], [15, 85]);
  const glareY = useTransform(smoothY, [-0.5, 0.5], [15, 85]);
  const cursorSheen = useMotionTemplate`radial-gradient(240px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.32), rgba(103,232,249,0.12) 45%, transparent 78%)`;

  const canHoverPointer = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !canHoverPointer()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    pointerX.set((e.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseEnter = () => {
    if (!canHoverPointer()) return;
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      transition={{
        duration: 0.48,
        delay: 0.08 + index * 0.08,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="group relative flex h-full flex-col pb-5 [perspective:1100px]"
    >
      {/* Floating Translucent 3D Glass Monolith Slab */}
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleMouseLeave}
        style={
          prefersReducedMotion
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }
        }
        className="preserve-3d surface-glass-bevel relative flex h-full flex-col justify-between rounded-2xl border border-slate-200/85 bg-white/80 p-4 backdrop-blur-xl transition-all duration-300 group-hover:-translate-y-1.5 group-hover:border-[#6D28D9]/45 dark:border-white/[0.11] dark:bg-[#10101A]/75 dark:group-hover:border-[#22D3EE]/45 sm:p-6"
      >
        {/* Clipped Holographic Glass Interior Layers (keeps preserve-3d children floating freely) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          {/* Diagonal Holographic Scanline Micro-Grid */}
          <div className="monolith-scanlines absolute inset-0 opacity-90" />

          {/* Sweeping Diagonal Holographic Shimmer Band */}
          <div
            style={{ animationDelay: palette.shimmerDelay }}
            className="monolith-shimmer-band absolute -inset-y-10 left-0 w-1/2 opacity-70 transition-opacity duration-300 group-hover:opacity-100"
          />

          {/* Interactive Specular Cursor Glare */}
          <motion.div
            style={{ background: cursorSheen }}
            animate={{ opacity: isHovered ? 0.9 : 0 }}
            transition={{ duration: 0.25 }}
            className="absolute inset-0 mix-blend-screen"
          />

          {/* Top Edge Specular Rim Beam */}
          <div
            className={`absolute inset-x-4 top-0 h-[1.5px] bg-gradient-to-r ${palette.edgeLineClass}`}
          />

          {/* Bottom Glass Refraction Edge */}
          <div
            className={`absolute inset-x-3 bottom-0 h-px bg-gradient-to-r opacity-75 transition-opacity duration-300 group-hover:opacity-100 ${palette.edgeLineClass}`}
          />
        </div>

        {/* Precision L-Shaped Spatial Corner Brackets */}
        <SpatialCornerBrackets tone="violet" insetClass="inset-1.5" />

        {/* Top Telemetry Micro-Index */}
        <div className="preserve-3d relative z-20 flex items-center justify-between gap-2">
          <span className="font-mono-tabular text-[10px] font-semibold tracking-[0.16em] text-slate-500 dark:text-slate-400">
            {palette.code}
          </span>
          <span
            aria-hidden="true"
            style={{
              backgroundColor: palette.accentHex,
              boxShadow: `0 0 10px ${palette.accentHex}`,
            }}
            className="h-1.5 w-1.5 rounded-full opacity-80 transition-transform duration-300 group-hover:scale-125"
          />
        </div>

        {/* Layered Z-Depth Animated Monospace Counter (floats above glass slab on hover) */}
        <div className="monolith-counter-float relative z-20 mt-4">
          <div
            className={`font-display bg-gradient-to-br bg-clip-text text-2xl font-extrabold tracking-tight text-transparent sm:text-3xl lg:text-[2.35rem] ${palette.counterAccentClass}`}
          >
            <AnimatedCounter
              target={metric.value}
              suffix={metric.suffix}
              start={inView}
            />
          </div>
        </div>

        {/* Mid-Depth Architectural Metadata */}
        <div className="monolith-meta-float relative z-20 mt-3 sm:mt-3.5">
          <p className="text-xs font-semibold text-slate-900 dark:text-white sm:text-sm">
            {metric.label}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-xs">
            {metric.detail}
          </p>
        </div>
      </motion.div>

      {/* Glowing Base Light Reflection / Floor Pedestal Halo Underneath Monolith */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 bottom-0.5 flex flex-col items-center"
      >
        {/* Crisp Illuminated Pedestal Base Line */}
        <div
          className={`h-[2px] w-3/4 rounded-full bg-gradient-to-r opacity-55 blur-[0.5px] transition-all duration-300 group-hover:w-11/12 group-hover:opacity-100 ${palette.edgeLineClass}`}
        />
        {/* Soft Reflected Floor Pool (Light & Dark calibrated) */}
        <div
          style={{ background: palette.baseGlowLight }}
          className="h-5 w-11/12 rounded-full opacity-75 blur-md transition-all duration-300 group-hover:scale-x-105 group-hover:opacity-100 dark:hidden"
        />
        <div
          style={{ background: palette.baseGlowDark }}
          className="hidden h-5 w-11/12 rounded-full opacity-80 blur-md transition-all duration-300 group-hover:scale-x-105 group-hover:opacity-100 dark:block"
        />
      </div>
    </motion.div>
  );
}

export function ImpactBar() {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true, amount: 0.2 });

  return (
    <section
      aria-label="InteractUp community impact metrics"
      className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24"
    >
      <RevealSection delay={0.1}>
        <div
          ref={containerRef}
          className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4"
        >
          {IMPACT_METRICS.map((metric, idx) => (
            <MonolithPedestalCard
              key={metric.id}
              metric={metric}
              inView={inView}
              index={idx}
            />
          ))}
        </div>
      </RevealSection>
    </section>
  );
}
