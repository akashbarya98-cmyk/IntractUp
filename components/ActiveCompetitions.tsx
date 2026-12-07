'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Calendar,
  Check,
  Heart,
  Mic,
  Radio,
  Users,
} from 'lucide-react';
import {
  ACTIVE_COMPETITIONS,
  CompetitionItem,
  RegistrationTarget,
} from '@/lib/interactup-data';
import { RevealSection } from '@/components/ui/RevealSection';
import { ParallaxTiltCard } from '@/components/ui/ParallaxTiltCard';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { NEURAL_INTENTS } from '@/lib/neural-intent-data';

interface ActiveCompetitionsProps {
  onOpenRegistration: (target: RegistrationTarget) => void;
}

type FilterTrack = 'all' | 'impromptu-debates' | 'wellness-mixer' | 'casing-challenge';

const FILTER_TABS: { id: FilterTrack; label: string }[] = [
  { id: 'all', label: 'All Live Events' },
  { id: 'impromptu-debates', label: 'Debates' },
  { id: 'wellness-mixer', label: 'Wellness' },
  { id: 'casing-challenge', label: 'Casing' },
];

function getCompetitionIcon(id: string) {
  switch (id) {
    case 'impromptu-debates':
      return Mic;
    case 'wellness-mixer':
      return Heart;
    default:
      return Briefcase;
  }
}

export function ActiveCompetitions({
  onOpenRegistration,
}: ActiveCompetitionsProps) {
  const { playClick, neuralIntent } = useSpatialExperience();
  const [activeFilter, setActiveFilter] = useState<FilterTrack>('all');

  const visibleCompetitions =
    activeFilter === 'all'
      ? ACTIVE_COMPETITIONS
      : ACTIVE_COMPETITIONS.filter((c) => c.id === activeFilter);

  const handleRegister = (comp: CompetitionItem) => {
    onOpenRegistration({
      id: comp.id,
      title: comp.whatsappTag,
      category: 'competition',
      subtitle: `${comp.schedule} · ${comp.format} · ${comp.teamSize}`,
      defaultNote: `Applying for ${comp.whatsappTag} (${comp.teamSize})`,
    });
  };

  return (
    <section
      id="competitions"
      className="scroll-mt-28 py-24 md:py-32"
    >
      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Interactive Filter Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Radio className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <ScrambleText
                text="Active Competitions & Skill Studio"
                trigger="inView"
              />
            </div>
            <h2 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-[-0.03em] leading-[1.05] text-slate-950 dark:text-white sm:text-4xl lg:text-[2.75rem]">
              Don&apos;t Just Watch. Jump In!
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
              Pick a live arena below and lock your seat in 30 seconds. Every
              event is free, beginner-friendly, and guided by experienced
              student moderators.
            </p>
          </div>

          {/* Functional Segmented Filter Bar with layoutId spring pill */}
          <div className="-mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Filter active competitions"
              className="surface-inner inline-flex w-max flex-nowrap items-center gap-1 whitespace-nowrap rounded-full border border-slate-200/80 bg-slate-100/90 p-1 dark:border-white/[0.08] dark:bg-[#111116]"
            >
            {FILTER_TABS.map((tab) => {
              const isSelected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    if (tab.id !== activeFilter) playClick();
                    setActiveFilter(tab.id);
                  }}
                  className={`relative min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                    isSelected
                      ? 'text-white'
                      : 'text-slate-600 hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="competitions-filter-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="btn-primary-specular absolute inset-0 rounded-full bg-[#6D28D9] shadow-sm dark:bg-[#7C3AED]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
            </div>
          </div>
        </div>

        {/* Competition Cards Grid */}
        <div
          className={`mt-10 grid grid-cols-1 gap-5 ${
            visibleCompetitions.length === 1
              ? 'md:max-w-2xl'
              : 'md:grid-cols-3'
          }`}
        >
          {visibleCompetitions.map((comp, idx) => {
            const Icon = getCompetitionIcon(comp.id);
            const isCyan = comp.accent === 'cyan';
            const isIndigo = comp.accent === 'indigo';
            const isPersonaMatch =
              (neuralIntent === 'orator' && comp.id === 'impromptu-debates') ||
              (neuralIntent === 'builder' && comp.id === 'casing-challenge') ||
              (neuralIntent === 'wellness' && comp.id === 'wellness-mixer');
            const activeIntentConfig = NEURAL_INTENTS[neuralIntent];

            return (
              <motion.article
                key={comp.id}
                layout
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.35,
                  delay: idx * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col"
              >
                <ParallaxTiltCard
                  spotlightColor={
                    isPersonaMatch && neuralIntent === 'wellness'
                      ? 'rgba(16, 185, 129, 0.16)'
                      : isCyan
                        ? 'rgba(6, 182, 212, 0.14)'
                        : isIndigo
                          ? 'rgba(99, 102, 241, 0.14)'
                          : 'rgba(124, 58, 237, 0.14)'
                  }
                  borderColor={
                    isPersonaMatch && neuralIntent === 'wellness'
                      ? 'rgba(16, 185, 129, 0.82)'
                      : isCyan
                        ? 'rgba(6, 182, 212, 0.82)'
                        : isIndigo
                          ? 'rgba(99, 102, 241, 0.82)'
                          : 'rgba(124, 58, 237, 0.82)'
                  }
                  glareVariant={isCyan ? 'cyan' : isIndigo ? 'indigo' : 'violet'}
                  className={`flex h-full flex-col justify-between rounded-2xl border bg-white/95 p-6 transition-all duration-300 dark:bg-[#111116]/95 sm:p-7 ${
                    isPersonaMatch
                      ? activeIntentConfig.spotlightRingClass
                      : 'border-slate-200/85 hover:border-[#7C3AED]/35 dark:border-white/[0.09] dark:hover:border-white/[0.16]'
                  }`}
                >
                <div className="preserve-3d relative z-20">
                  {/* Top Row: Floating 3D Icon + Elevated Live Status Badge */}
                  <div className="preserve-3d flex items-center justify-between gap-3">
                    <span
                      className={`depth-z-44 flex h-12 w-12 items-center justify-center rounded-2xl border shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_10px_20px_-8px_rgba(15,23,42,0.3)] ${
                        isCyan
                          ? 'border-[#06B6D4]/35 bg-gradient-to-br from-[#06B6D4]/20 to-[#0891B2]/10 text-[#0E7490] dark:border-[#06B6D4]/40 dark:bg-[#06B6D4]/20 dark:text-[#67E8F9]'
                          : isIndigo
                          ? 'border-indigo-500/35 bg-gradient-to-br from-indigo-500/20 to-violet-500/10 text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-500/20 dark:text-indigo-300'
                          : 'border-[#7C3AED]/35 bg-gradient-to-br from-[#7C3AED]/20 to-indigo-500/10 text-[#6D28D9] dark:border-[#7C3AED]/40 dark:bg-[#7C3AED]/20 dark:text-[#C4B5FD]'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>

                    <div className="depth-z-36 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-400/25 dark:text-emerald-400">
                      <span
                        aria-hidden="true"
                        className="relative flex h-2 w-2"
                      >
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                      </span>
                      <span>{comp.statusLabel}</span>
                    </div>
                  </div>

                  {/* Kicker & Elevated Title */}
                  <div className="depth-z-28 mt-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {comp.kicker} · {comp.format}
                      </p>
                      {isPersonaMatch && (
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.12em] ${activeIntentConfig.spotlightBadgeClass}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${activeIntentConfig.hudDotClass}`}
                          />
                          <span>{activeIntentConfig.code} PICK</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-display mt-1.5 text-xl font-bold leading-snug tracking-tight text-slate-950 dark:text-white">
                      {comp.title}
                    </h3>
                  </div>

                  {/* Summary */}
                  <p className="depth-z-20 mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {comp.summary}
                  </p>

                  {/* Schedule & Format Strip */}
                  <div className="depth-z-20 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-slate-900/8 py-3.5 text-xs text-slate-600 dark:border-white/[0.08] dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Calendar className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                      <span className="font-mono-tabular">{comp.schedule}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Users className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#06B6D4]" />
                      <span>{comp.teamSize}</span>
                    </span>
                  </div>

                  {/* Concrete Highlights */}
                  <ul className="depth-z-20 mt-5 space-y-2.5">
                    {comp.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm"
                      >
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7C3AED] dark:text-[#06B6D4]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Primary Card Action (3D Physical Tactile Button) */}
                <div className="depth-z-36 relative z-20 mt-7 pt-2">
                  <button
                    type="button"
                    onClick={() => handleRegister(comp)}
                    className="btn-3d-dark group/btn flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white hover:bg-[#7C3AED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:bg-[#1C1C28] dark:text-white dark:hover:bg-[#7C3AED]"
                  >
                    <span>Apply Now &amp; Register</span>
                    <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover/btn:translate-x-0.5" />
                  </button>
                  <div className="mt-3 flex items-center justify-center gap-3 text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                    <span className="inline-flex items-center gap-1">
                      <Award className="h-3 w-3" />
                      Certified Participation
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      <Radio className="h-3 w-3" />
                      WhatsApp Confirmation
                    </span>
                  </div>
                </div>
                </ParallaxTiltCard>
              </motion.article>
            );
          })}
        </div>
      </RevealSection>
    </section>
  );
}
