'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Brain,
  CalendarClock,
  ChevronDown,
  MapPin,
  Radio,
  Rocket,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  HUB_REGISTRATION_TARGETS,
  MIND_NUTRIENTS,
  STARTUP_LAUNCHPAD_PILLARS,
} from '@/lib/governance-data';
import { RegistrationTarget } from '@/lib/interactup-data';
import { RevealSection } from '@/components/ui/RevealSection';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { XrayNodeTag } from '@/components/ui/XrayNodeTag';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { NEURAL_INTENTS } from '@/lib/neural-intent-data';

interface LiveHubConsoleProps {
  onOpenRegistration: (target: RegistrationTarget) => void;
}

export function LiveHubConsole({ onOpenRegistration }: LiveHubConsoleProps) {
  const { neuralIntent } = useSpatialExperience();
  const isOratorFocus = neuralIntent === 'orator';
  const isBuilderFocus = neuralIntent === 'builder';
  const isWellnessFocus = neuralIntent === 'wellness';

  const [openNutrientId, setOpenNutrientId] = useState<string>(
    MIND_NUTRIENTS[0].id
  );

  return (
    <section
      id="live-hub"
      className="scroll-mt-28 py-24 md:py-32"
    >
      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Radio className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <ScrambleText
                text="Community Pulse & Builder Launchpad"
                trigger="inView"
              />
            </div>
            <h2 className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl lg:text-[2.65rem]">
              Live Hub Console
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
            Real-time room allocations, city chapter meetups, startup builder
            matchmaking, and bite-sized mental clarity rituals.
          </p>
        </div>

        {/* 2/3 Left (Live Hub Console) + 1/3 Right (Startup Launchpad & Mind Nutrients) */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT 2/3: LIVE HUB CONSOLE TIMELINE */}
          <div className="surface-elevated relative flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111116] sm:p-8 lg:col-span-8">
            <XrayNodeTag
              label="NODE_04 // LIVE_HUB"
              className="right-3 top-2"
            />
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-900/8 pb-5 dark:border-white/[0.08]">
                <div>
                  <p className="font-display text-lg font-bold text-slate-950 dark:text-white">
                    Live Community Announcements
                  </p>
                  <p className="text-xs text-slate-500 dark:text-[#A1A1AA]">
                    Active room slots, offline city chapters &amp; verified milestones
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  3 Active Dispatches
                </span>
              </div>

              {/* Clean Vertical Timeline Feed */}
              <div className="relative mt-7 space-y-6 before:absolute before:bottom-3 before:left-[15px] before:top-3 before:w-px before:bg-slate-200 dark:before:bg-white/10">
                {/* Item 1: Active Slots — Mrs. Shukla's Fluency Chapters */}
                <div className="relative pl-10">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-[#7C3AED]/30 bg-[#7C3AED]/12 text-[#6D28D9] dark:border-[#7C3AED]/50 dark:bg-[#7C3AED]/20 dark:text-[#C4B5FD]"
                  >
                    <CalendarClock className="h-4 w-4" />
                  </span>

                  <div
                    className={`surface-inner rounded-xl border bg-slate-50/75 p-5 transition-all duration-300 dark:bg-[#0A0A0F] sm:p-6 ${
                      isOratorFocus
                        ? NEURAL_INTENTS.orator.spotlightRingClass
                        : 'border-slate-200/80 hover:border-[#7C3AED]/35 dark:border-white/[0.08] dark:hover:border-[#7C3AED]/45'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                          Active Slots · High Demand
                        </span>
                        {isOratorFocus && (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.12em] ${NEURAL_INTENTS.orator.spotlightBadgeClass}`}
                          >
                            ORATOR FOCUS
                          </span>
                        )}
                      </div>
                      <span className="font-mono-tabular text-slate-500 dark:text-[#A1A1AA]">
                        Mon &amp; Wed · Capped at 4 People
                      </span>
                    </div>

                    <h3 className="font-display mt-2 text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
                      Mrs. Shukla&apos;s Fluency Chapters
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                      Ultra-focused Monday and Wednesday rooms strictly capped
                      at 4 speakers per table so every participant receives
                      personal vocal, grammar, and poise coaching.
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/8 pt-4 dark:border-white/[0.08]">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tabular text-xs text-slate-600 dark:text-slate-300">
                        <span>Mon 7:30 PM: 1/4 open</span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span>Wed 7:30 PM: 2/4 open</span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenRegistration(HUB_REGISTRATION_TARGETS.shuklaSlots)
                        }
                        className="btn-primary-specular inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                      >
                        <span>Book Slot Allocation</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Item 2: City Chapter — Connect Circle Bangalore Meetup */}
                <div className="relative pl-10">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-[#06B6D4]/30 bg-[#06B6D4]/12 text-[#0E7490] dark:border-[#06B6D4]/45 dark:bg-[#06B6D4]/15 dark:text-[#67E8F9]"
                  >
                    <MapPin className="h-4 w-4" />
                  </span>

                  <div className="surface-inner rounded-xl border border-slate-200/80 bg-slate-50/75 p-5 transition-colors hover:border-[#06B6D4]/40 dark:border-white/[0.08] dark:bg-[#0A0A0F] dark:hover:border-[#06B6D4]/45 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#0E7490] dark:text-[#67E8F9]">
                        City Chapter · Offline Mixer
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-[#A1A1AA]">
                        Bengaluru · Invite Only
                      </span>
                    </div>

                    <h3 className="font-display mt-2 text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
                      Connect Circle Bangalore Meetup
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                      An intimate Saturday evening gathering uniting CA
                      candidates, MBA cohorts, and Bengaluru tech builders for
                      unfiltered startup stories, soft-skill games, and genuine
                      friendships.
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/8 pt-4 dark:border-white/[0.08]">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-[#A1A1AA]">
                        <Users className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#06B6D4]" />
                        <span>CA · MBA · Tech Builders · Zero Ego</span>
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenRegistration(
                            HUB_REGISTRATION_TARGETS.bangaloreMeetup
                          )
                        }
                        className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-900/12 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition-colors hover:border-[#06B6D4]/60 hover:bg-[#06B6D4]/10 hover:text-[#0E7490] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/12 dark:bg-[#14141C] dark:text-white dark:hover:border-[#06B6D4]/60 dark:hover:text-[#67E8F9]"
                      >
                        <span>Request Invite</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Item 3: Milestone — InteractUp Crosses 5,000 Confident Builders */}
                <div className="relative pl-10">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-400"
                  >
                    <Award className="h-4 w-4" />
                  </span>

                  <div className="surface-inner rounded-xl border border-slate-200/80 bg-gradient-to-br from-[#7C3AED]/[0.05] via-slate-50/80 to-[#06B6D4]/[0.05] p-5 dark:border-white/[0.08] dark:from-[#7C3AED]/12 dark:via-[#0A0A0F] dark:to-[#06B6D4]/10 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Community Milestone · Pan-India
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-[#A1A1AA]">
                        Verified Impact Log
                      </span>
                    </div>

                    <h3 className="font-display mt-2 text-lg font-bold text-slate-950 dark:text-white sm:text-xl">
                      InteractUp Crosses 5,000 Confident Builders
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                      From first-year students conquering stage jitters to MBA
                      and CA finalists solving live market decks, our 100% free
                      ecosystem continues compounding every weekend.
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-900/8 pt-4 dark:border-white/[0.08] sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-900/8 bg-white/80 px-4 py-3 dark:border-white/[0.06] dark:bg-[#111116]">
                        <p className="font-mono-tabular text-xl font-extrabold text-slate-950 dark:text-white">
                          400+
                        </p>
                        <p className="text-xs text-slate-600 dark:text-[#A1A1AA]">
                          Business casing outlines built &amp; pitched live
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-900/8 bg-white/80 px-4 py-3 dark:border-white/[0.06] dark:bg-[#111116]">
                        <p className="font-mono-tabular text-xl font-extrabold text-slate-950 dark:text-white">
                          300+
                        </p>
                        <p className="text-xs text-slate-600 dark:text-[#A1A1AA]">
                          Students conquered stage anxiety in Fluency batches
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT 1/3: STARTUP LAUNCHPAD + MIND NUTRIENTS */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            {/* Startup Launchpad Card */}
            <div
              className={`surface-elevated relative overflow-hidden rounded-2xl border bg-gradient-to-br from-[#7C3AED]/[0.07] via-white to-[#06B6D4]/[0.05] p-6 transition-all duration-300 dark:from-[#7C3AED]/12 dark:via-[#111116] dark:to-[#06B6D4]/8 ${
                isBuilderFocus
                  ? NEURAL_INTENTS.builder.spotlightRingClass
                  : 'border-[#7C3AED]/25 dark:border-[#7C3AED]/30'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="btn-primary-specular flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C3AED] text-white">
                    <Rocket className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
                      Builder Track · Zero Equity Taken
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-slate-950 dark:text-white">
                      Startup Launchpad
                    </h3>
                  </div>
                </div>
                {isBuilderFocus && (
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono-tabular text-[9px] font-bold uppercase tracking-[0.12em] ${NEURAL_INTENTS.builder.spotlightBadgeClass}`}
                  >
                    BUILDER
                  </span>
                )}
              </div>

              <div className="mt-5 space-y-3.5">
                {STARTUP_LAUNCHPAD_PILLARS.map((item) => (
                  <div
                    key={item.title}
                    className="surface-inner rounded-xl border border-slate-900/8 bg-white/85 p-3.5 dark:border-white/[0.08] dark:bg-[#0A0A0F]/90"
                  >
                    <p className="text-xs font-bold text-slate-950 dark:text-white">
                      {item.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  onOpenRegistration(HUB_REGISTRATION_TARGETS.startupLaunchpad)
                }
                className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#7C3AED] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:bg-white dark:text-slate-950 dark:hover:bg-[#06B6D4]"
              >
                <span>Join Launchpad &amp; Pitch</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Mind Nutrients Micro-Resources Card */}
            <div
              className={`surface-elevated flex-1 rounded-2xl border bg-white p-6 transition-all duration-300 dark:bg-[#111116] ${
                isWellnessFocus
                  ? NEURAL_INTENTS.wellness.spotlightRingClass
                  : 'border-slate-200/80 dark:border-white/[0.08]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#06B6D4]/12 text-[#0E7490] dark:bg-[#06B6D4]/15 dark:text-[#67E8F9]">
                    <Brain className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold text-[#0E7490] dark:text-[#67E8F9]">
                      Mental Wellness Micro-Tools
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-slate-950 dark:text-white">
                      Mind Nutrients
                    </h3>
                  </div>
                </div>
                {isWellnessFocus ? (
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono-tabular text-[9px] font-bold uppercase tracking-[0.12em] ${NEURAL_INTENTS.wellness.spotlightBadgeClass}`}
                  >
                    WELLNESS
                  </span>
                ) : (
                  <Sparkles className="h-4 w-4 text-slate-400" />
                )}
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                Practical 60-second nervous-system resets curated by our Connect
                Circle wellness hosts. Tap any ritual to practice right now.
              </p>

              <div className="mt-4 space-y-2.5">
                {MIND_NUTRIENTS.map((item) => {
                  const isOpen = openNutrientId === item.id;
                  return (
                    <div
                      key={item.id}
                      className="surface-inner overflow-hidden rounded-xl border border-slate-900/8 bg-slate-50/75 dark:border-white/[0.08] dark:bg-[#0A0A0F]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenNutrientId(isOpen ? '' : item.id)
                        }
                        aria-expanded={isOpen}
                        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-950 dark:text-white">
                            {item.title}
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-[#A1A1AA]">
                            {item.cue}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="font-mono-tabular text-[11px] font-medium text-[#0E7490] dark:text-[#67E8F9]">
                            {item.duration}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <p className="border-t border-slate-900/8 px-4 py-3 text-xs leading-relaxed text-slate-600 dark:border-white/[0.08] dark:text-[#A1A1AA]">
                              {item.practice}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
