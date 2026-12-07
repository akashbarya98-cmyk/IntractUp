'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calculator,
  Calendar,
  Check,
  ChevronDown,
  Compass,
  FileText,
  Globe,
  Landmark,
  Music,
  ShieldCheck,
  Sparkles,
  Store,
  Trees,
  Trophy,
  Users,
} from 'lucide-react';
import {
  ALL_INCLUSIVE_COVERAGE,
  DELHI_LANDMARKS,
  formatINR,
  INSTITUTIONAL_LEARNING_OUTCOMES,
  LandmarkCategory,
  LandmarkMotif,
  MODULAR_SCHEDULE_DAYS,
  RATE_PER_STUDENT_PER_DAY,
  ScheduleDayId,
} from '@/lib/immersion-data';
import { RevealSection } from '@/components/ui/RevealSection';
import { SpotlightCard } from '@/components/ui/SpotlightCard';
import { SectionDivider } from '@/components/ui/SectionDivider';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';

interface ImmersionExperienceAndBudgetProps {
  cohortSize: number;
  durationDays: number;
  onChangeCohortSize: (size: number) => void;
  onChangeDurationDays: (days: number) => void;
  onOpenProposal: () => void;
}

const QUICK_DURATION_OPTIONS = [2, 4, 7];

function RollingINR({
  value,
  reducedMotion,
}: {
  value: number;
  reducedMotion: boolean;
}) {
  const [displayed, setDisplayed] = useState(value);
  const currentRef = useRef(value);

  useEffect(() => {
    if (reducedMotion) {
      currentRef.current = value;
      return;
    }

    const from = currentRef.current;
    const to = value;
    if (from === to) return;

    const duration = 300;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      const nextVal = Math.round(from + (to - from) * eased);
      currentRef.current = nextVal;
      setDisplayed(nextVal);
      if (t < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentRef.current = to;
        setDisplayed(to);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [value, reducedMotion]);

  return <>{formatINR(reducedMotion ? value : displayed)}</>;
}

interface ExecutiveRangeSliderProps {
  id: string;
  min: number;
  max: number;
  step: number;
  value: number;
  badgeText: string;
  onChange: (val: number) => void;
  ariaLabel: string;
}

function ExecutiveRangeSlider({
  id,
  min,
  max,
  step,
  value,
  badgeText,
  onChange,
  ariaLabel,
}: ExecutiveRangeSliderProps) {
  const [isActive, setIsActive] = useState(false);
  const percent = ((value - min) / (max - min)) * 100;
  // Keep floating badge cleanly within horizontal bounds near 0% and 100%
  const clampedBadgePercent = Math.min(92, Math.max(8, percent));

  return (
    <div className="relative pb-1 pt-9">
      {/* Floating Monospace Value Badge Tracked Above Thumb */}
      <div
        aria-hidden="true"
        style={{ left: `${clampedBadgePercent}%` }}
        className={`pointer-events-none absolute top-0 -translate-x-1/2 transition-transform duration-150 ${
          isActive ? 'scale-105' : 'scale-100'
        }`}
      >
        <div className="relative whitespace-nowrap rounded-lg border border-amber-500/45 bg-slate-950 px-2.5 py-1 font-mono-tabular text-[11px] font-bold text-amber-300 shadow-[0_6px_18px_-6px_rgba(245,158,11,0.55)] dark:border-amber-400/45 dark:bg-[#191926] dark:text-amber-300">
          {badgeText}
          <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border-b border-r border-amber-500/45 bg-slate-950 dark:border-amber-400/45 dark:bg-[#191926]" />
        </div>
      </div>

      {/* Custom Track + Filled Gradient + Touch-Friendly Glowing Thumb */}
      <div className="relative flex h-11 items-center">
        {/* Base Track */}
        <div className="h-2 w-full rounded-full bg-slate-200 shadow-inner dark:bg-white/[0.09]" />

        {/* Ambient Glow Under Active Fill */}
        <div
          aria-hidden="true"
          style={{ width: `${percent}%` }}
          className="pointer-events-none absolute left-0 h-2.5 rounded-full bg-gradient-to-r from-indigo-500 via-amber-400 to-amber-500 opacity-45 blur-[5px]"
        />

        {/* Crisp Gradient Filled Track */}
        <div
          aria-hidden="true"
          style={{ width: `${percent}%` }}
          className="pointer-events-none absolute left-0 h-2 rounded-full bg-gradient-to-r from-indigo-500 via-amber-500 to-amber-400"
        />

        {/* Custom Glowing Thumb (24x24px on touch screens for effortless dragging) */}
        <div
          aria-hidden="true"
          style={{ left: `${percent}%` }}
          className={`pointer-events-none absolute top-1/2 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 transition-transform duration-150 dark:border-[#111118] ${
            isActive
              ? 'scale-125 shadow-[0_0_0_5px_rgba(245,158,11,0.28),0_0_18px_rgba(245,158,11,0.75)]'
              : 'scale-100 shadow-[0_0_0_3px_rgba(245,158,11,0.18),0_0_12px_rgba(245,158,11,0.55)]'
          }`}
        >
          <span className="h-2 w-2 rounded-full bg-slate-950/80" />
        </div>

        {/* Accessible Native Range Overlay */}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          aria-label={ariaLabel}
          onChange={(e) => onChange(Number(e.target.value))}
          onPointerDown={() => setIsActive(true)}
          onPointerUp={() => setIsActive(false)}
          onPointerCancel={() => setIsActive(false)}
          onFocus={() => setIsActive(true)}
          onBlur={() => setIsActive(false)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  );
}

function getLandmarkCategoryMeta(category: LandmarkCategory) {
  switch (category) {
    case 'UNESCO Heritage':
      return {
        icon: Landmark,
        badgeClass: 'border-amber-300/40 bg-amber-400/15 text-amber-200',
      };
    case 'Commercial Hub':
      return {
        icon: Building2,
        badgeClass: 'border-indigo-300/40 bg-indigo-400/15 text-indigo-200',
      };
    case 'Intellectual Hub':
      return {
        icon: BookOpen,
        badgeClass: 'border-sky-300/40 bg-sky-400/15 text-sky-200',
      };
    case 'Cultural Bazaar':
      return {
        icon: Store,
        badgeClass: 'border-orange-300/40 bg-orange-400/15 text-orange-200',
      };
    case 'Wellness & Reflection':
      return {
        icon: Trees,
        badgeClass: 'border-emerald-300/40 bg-emerald-400/15 text-emerald-200',
      };
    case 'Civic Monument':
      return {
        icon: Compass,
        badgeClass: 'border-amber-200/35 bg-white/10 text-amber-100',
      };
  }
}

function LandmarkArchitecturalMotif({ motif }: { motif: LandmarkMotif }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 96"
      fill="none"
      className="pointer-events-none absolute -right-2 bottom-0 h-24 w-52 opacity-25"
    >
      {motif === 'arch' && (
        <g stroke="#FDE68A" strokeWidth="1.2">
          <path d="M55 96 V22 H165 V96" />
          <path d="M85 96 V54 C85 38 135 38 135 54 V96" />
          <line x1="45" y1="22" x2="175" y2="22" />
          <line x1="65" y1="30" x2="155" y2="30" strokeOpacity="0.6" />
          <line x1="30" y1="92" x2="190" y2="92" strokeOpacity="0.4" />
        </g>
      )}
      {motif === 'minaret' && (
        <g stroke="#FCD34D" strokeWidth="1.2">
          <path d="M126 96 L133 14 H147 L154 96" />
          <line x1="128" y1="74" x2="152" y2="74" />
          <line x1="130" y1="52" x2="150" y2="52" />
          <line x1="132" y1="32" x2="148" y2="32" />
          <path d="M74 96 V58 C74 48 102 48 102 58 V96" strokeOpacity="0.55" />
          <line x1="140" y1="14" x2="140" y2="96" strokeOpacity="0.45" />
        </g>
      )}
      {motif === 'dome' && (
        <g stroke="#FDE68A" strokeWidth="1.2">
          <path d="M70 96 V58 H170 V96" />
          <path d="M90 58 C90 22 150 22 150 58" />
          <line x1="120" y1="14" x2="120" y2="24" />
          <path d="M104 96 V72 C104 64 136 64 136 72 V96" />
          <path d="M78 96 V76 C78 70 94 70 94 76 V96" strokeOpacity="0.55" />
          <path d="M146 96 V76 C146 70 162 70 162 76 V96" strokeOpacity="0.55" />
        </g>
      )}
      {motif === 'lotus' && (
        <g stroke="#7DD3FC" strokeWidth="1.2">
          <path d="M120 18 C104 42 98 68 120 92 C142 68 136 42 120 18 Z" />
          <path d="M94 34 C82 54 88 76 114 92 C104 70 104 50 94 34 Z" />
          <path d="M146 34 C158 54 152 76 126 92 C136 70 136 50 146 34 Z" />
          <path d="M72 56 C68 72 80 86 106 92" strokeOpacity="0.6" />
          <path d="M168 56 C172 72 160 86 134 92" strokeOpacity="0.6" />
        </g>
      )}
      {motif === 'colonnade' && (
        <g stroke="#C7D2FE" strokeWidth="1.2">
          <line x1="40" y1="30" x2="195" y2="30" />
          <line x1="40" y1="38" x2="195" y2="38" strokeOpacity="0.5" />
          {[56, 88, 120, 152].map((x) => (
            <path
              key={x}
              d={`M ${x} 96 V58 C ${x} 46 ${x + 24} 46 ${x + 24} 58 V96`}
            />
          ))}
        </g>
      )}
      {motif === 'citadel' && (
        <g stroke="#FDBA74" strokeWidth="1.2">
          <path d="M44 96 V46 H60 V36 H76 V46 H94 V36 H110 V46 H130 V36 H146 V46 H164 V36 H180 V96" />
          <path d="M96 96 V66 C96 54 128 54 128 66 V96" />
          <circle cx="112" cy="24" r="7" strokeOpacity="0.6" />
        </g>
      )}
    </svg>
  );
}

export function ImmersionExperienceAndBudget({
  cohortSize,
  durationDays,
  onChangeCohortSize,
  onChangeDurationDays,
  onOpenProposal,
}: ImmersionExperienceAndBudgetProps) {
  const budgetSectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useSafeReducedMotion();
  const { scrollYProgress: budgetScroll } = useScroll({
    target: budgetSectionRef,
    offset: ['start end', 'end start'],
  });
  const budgetGlowY = useTransform(
    budgetScroll,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-38, 38]
  );

  const [expandedLandmarkId, setExpandedLandmarkId] = useState<string>(
    DELHI_LANDMARKS[0].id
  );
  const [activeDayId, setActiveDayId] = useState<ScheduleDayId>('day-1');
  const [proposalHovered, setProposalHovered] = useState(false);

  const activeDay =
    MODULAR_SCHEDULE_DAYS.find((d) => d.id === activeDayId) ??
    MODULAR_SCHEDULE_DAYS[0];

  const perStudentRate = RATE_PER_STUDENT_PER_DAY * durationDays;
  const estimatedCohortTotal = perStudentRate * cohortSize;

  return (
    <div className="space-y-20 md:space-y-28">
      {/* ================================================================= */}
      {/* 04 — DELHI SIGHTSEEING, CULTURAL EXPOSURE & PATHWAYS              */}
      {/* ================================================================= */}
      <section aria-labelledby="sightseeing-heading">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400">
              <ScrambleText
                text="04 · Cultural Context, Civic Heritage & Celebrations"
                trigger="inView"
              />
            </p>
            <h2
              id="sightseeing-heading"
              className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl"
            >
              Delhi Sightseeing &amp; Cultural Exposure
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
            12 curated New Delhi heritage and policy landmarks—each paired with
            a guided reflection prompt, never passive bus tourism.
          </p>
        </div>

        {/* 12 Curated Gradient-Overlay Architectural Landmark Cards */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DELHI_LANDMARKS.map((landmark, idx) => {
            const isOpen = expandedLandmarkId === landmark.id;
            const categoryMeta = getLandmarkCategoryMeta(landmark.category);
            const CategoryIcon = categoryMeta.icon;

            return (
              <div
                key={landmark.id}
                className={`surface-elevated overflow-hidden rounded-2xl border transition-all duration-200 ${
                  isOpen
                    ? 'border-amber-500/55 bg-white shadow-[0_18px_40px_-20px_rgba(245,158,11,0.28)] dark:border-amber-400/45 dark:bg-[#141420]'
                    : 'border-slate-900/10 bg-white hover:-translate-y-0.5 hover:border-amber-500/35 dark:border-white/[0.08] dark:bg-[#111116] dark:hover:border-amber-400/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedLandmarkId(isOpen ? '' : landmark.id)
                  }
                  aria-expanded={isOpen}
                  className="group block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-500"
                >
                  {/* Curated Architectural Gradient Banner with Subtle SVG Motif */}
                  <div
                    style={{ backgroundImage: landmark.gradient }}
                    className="relative overflow-hidden px-4 pb-4 pt-3.5 text-white"
                  >
                    <LandmarkArchitecturalMotif motif={landmark.motif} />

                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${categoryMeta.badgeClass}`}
                      >
                        <CategoryIcon className="h-3 w-3" strokeWidth={1.75} />
                        <span>{landmark.category}</span>
                      </span>

                      <div className="flex items-center gap-2">
                        <span className="font-mono-tabular text-[11px] font-bold text-white/75">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-white/15 bg-black/30 text-white/80 backdrop-blur-sm transition-colors group-hover:border-amber-300/50 group-hover:text-amber-200">
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-amber-300' : ''
                            }`}
                            strokeWidth={1.75}
                          />
                        </span>
                      </div>
                    </div>

                    <div className="relative z-10 mt-5 pr-8">
                      <p className="font-display truncate text-base font-extrabold tracking-tight text-white sm:text-lg">
                        {landmark.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] font-medium text-slate-300">
                        {landmark.zone}
                      </p>
                    </div>
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-slate-900/8 px-4 pb-4 pt-3.5 dark:border-white/[0.08]">
                        <p className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                          {landmark.lens}
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {landmark.description}
                        </p>
                        <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-3 py-2 text-[11px] font-medium text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200">
                          Field Prompt: {landmark.immersivePrompt}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Evenings & Grand Finale + Post-Immersion Pathways Split */}
        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Evenings & Grand Finale */}
          <div className="surface-glass-bevel texture-anodized-metal rounded-2xl border border-amber-500/25 bg-white p-6 dark:border-amber-400/20 dark:bg-[#111118] sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
                <Music className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Community Bonding &amp; Celebration
                </p>
                <h3 className="font-display text-xl font-extrabold text-slate-950 dark:text-white">
                  Evenings &amp; Grand Finale
                </h3>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="surface-inner rounded-xl border border-slate-900/8 bg-white/85 p-4 dark:border-white/[0.08] dark:bg-[#0B0B12]">
                <p className="text-xs font-bold text-slate-950 dark:text-white">
                  Live Singer Night
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                  Curated acoustic live artist showcase celebrating cohort energy.
                </p>
              </div>
              <div className="surface-inner rounded-xl border border-slate-900/8 bg-white/85 p-4 dark:border-white/[0.08] dark:bg-[#0B0B12]">
                <p className="text-xs font-bold text-slate-950 dark:text-white">
                  Open Jamming Circle
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                  Unplugged student guitars, poetry, and shared cultural warmth.
                </p>
              </div>
              <div className="surface-inner rounded-xl border border-slate-900/8 bg-white/85 p-4 dark:border-white/[0.08] dark:bg-[#0B0B12]">
                <p className="text-xs font-bold text-slate-950 dark:text-white">
                  Grand Awards Gala
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                  Best Strategist, Orator &amp; Top Squad trophies + certificates.
                </p>
              </div>
            </div>
          </div>

          {/* Post-Immersion Pathways */}
          <div className="surface-glass-bevel texture-anodized-metal rounded-2xl border border-indigo-500/25 bg-white p-6 dark:border-indigo-400/25 dark:bg-[#111118] sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Globe className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  Beyond the New Delhi Cohort
                </p>
                <h3 className="font-display text-xl font-extrabold text-slate-950 dark:text-white">
                  Post-Immersion Pathways
                </h3>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="surface-inner rounded-xl border border-slate-900/8 bg-white/85 p-4 dark:border-white/[0.08] dark:bg-[#0B0B12]">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 dark:text-white">
                  <Landmark className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>International Youth Summit</span>
                </div>
                <p className="mt-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                  December Edition · Priority Delegate Pass
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                  High-performing immersion cohorts earn direct invitations to
                  represent their university at our annual global youth summit.
                </p>
              </div>

              <div className="surface-inner rounded-xl border border-slate-900/8 bg-white/85 p-4 dark:border-white/[0.08] dark:bg-[#0B0B12]">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 dark:text-white">
                  <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Winners&apos; Arena</span>
                </div>
                <p className="mt-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                  National Inter-University Finals
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                  Top credit-earners and pitch finalists advance to compete
                  against partner university champions nationwide.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ================================================================= */}
      {/* 05 — MODULAR SCHEDULE (INTERACTIVE DAY TABS)                      */}
      {/* ================================================================= */}
      <section aria-labelledby="schedule-heading">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400">
              <ScrambleText
                text="05 · Flexible Academic Calendar Fit"
                trigger="inView"
              />
            </p>
            <h2
              id="schedule-heading"
              className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl"
            >
              Modular Schedule Architecture
            </h2>
          </div>

          {/* Interactive Day Tabs */}
          <div className="-mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Select modular schedule day"
              className="inline-flex w-max flex-nowrap items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200/80 bg-slate-100/90 p-1 dark:border-white/[0.08] dark:bg-[#111116]"
            >
              {MODULAR_SCHEDULE_DAYS.map((day) => {
                const isSelected = day.id === activeDayId;
                return (
                  <button
                    key={day.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveDayId(day.id)}
                    className={`relative min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                      isSelected
                        ? 'text-slate-950'
                        : 'text-slate-600 hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="immersion-schedule-tab"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="btn-amber-specular absolute inset-0 rounded-full bg-amber-500"
                      />
                    )}
                    <span className="relative z-10">{day.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="surface-glass-bevel texture-anodized-metal mt-7 rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111116] sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeDay.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/8 pb-4 dark:border-white/[0.08]">
                <div className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                    {activeDay.label} — {activeDay.subtitle}
                  </h3>
                </div>
                <span className="font-mono-tabular text-xs text-slate-500 dark:text-[#A1A1AA]">
                  {activeDay.blocks.length} Structured Blocks
                </span>
              </div>

              <div className="mt-6 space-y-4">
                {activeDay.blocks.map((block) => (
                  <div
                    key={block.time}
                    className="surface-inner grid grid-cols-1 gap-3 rounded-xl border border-slate-900/8 bg-slate-50/75 p-4 dark:border-white/[0.06] dark:bg-[#0A0A10] sm:grid-cols-12 sm:items-center sm:p-5"
                  >
                    <div className="sm:col-span-3">
                      <span className="font-mono-tabular text-xs font-bold text-amber-700 dark:text-amber-400">
                        {block.time}
                      </span>
                      <p className="mt-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                        {block.tag}
                      </p>
                    </div>
                    <div className="sm:col-span-9">
                      <h4 className="font-display text-base font-bold text-slate-950 dark:text-white">
                        {block.title}
                      </h4>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-sm">
                        {block.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <SectionDivider />

      {/* ================================================================= */}
      {/* 06 — INTERACTIVE COHORT BUDGET ESTIMATOR                          */}
      {/* ================================================================= */}
      <section
        ref={budgetSectionRef}
        id="immersion-budget-estimator"
        aria-labelledby="budget-heading"
        className="relative scroll-mt-28"
      >
        {/* Restrained Ambient Radial Mesh Glow behind Immersion Estimator with Scroll Parallax */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 -bottom-10 -top-10 -z-10 overflow-hidden"
        >
          <motion.div
            style={{
              y: budgetGlowY,
              background:
                'radial-gradient(ellipse 56% 52% at 72% 48%, rgba(245, 158, 11, 0.11), transparent 72%), radial-gradient(ellipse 48% 46% at 24% 55%, rgba(79, 70, 229, 0.12), transparent 72%)',
            }}
            className="h-full w-full opacity-80 will-change-transform dark:opacity-100"
          />
        </div>

        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400">
              <ScrambleText
                text="06 · Transparent Institutional Planning"
                trigger="inView"
              />
            </p>
            <h2
              id="budget-heading"
              className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl"
            >
              Interactive Cohort Budget Estimator
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
            Configure your cohort size and immersion duration to compute an
            instant all-inclusive investment estimate for approval committees.
          </p>
        </div>

        {/* Main Calculator Shell — Executive Financial UI */}
        <RevealSection>
          <SpotlightCard
            spotlightColor="rgba(245, 158, 11, 0.14)"
            borderColor="rgba(245, 158, 11, 0.7)"
            radius={480}
            className="texture-anodized-metal group relative mt-8 rounded-2xl border border-amber-500/25 bg-white dark:border-amber-400/20 dark:bg-[#111118]"
          >
            <SpatialCornerBrackets tone="amber" insetClass="inset-2.5" />
            <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12">
              {/* Left Custom Glowing Sliders & Controls */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                      <Calculator className="h-4 w-4" />
                      <span>Executive Cohort Configuration</span>
                    </div>
                    <span className="font-mono-tabular text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      Base Rate: {formatINR(RATE_PER_STUDENT_PER_DAY)} / student / day
                    </span>
                  </div>

                  {/* Cohort Size Slider (20 to 200) */}
                  <div className="mt-7">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="cohort-size-slider"
                        className="text-sm font-bold text-slate-950 dark:text-white"
                      >
                        Cohort Size
                      </label>
                      <span className="font-mono-tabular text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                        {Math.max(1, Math.floor(cohortSize / 25))} Complimentary Faculty
                      </span>
                    </div>

                    <div className="mt-2">
                      <ExecutiveRangeSlider
                        id="cohort-size-slider"
                        min={20}
                        max={200}
                        step={5}
                        value={cohortSize}
                        badgeText={`${cohortSize} Students`}
                        onChange={onChangeCohortSize}
                        ariaLabel="Cohort Size in number of students"
                      />
                    </div>

                    <div className="mt-1.5 flex justify-between font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                      <span>20 min</span>
                      <span>60</span>
                      <span>120</span>
                      <span>200 students</span>
                    </div>
                  </div>

                  {/* Immersion Duration Slider (2 to 7 days) + Quick Select */}
                  <div className="mt-8 border-t border-slate-900/8 pt-7 dark:border-white/[0.08]">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <label
                        htmlFor="duration-days-slider"
                        className="text-sm font-bold text-slate-950 dark:text-white"
                      >
                        Immersion Duration
                      </label>

                      <div className="flex items-center gap-1.5">
                        {QUICK_DURATION_OPTIONS.map((days) => {
                          const active = durationDays === days;
                          return (
                            <button
                              key={days}
                              type="button"
                              onClick={() => onChangeDurationDays(days)}
                              className={`relative min-h-[34px] rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                                active
                                  ? 'border-transparent text-slate-950'
                                  : 'border-slate-900/12 bg-slate-50 text-slate-700 hover:border-amber-500/50 dark:border-white/12 dark:bg-[#171722] dark:text-slate-200'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="immersion-duration-pill"
                                  transition={{
                                    type: 'spring',
                                    stiffness: 380,
                                    damping: 30,
                                  }}
                                  className="btn-amber-specular absolute inset-0 rounded-full bg-amber-500"
                                />
                              )}
                              <span className="relative z-10">{days} Days</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-2">
                      <ExecutiveRangeSlider
                        id="duration-days-slider"
                        min={2}
                        max={7}
                        step={1}
                        value={durationDays}
                        badgeText={`${durationDays} ${
                          durationDays === 1 ? 'Day' : 'Days'
                        }`}
                        onChange={onChangeDurationDays}
                        ariaLabel="Immersion Duration in days"
                      />
                    </div>

                    <div className="mt-1.5 flex justify-between font-mono-tabular text-[11px] text-slate-500 dark:text-slate-400">
                      <span>2 Days</span>
                      <span>3 Days</span>
                      <span>4 Days</span>
                      <span>5 Days</span>
                      <span>6 Days</span>
                      <span>7 Days</span>
                    </div>
                  </div>
                </div>

                <div className="surface-inner mt-7 rounded-xl border border-slate-900/8 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-white/[0.06] dark:bg-[#0A0A10] dark:text-[#A1A1AA]">
                  <strong className="text-slate-900 dark:text-white">
                    Faculty Coordinator Complimentary Policy:
                  </strong>{' '}
                  1 accompanying faculty coordinator is hosted complimentary for
                  every 25 participating students. Custom institutional volume
                  tiers apply for cohorts above 100.
                </div>
              </div>

              {/* Right Institutional Invoice / Quote Card — Brushed Anodized Gunmetal */}
              <div className="texture-anodized-gunmetal flex flex-col justify-between border-t border-white/10 p-6 text-white sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0">
                <div>
                  {/* Invoice Header */}
                  <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <p className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-400">
                        <FileText className="h-3.5 w-3.5" />
                        <span>Institutional Pro-Forma Quote</span>
                      </p>
                      <p className="font-mono-tabular mt-1 text-[11px] text-slate-400">
                        REF: IU-DEL-2026-{cohortSize}X{durationDays}D
                      </p>
                    </div>
                    <span className="rounded-md border border-amber-400/35 bg-amber-400/12 px-2 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-amber-300">
                      New Delhi
                    </span>
                  </div>

                  {/* Itemized Breakdown Lines with Checkmarks */}
                  <ul className="mt-5 space-y-2.5 text-xs">
                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-slate-200">
                        <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>
                          Per-Student Programme ({durationDays}d ×{' '}
                          {formatINR(RATE_PER_STUDENT_PER_DAY)})
                        </span>
                      </span>
                      <span className="font-mono-tabular shrink-0 font-semibold text-white">
                        <RollingINR
                          value={perStudentRate}
                          reducedMotion={Boolean(prefersReducedMotion)}
                        />
                      </span>
                    </li>

                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-slate-300">
                        <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>Stay, All Meals &amp; Local Transit</span>
                      </span>
                      <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-emerald-300">
                        Included
                      </span>
                    </li>

                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-slate-300">
                        <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>Simulations, Mind Games &amp; Delhi Circuit</span>
                      </span>
                      <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-emerald-300">
                        Included
                      </span>
                    </li>

                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-slate-300">
                        <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>
                          Complimentary Faculty (
                          {Math.max(1, Math.floor(cohortSize / 25))} hosted)
                        </span>
                      </span>
                      <span className="font-mono-tabular shrink-0 text-[11px] font-semibold text-amber-300">
                        ₹0 (1:25)
                      </span>
                    </li>

                    <li className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-slate-300">
                        <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                        <span>IQAC &amp; Placement Outcome Dossier</span>
                      </span>
                      <span className="font-mono-tabular shrink-0 text-[11px] font-medium text-emerald-300">
                        Included
                      </span>
                    </li>
                  </ul>

                  {/* Invoice Total Block with Smooth Rolling Rupee Counter */}
                  <div className="mt-6 rounded-xl border border-amber-400/25 bg-black/35 p-4 backdrop-blur-sm">
                    <div className="flex items-center justify-between text-[11px] text-[#A1A1AA]">
                      <span>
                        Estimated Cohort Total ({cohortSize} students ·{' '}
                        {durationDays} days)
                      </span>
                      <span className="font-mono-tabular text-amber-300/90">
                        INR
                      </span>
                    </div>

                    <p className="font-mono-tabular mt-1.5 bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-200 bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-[2.65rem]">
                      <RollingINR
                        value={estimatedCohortTotal}
                        reducedMotion={Boolean(prefersReducedMotion)}
                      />
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-amber-400" />
                        <span>All-Inclusive Institutional Quote</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-indigo-200">
                        <ShieldCheck className="h-3.5 w-3.5 text-indigo-300" />
                        <span>GST &amp; MoU Ready</span>
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onOpenProposal}
                  onMouseEnter={() => setProposalHovered(true)}
                  onMouseLeave={() => setProposalHovered(false)}
                  className="btn-amber-specular mt-6 flex min-h-[50px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-5 py-3 text-sm font-extrabold text-slate-950 transition-all duration-200 hover:from-amber-300 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                >
                  <ScrambleText
                    text="Request Tailored Proposal"
                    trigger="hover"
                    hovered={proposalHovered}
                    lockWidth
                  />
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </SpotlightCard>
        </RevealSection>

        {/* All-Inclusive Programme Coverage + 8 Institutional Learning Outcomes */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="surface-glass-bevel texture-anodized-metal rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111116] sm:p-7 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                All-Inclusive Programme Coverage
              </h3>
            </div>
            <ul className="mt-5 space-y-3">
              {ALL_INCLUSIVE_COVERAGE.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-sm"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-glass-bevel texture-anodized-metal rounded-2xl border border-slate-900/10 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111116] sm:p-7 lg:col-span-7">
            <div className="flex items-center gap-2.5">
              <Award className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                8 Institutional Learning Outcomes (IQAC &amp; Placement Aligned)
              </h3>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {INSTITUTIONAL_LEARNING_OUTCOMES.map((outcome, idx) => (
                <div
                  key={outcome}
                  className="surface-inner flex items-start gap-3 rounded-xl border border-slate-900/8 bg-slate-50/75 p-3.5 dark:border-white/[0.06] dark:bg-[#0A0A10]"
                >
                  <span className="font-mono-tabular mt-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-[#A1A1AA]">
                    {outcome}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
