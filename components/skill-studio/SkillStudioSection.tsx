'use client';

import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { Mic, Share2, Trophy } from 'lucide-react';
import { SpeakerBoothTab } from '@/components/skill-studio/SpeakerBoothTab';
import { StreakArenaTab } from '@/components/skill-studio/StreakArenaTab';
import { LinkedInBuilderTab } from '@/components/skill-studio/LinkedInBuilderTab';
import { RevealSection } from '@/components/ui/RevealSection';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';
import { XrayNodeTag } from '@/components/ui/XrayNodeTag';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { useSpecularGlass } from '@/hooks/use-specular-glass';
import { NEURAL_INTENTS } from '@/lib/neural-intent-data';

export type StudioTabId = 'speaker-booth' | 'streak-arena' | 'linkedin-builder';

interface SkillStudioSectionProps {
  activeTab?: StudioTabId;
  onChangeTab?: (tab: StudioTabId) => void;
}

const STUDIO_TABS: {
  id: StudioTabId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'speaker-booth',
    label: '30s Speaker Booth',
    subtitle: 'Stage Anxiety Annihilator',
    icon: Mic,
  },
  {
    id: 'streak-arena',
    label: 'Certificate Streak Arena',
    subtitle: 'Pause-on-Loss Rank Ladder',
    icon: Trophy,
  },
  {
    id: 'linkedin-builder',
    label: 'Viral LinkedIn Builder',
    subtitle: 'Portfolio Post Studio',
    icon: Share2,
  },
];

export function SkillStudioSection({
  activeTab: controlledTab,
  onChangeTab,
}: SkillStudioSectionProps = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useSafeReducedMotion();
  const consoleGlassHandlers = useSpecularGlass<HTMLDivElement>();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const orbY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-44, 44]
  );

  const { playClick, neuralIntent } = useSpatialExperience();
  const [internalTab, setInternalTab] = useState<StudioTabId>('speaker-booth');
  const activeTab = controlledTab ?? internalTab;
  const activeIntentConfig = NEURAL_INTENTS[neuralIntent];
  const isConsoleSpotlight =
    neuralIntent === 'orator' || neuralIntent === 'builder';

  const handleSelectTab = (tab: StudioTabId) => {
    if (tab !== activeTab) {
      playClick();
    }
    setInternalTab(tab);
    onChangeTab?.(tab);
  };

  return (
    <section
      ref={sectionRef}
      id="skill-studio"
      className="relative scroll-mt-28 py-24 md:py-32"
    >
      {/* Restrained ambient radial mesh glow behind Skill Studio with subtle scroll parallax */}
      <motion.div
        aria-hidden="true"
        style={{ y: orbY }}
        className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-[520px] max-w-5xl -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.12),rgba(6,182,212,0.07)_48%,transparent_72%)] blur-[72px] will-change-transform dark:bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.18),rgba(6,182,212,0.10)_50%,transparent_74%)]"
      />

      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Mic className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <ScrambleText
                text="Interactive Practice Lab · Zero Signup Required"
                trigger="inView"
              />
            </div>
            <h2 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-[-0.03em] leading-[1.05] text-slate-950 dark:text-white sm:text-4xl lg:text-[2.75rem]">
              The InteractUp Skill Studio
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
            Test your impromptu speaking live, simulate how our Pause-on-Loss
            verified rank ladder works, and turn your session wins into sharp
            LinkedIn proof.
          </p>
        </div>

        {/* Full-Width Glassmorphic Console Housing with Dynamic Specular Refraction */}
        <div
          {...consoleGlassHandlers}
          className={`surface-glass-bevel texture-carbon-console glass-refraction group relative mt-10 overflow-hidden rounded-2xl border bg-white/90 backdrop-blur-xl saturate-150 transition-all duration-300 dark:bg-[#111116]/88 ${
            isConsoleSpotlight
              ? activeIntentConfig.spotlightRingClass
              : 'border-slate-200/85 dark:border-white/[0.09]'
          }`}
        >
          <div aria-hidden="true" className="glass-refraction-sheen" />
          <SpatialCornerBrackets
            tone={neuralIntent === 'orator' ? 'cyan' : 'violet'}
            insetClass="inset-2"
          />
          <XrayNodeTag
            label={
              activeTab === 'speaker-booth'
                ? 'MODULE // STUDIO_AUDIO'
                : activeTab === 'streak-arena'
                  ? 'MODULE // STREAK_ARENA'
                  : 'MODULE // LINKEDIN_STUDIO'
            }
            className="right-3 top-2"
          />
          {/* Top Subtle Ambient Accent */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] opacity-80 ${activeIntentConfig.progressBarClass}`}
          />

          {/* Top Animated Pill Tab Navigation (Horizontally scrollable rail on narrow screens) */}
          <div className="relative overflow-hidden border-b border-slate-200/80 bg-slate-50/88 px-4 py-3.5 dark:border-white/[0.08] dark:bg-[#0B0B10]/82 sm:px-6 sm:py-4 lg:px-8">
            <div aria-hidden="true" className="glass-header-holo-grid" />
            <div
              role="tablist"
              aria-label="InteractUp Skill Studio Tools"
              className="no-scrollbar relative z-10 -mx-4 flex flex-nowrap gap-2 overflow-x-auto whitespace-nowrap px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0"
            >
              {STUDIO_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;
                const isPersonaMatch =
                  (neuralIntent === 'orator' && tab.id === 'speaker-booth') ||
                  (neuralIntent === 'builder' && tab.id === 'linkedin-builder');

                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    onClick={() => handleSelectTab(tab.id)}
                    className={`relative flex min-h-[54px] min-w-[232px] shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] sm:min-w-0 ${
                      isActive
                        ? 'text-white'
                        : isPersonaMatch
                          ? 'bg-white/70 text-slate-900 ring-1 ring-inset ring-slate-900/15 hover:bg-white dark:bg-white/[0.05] dark:text-white dark:ring-white/20'
                          : 'text-slate-600 hover:bg-slate-200/60 hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:bg-white/[0.04] dark:hover:text-white'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="skill-studio-active-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 30,
                        }}
                        className={`btn-primary-specular absolute inset-0 rounded-xl ${
                          neuralIntent === 'orator'
                            ? 'bg-gradient-to-r from-[#0891B2] to-[#06B6D4]'
                            : 'bg-gradient-to-r from-[#6D28D9] to-[#0891B2] dark:from-[#7C3AED] dark:to-[#06B6D4]'
                        }`}
                      />
                    )}
                    <span
                      className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/70 text-slate-700 dark:bg-white/[0.06] dark:text-slate-300'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="relative z-10 min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-bold leading-tight">
                          {tab.label}
                        </span>
                        {isPersonaMatch && (
                          <span
                            className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono-tabular text-[9px] font-bold uppercase tracking-[0.12em] ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : activeIntentConfig.spotlightBadgeClass
                            }`}
                          >
                            {activeIntentConfig.code}
                          </span>
                        )}
                      </span>
                      <span
                        className={`mt-0.5 block truncate text-[11px] font-medium ${
                          isActive
                            ? 'text-white/85'
                            : 'text-slate-500 dark:text-[#A1A1AA]'
                        }`}
                      >
                        {tab.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Workspace Tab Panel */}
          <div className="p-5 sm:p-7 lg:p-8">
            <AnimatePresence mode="wait" initial={false}>
              {activeTab === 'speaker-booth' && (
                <motion.div
                  key="speaker-booth"
                  id="panel-speaker-booth"
                  role="tabpanel"
                  aria-labelledby="tab-speaker-booth"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <SpeakerBoothTab />
                </motion.div>
              )}

              {activeTab === 'streak-arena' && (
                <motion.div
                  key="streak-arena"
                  id="panel-streak-arena"
                  role="tabpanel"
                  aria-labelledby="tab-streak-arena"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <StreakArenaTab />
                </motion.div>
              )}

              {activeTab === 'linkedin-builder' && (
                <motion.div
                  key="linkedin-builder"
                  id="panel-linkedin-builder"
                  role="tabpanel"
                  aria-labelledby="tab-linkedin-builder"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  <LinkedInBuilderTab />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
