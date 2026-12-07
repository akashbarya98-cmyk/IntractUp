'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Check,
  Coins,
  Compass,
  Layers,
  MapPin,
  Mic,
  Presentation,
  Scale,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';
import marketSimImg from '@/src/assets/images/immersion_market_simulation_1796355106069.jpg';
import {
  CORE_COMPETENCIES,
  INTERACTUP_CREDIT_MECHANICS,
  MIND_GAME_CATEGORIES,
  MindGameCategory,
  PEDAGOGY_STAGES,
  STRATEGIC_MIND_GAMES,
  WORKSHOPS_AND_ARENAS,
} from '@/lib/immersion-data';
import { SectionDivider } from '@/components/ui/SectionDivider';
import { ScrambleText } from '@/components/ui/ScrambleText';

function getWorkshopIcon(id: string) {
  switch (id) {
    case 'personality-leadership':
      return Users;
    case 'admack':
      return Layers;
    case 'business-pitch':
      return Presentation;
    default:
      return Mic;
  }
}

export function ImmersionCurriculumSections() {
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [creditBalance, setCreditBalance] = useState(1000);
  const [creditLog, setCreditLog] = useState(
    'Starting squad allocation: 1,000 IU Credits issued at induction.'
  );
  const [activeGameCategory, setActiveGameCategory] =
    useState<MindGameCategory>('All (10)');

  const activeStage = PEDAGOGY_STAGES[activeStageIdx];

  const visibleGames =
    activeGameCategory === 'All (10)'
      ? STRATEGIC_MIND_GAMES
      : STRATEGIC_MIND_GAMES.filter((g) => g.category === activeGameCategory);

  const handleSimulateCredit = (delta: number, message: string) => {
    setCreditBalance((prev) => Math.max(0, prev + delta));
    setCreditLog(message);
  };

  return (
    <div className="space-y-20 md:space-y-28">
      {/* ================================================================= */}
      {/* 01 — PEDAGOGICAL ARCHITECTURE (4-STAGE INTERACTIVE CYCLE)         */}
      {/* ================================================================= */}
      <section aria-labelledby="pedagogy-heading">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400">
              <ScrambleText
                text="01 · Academic Rigor & Outcome Mapping"
                trigger="inView"
              />
            </p>
            <h2
              id="pedagogy-heading"
              className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl"
            >
              Pedagogical Architecture
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
            Every simulation day follows a disciplined 4-stage experiential
            cycle engineered for IQAC documentation and measurable skill lift.
          </p>
        </div>

        {/* Interactive 4-Stage Cycle Bar */}
        <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PEDAGOGY_STAGES.map((stage, idx) => {
            const isActive = idx === activeStageIdx;
            return (
              <button
                key={stage.number}
                type="button"
                onClick={() => setActiveStageIdx(idx)}
                className={`surface-inner pedagogy-iso-card no-press-scale group relative flex flex-col justify-between overflow-hidden rounded-xl border p-5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                  isActive
                    ? 'border-amber-500/60 dark:border-amber-400/50'
                    : 'border-slate-200/80 bg-white hover:border-amber-500/35 dark:border-white/[0.08] dark:bg-[#111116] dark:hover:border-amber-400/35'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="immersion-pedagogy-active"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-amber-500/12 via-white to-indigo-500/10 dark:from-amber-500/15 dark:via-[#12121C] dark:to-indigo-500/15"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className={`font-mono-tabular flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                      isActive
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300'
                    }`}
                  >
                    {stage.number}
                  </span>
                  {idx < PEDAGOGY_STAGES.length - 1 && (
                    <ArrowRight className="hidden h-4 w-4 text-slate-400 lg:block" />
                  )}
                </div>

                <div className="relative z-10 mt-4">
                  <p className="font-display text-base font-bold text-slate-950 dark:text-white">
                    {stage.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-[#A1A1AA]">
                    {stage.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Detail Panel */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeStage.number}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="surface-glass-bevel texture-anodized-metal mt-4 rounded-2xl border border-indigo-500/20 bg-white p-6 dark:border-indigo-400/20 dark:bg-[#111118] sm:p-8"
          >
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Stage {activeStage.number} · {activeStage.subtitle}
                </p>
                <h3 className="font-display mt-1.5 text-2xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white">
                  {activeStage.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
                  {activeStage.description}
                </p>
              </div>

              <div className="surface-inner space-y-3 rounded-xl border border-slate-900/8 bg-slate-50 p-5 dark:border-white/[0.06] dark:bg-[#0A0A10] lg:col-span-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A1A1AA]">
                    Tangible Deliverable
                  </p>
                  <p className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100 sm:text-sm">
                    {activeStage.deliverable}
                  </p>
                </div>
                <div className="border-t border-slate-900/8 pt-3 dark:border-white/[0.08]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    IQAC / NAAC Alignment
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-700 dark:text-slate-300 sm:text-sm">
                    {activeStage.iqacAlignment}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* 12 Core Competencies Cloud */}
        <div className="surface-elevated texture-anodized-metal mt-6 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-white/[0.08] dark:bg-[#111116] sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-sm font-bold text-slate-950 dark:text-white">
              12 Assessed Core Competencies
            </p>
            <span className="font-mono-tabular text-xs text-slate-500 dark:text-[#A1A1AA]">
              Tracked across simulations &amp; debriefs
            </span>
          </div>
          <div className="mt-4 flex flex-wrap gap-2.5">
            {CORE_COMPETENCIES.map((comp, idx) => (
              <span
                key={comp}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-800 dark:border-white/10 dark:bg-[#171722] dark:text-slate-200"
              >
                <span className="font-mono-tabular text-[10px] text-amber-700 dark:text-amber-400">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{comp}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ================================================================= */}
      {/* 02 — WORKSHOPS, PERFORMANCE ARENAS & INTERACTUP CREDITS           */}
      {/* ================================================================= */}
      <section aria-labelledby="workshops-heading">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400">
              <ScrambleText
                text="02 · High-Engagement Performance Modules"
                trigger="inView"
              />
            </p>
            <h2
              id="workshops-heading"
              className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl"
            >
              Workshops, Performance Arenas &amp; InteractUp Credits
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
            Four intensive arenas powered by our proprietary behavioral tracking
            and fictional currency economy.
          </p>
        </div>

        {/* 4 Workshop & Arena Cards */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          {WORKSHOPS_AND_ARENAS.map((item) => {
            const Icon = getWorkshopIcon(item.id);
            return (
              <article
                key={item.id}
                className="surface-glass-bevel texture-anodized-metal flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 transition-colors hover:border-amber-500/40 dark:border-white/[0.08] dark:bg-[#111116] dark:hover:border-amber-400/35 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="font-mono-tabular text-xs font-medium text-amber-700 dark:text-amber-400">
                      {item.category} · {item.duration}
                    </span>
                  </div>

                  <h3 className="font-display mt-5 text-xl font-bold text-slate-950 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                    {item.description}
                  </p>
                </div>

                <ul className="mt-5 space-y-2 border-t border-slate-900/8 pt-4 dark:border-white/[0.08]">
                  {item.outcomes.map((out) => (
                    <li
                      key={out}
                      className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                      <span>{out}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Interactive InteractUp Credits Behavioral Currency Panel */}
        <div className="surface-elevated texture-anodized-gunmetal mt-6 overflow-hidden rounded-2xl border border-amber-500/25 p-6 text-white sm:p-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-400">
                <Coins className="h-4 w-4" />
                <span>Behavioral Tracking &amp; Fictional Currency System</span>
              </div>
              <h3 className="font-display mt-2 text-2xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white">
                InteractUp Credits Economy
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
                Every student squad operates a live credit treasury across the
                immersion. How they earn, bid, share, and protect integrity
                creates an objective behavioral transcript for faculty.
              </p>

              {/* Live Interactive Ledger Simulator */}
              <div className="surface-inner mt-6 rounded-xl border border-white/12 bg-black/40 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#A1A1AA]">
                    Simulated Squad Treasury
                  </span>
                  <span className="font-mono-tabular text-2xl font-extrabold text-amber-400">
                    {creditBalance.toLocaleString('en-IN')} IU
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {creditLog}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleSimulateCredit(
                        250,
                        '+250 IU awarded for strong field pitch & peer teamwork.'
                      )
                    }
                    className="min-h-[44px] rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/25"
                  >
                    +250 Initiative
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSimulateCredit(
                        -150,
                        '-150 IU deployed to unlock a 5-min VP Mentor Lifeline.'
                      )
                    }
                    className="min-h-[44px] rounded-full border border-indigo-400/35 bg-indigo-500/15 px-3.5 py-2 text-xs font-semibold text-indigo-200 transition-colors hover:bg-indigo-500/25"
                  >
                    -150 Mentor Bid
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSimulateCredit(
                        200,
                        '+200 IU Ethical Bonus earned for transparent audit disclosure.'
                      )
                    }
                    className="min-h-[44px] rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-500/25"
                  >
                    +200 Ethics Audit
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-3.5 lg:col-span-7">
              {INTERACTUP_CREDIT_MECHANICS.map((rule) => (
                <div
                  key={rule.id}
                  className="surface-inner rounded-xl border border-white/10 bg-white/[0.04] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-base font-bold text-white">
                      {rule.label}
                    </h4>
                    <span className="font-mono-tabular text-xs font-bold text-amber-400">
                      {rule.points}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA] sm:text-sm">
                    {rule.description}
                  </p>
                  <p className="mt-2.5 text-[11px] font-medium text-indigo-300">
                    Behavioral Signal: {rule.behavioralSignal}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ================================================================= */}
      {/* 03 — FLAGSHIP FIELD SIMULATION + 10 STRATEGIC MIND GAMES          */}
      {/* ================================================================= */}
      <section aria-labelledby="mindgames-heading">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-400">
              <ScrambleText
                text="03 · Applied Field Economics & Cognitive Arenas"
                trigger="inView"
              />
            </p>
            <h2
              id="mindgames-heading"
              className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl"
            >
              The Real Delhi Market Challenge &amp; 10 Strategic Mind Games
            </h2>
          </div>
        </div>

        {/* Flagship Field Simulation Spotlight Banner */}
        <div className="surface-elevated mt-8 overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#111116]">
          <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
            <div className="relative min-h-[250px] overflow-hidden bg-[#0E0F1C] lg:col-span-5">
              <Image
                src={marketSimImg}
                alt="University students in blazers analyzing real Delhi market briefs inside New Delhi Leadership Hall"
                fill
                referrerPolicy="no-referrer"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070A]/85 via-[#07070A]/25 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs font-medium text-amber-300">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Connaught Place &amp; Janpath Field Zone</span>
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                  Flagship Field Simulation · Supervised Live Execution
                </p>
                <h3 className="font-display mt-1.5 text-2xl font-extrabold text-slate-950 dark:text-white">
                  The Real Delhi Market Challenge
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                  Squads enter New Delhi’s living commercial corridors with
                  strictly bounded seed capital, real customer discovery
                  hypotheses, and ethical negotiation rules—converting raw
                  street-level insights into measurable commercial pitches
                  within three supervised hours.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-900/8 pt-5 dark:border-white/[0.08] sm:grid-cols-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 dark:text-white">
                      <Compass className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Field Discovery</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#A1A1AA]">
                      Live buyer interviews &amp; price-elasticity tests.
                    </p>
                  </div>
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 dark:text-white">
                      <TrendingUp className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>Unit Economics</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#A1A1AA]">
                      Verified P&amp;L sheets audited in debrief.
                    </p>
                  </div>
                  <div>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 dark:text-white">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>100% Supervised</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#A1A1AA]">
                      Faculty-approved boundaries &amp; marshal checkpoints.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filterable 10 Strategic Mind Games Grid */}
        <div className="mt-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <h3 className="font-display text-xl font-bold text-slate-950 dark:text-white">
              10 Strategic Mind Games Library
            </h3>

            <div className="-mx-4 overflow-x-auto px-4 no-scrollbar sm:mx-0 sm:px-0">
              <div
                role="tablist"
                aria-label="Filter Strategic Mind Games"
                className="inline-flex w-max flex-nowrap items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200/80 bg-slate-100/90 p-1 dark:border-white/[0.08] dark:bg-[#111116]"
              >
                {MIND_GAME_CATEGORIES.map((category) => {
                  const isSelected = activeGameCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setActiveGameCategory(category)}
                      className={`relative min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                        isSelected
                          ? 'text-slate-950'
                          : 'text-slate-600 hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-white'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="immersion-mind-games-pill"
                          transition={{
                            type: 'spring',
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="btn-amber-specular absolute inset-0 rounded-full bg-amber-500"
                        />
                      )}
                      <span className="relative z-10">{category}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <motion.div
            layout
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {visibleGames.map((game) => (
                <motion.article
                  key={game.id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="surface-inner flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 transition-colors hover:border-amber-500/40 dark:border-white/[0.08] dark:bg-[#111116] dark:hover:border-amber-400/35"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono-tabular font-bold text-amber-700 dark:text-amber-400">
                        {game.number} · {game.category}
                      </span>
                      <span className="font-mono-tabular text-slate-500 dark:text-[#A1A1AA]">
                        {game.duration}
                      </span>
                    </div>

                    <h4 className="font-display mt-3 text-lg font-bold text-slate-950 dark:text-white">
                      {game.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-sm">
                      {game.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 border-t border-slate-900/8 pt-3 text-[11px] font-semibold text-indigo-700 dark:border-white/[0.08] dark:text-indigo-300">
                    {game.category === 'Leadership & Ethics' ? (
                      <Scale className="h-3.5 w-3.5 shrink-0" />
                    ) : game.category === 'Technical & Market' ? (
                      <Target className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Award className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>{game.skillTested}</span>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
