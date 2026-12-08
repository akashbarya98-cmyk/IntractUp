'use client';

import React, { useMemo, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { XrayNodeTag } from '@/components/ui/XrayNodeTag';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  Building2,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coffee,
  Compass,
  ExternalLink,
  GraduationCap,
  HeartHandshake,
  Landmark,
  MapPin,
  MessageCircle,
  Mic,
  Palette,
  Rocket,
  RotateCcw,
  Share2,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  COMMITMENT_OPTIONS,
  CommitmentId,
  matchInitiativesAndPeers,
  PRIORITY_OPTIONS,
  PriorityId,
  PROFILE_OPTIONS,
  ProfileId,
} from '@/lib/community-archive-data';
import { buildWhatsAppHref, RegistrationTarget } from '@/lib/interactup-data';
import { RevealSection } from '@/components/ui/RevealSection';
import {
  AvatarAccent,
  AvatarMonogramFrame,
} from '@/components/ui/AvatarMonogramFrame';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { NEURAL_INTENTS } from '@/lib/neural-intent-data';

const PEER_ACCENTS: AvatarAccent[] = [
  'violet',
  'cyan',
  'emerald',
  'amber',
  'rose',
  'indigo',
];

interface CircleFinderQuizProps {
  onOpenRegistration: (target: RegistrationTarget) => void;
}

function getProfileIcon(id: ProfileId) {
  switch (id) {
    case 'student':
      return GraduationCap;
    case 'mba-ca-finance':
      return Landmark;
    case 'founder':
      return Rocket;
    case 'corporate':
      return Building2;
    case 'creative':
      return Palette;
  }
}

function getPriorityIcon(id: PriorityId) {
  switch (id) {
    case 'impromptu-speaking':
      return Mic;
    case 'personal-branding':
      return Share2;
    case 'mental-wellness':
      return HeartHandshake;
    case 'corporate-casing':
      return BarChart3;
    case 'startup-pitching':
      return TrendingUp;
  }
}

function getCommitmentIcon(id: CommitmentId) {
  switch (id) {
    case 'weekly':
      return CalendarCheck;
    case 'biweekly':
      return Clock;
    case 'casual':
      return Coffee;
  }
}

const STEP_META = [
  {
    stepNumber: 1,
    kicker: 'Step 1 of 3 · Current Profile',
    heading: 'Which profile best describes you right now?',
    helper: 'We match you with peers navigating similar academic, career, or founder milestones.',
  },
  {
    stepNumber: 2,
    kicker: 'Step 2 of 3 · Highest Upskilling Priority',
    heading: 'What is your #1 goal inside InteractUp?',
    helper: 'Pick the single outcome that would create the biggest breakthrough this semester.',
  },
  {
    stepNumber: 3,
    kicker: 'Step 3 of 3 · Weekly Commitment',
    heading: 'How often do you want to show up?',
    helper: 'Zero guilt or mandatory quotas—choose the rhythm that actually fits your schedule.',
  },
];

interface PersistedQuizState {
  step: number;
  profile: ProfileId | null;
  priority: PriorityId | null;
  commitment: CommitmentId | null;
}

const QUIZ_STORAGE_KEY = 'interactup-circle-quiz-v1';
const QUIZ_CHANGE_EVENT = 'interactup-circle-quiz-change';

const DEFAULT_QUIZ_STATE: PersistedQuizState = {
  step: 0,
  profile: null,
  priority: null,
  commitment: null,
};

const VALID_PROFILES = new Set<string>(PROFILE_OPTIONS.map((o) => o.id));
const VALID_PRIORITIES = new Set<string>(PRIORITY_OPTIONS.map((o) => o.id));
const VALID_COMMITMENTS = new Set<string>(COMMITMENT_OPTIONS.map((o) => o.id));

function readRawQuizStore(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(QUIZ_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeQuizStore(state: PersistedQuizState | null) {
  if (typeof window === 'undefined') return;
  try {
    if (state === null) {
      window.localStorage.removeItem(QUIZ_STORAGE_KEY);
    } else {
      window.localStorage.setItem(QUIZ_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage access errors
  }
  window.dispatchEvent(new Event(QUIZ_CHANGE_EVENT));
}

function subscribeQuizStore(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === QUIZ_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener(QUIZ_CHANGE_EVENT, onStoreChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(QUIZ_CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', onStorage);
  };
}

function getServerQuizSnapshot(): string | null {
  return null;
}

function parseQuizState(raw: string | null): PersistedQuizState {
  if (!raw) return DEFAULT_QUIZ_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedQuizState>;
    const profile =
      typeof parsed.profile === 'string' && VALID_PROFILES.has(parsed.profile)
        ? (parsed.profile as ProfileId)
        : null;
    const priority =
      typeof parsed.priority === 'string' && VALID_PRIORITIES.has(parsed.priority)
        ? (parsed.priority as PriorityId)
        : null;
    const commitment =
      typeof parsed.commitment === 'string' &&
      VALID_COMMITMENTS.has(parsed.commitment)
        ? (parsed.commitment as CommitmentId)
        : null;

    let step =
      typeof parsed.step === 'number' &&
      Number.isInteger(parsed.step) &&
      parsed.step >= 0 &&
      parsed.step <= 3
        ? parsed.step
        : 0;

    if (step === 3 && (!profile || !priority || !commitment)) step = 0;
    if (step === 2 && (!profile || !priority)) step = profile ? 1 : 0;
    if (step === 1 && !profile) step = 0;

    return { step, profile, priority, commitment };
  } catch {
    return DEFAULT_QUIZ_STATE;
  }
}

export function CircleFinderQuiz({
  onOpenRegistration,
}: CircleFinderQuizProps) {
  const { playClick, playRankUp, neuralIntent } = useSpatialExperience();
  const isWellnessFocus = neuralIntent === 'wellness';
  const [direction, setDirection] = useState<number>(1);
  const rawQuiz = useSyncExternalStore(
    subscribeQuizStore,
    readRawQuizStore,
    getServerQuizSnapshot
  );
  const { step, profile, priority, commitment } = useMemo(
    () => parseQuizState(rawQuiz),
    [rawQuiz]
  );

  const isResults = step === 3 && profile && priority && commitment;
  const progressPercent = step === 3 ? 100 : Math.round(((step + 1) / 3) * 100);

  const handleSelectProfile = (id: ProfileId) => {
    playClick();
    setDirection(1);
    writeQuizStore({ step: 1, profile: id, priority, commitment });
  };

  const handleSelectPriority = (id: PriorityId) => {
    playClick();
    setDirection(1);
    writeQuizStore({ step: 2, profile, priority: id, commitment });
  };

  const handleSelectCommitment = (id: CommitmentId) => {
    playRankUp();
    setDirection(1);
    writeQuizStore({ step: 3, profile, priority, commitment: id });
  };

  const handleBack = () => {
    playClick();
    setDirection(-1);
    writeQuizStore({
      step: Math.max(0, step - 1),
      profile,
      priority,
      commitment,
    });
  };

  const handleRestart = () => {
    playClick();
    setDirection(-1);
    writeQuizStore(null);
  };

  const matchedData = isResults
    ? matchInitiativesAndPeers(profile, priority, commitment)
    : null;

  const selectedProfileLabel =
    PROFILE_OPTIONS.find((p) => p.id === profile)?.title ?? '';
  const selectedPriorityLabel =
    PRIORITY_OPTIONS.find((p) => p.id === priority)?.title ?? '';
  const selectedCommitmentLabel =
    COMMITMENT_OPTIONS.find((c) => c.id === commitment)?.title ?? '';

  return (
    <section
      id="find-your-circle"
      className="scroll-mt-28 py-24 md:py-32"
    >
      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Compass className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <ScrambleText text="3-Step Interactive Matcher" trigger="inView" />
            </div>
            <h2 className="font-display mt-2 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl lg:text-[2.65rem]">
              Find Your Perfect Circle
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
            Tell us your background, #1 priority, and preferred cadence to
            unlock tailored InteractUp initiatives and active chapter peers.
          </p>
        </div>

        {/* Wizard Shell Card */}
        <div
          className={`surface-elevated relative mt-10 overflow-hidden rounded-2xl border bg-white transition-all duration-300 dark:bg-[#111116] ${
            isWellnessFocus
              ? NEURAL_INTENTS.wellness.spotlightRingClass
              : 'border-slate-200/80 dark:border-white/[0.08]'
          }`}
        >
          <XrayNodeTag
            label="NODE_03 // CIRCLE_MATCH"
            className="right-3 top-1.5"
          />
          {/* Smooth Top Progress Bar */}
          <div className="border-b border-slate-200/80 bg-slate-50/85 px-5 py-4 dark:border-white/[0.08] dark:bg-[#0B0B10]/85 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {step > 0 && (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#6D28D9]/45 hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:border-white/10 dark:bg-[#14141C] dark:text-slate-300 dark:hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Back</span>
                  </button>
                )}
                <ScrambleText
                  text={
                    isResults
                      ? 'Match Complete · Personalized Blueprint Ready'
                      : STEP_META[step].kicker
                  }
                  trigger="change"
                  className="font-mono-tabular text-xs font-semibold text-slate-700 dark:text-slate-300"
                />
              </div>

              <div className="flex items-center gap-3">
                {isWellnessFocus && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.12em] ${NEURAL_INTENTS.wellness.spotlightBadgeClass}`}
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                    <span>WELLNESS FOCUS</span>
                  </span>
                )}
                <span className="font-mono-tabular text-xs font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
                  {progressPercent}%
                </span>
                {isResults && (
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-200/90 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#6D28D9]/45 hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:border-white/12 dark:bg-[#14141C] dark:text-slate-200 dark:hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restart Quiz</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
              <motion.div
                animate={{ scaleX: progressPercent / 100 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: 'left' }}
                className={`h-full w-full rounded-full ${
                  isWellnessFocus
                    ? NEURAL_INTENTS.wellness.progressBarClass
                    : 'bg-gradient-to-r from-[#6D28D9] via-[#7C3AED] to-[#0891B2] dark:from-[#7C3AED] dark:via-[#A855F7] dark:to-[#06B6D4]'
                }`}
              />
            </div>
          </div>

          {/* Animated Step Body */}
          <div className="p-6 sm:p-8 lg:p-10">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              {/* STEP 1: CURRENT PROFILE */}
              {step === 0 && (
                <motion.div
                  key="step-0"
                  initial={{ opacity: 0, x: direction * 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -24 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="max-w-2xl">
                    <h3 className="font-display text-2xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-3xl">
                      {STEP_META[0].heading}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-[#A1A1AA]">
                      {STEP_META[0].helper}
                    </p>
                  </div>

                  <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {PROFILE_OPTIONS.map((opt) => {
                      const Icon = getProfileIcon(opt.id);
                      const isSelected = profile === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectProfile(opt.id)}
                          className={`surface-inner group flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                            isSelected
                              ? 'border-[#7C3AED] bg-[#7C3AED]/[0.06] dark:border-[#06B6D4] dark:bg-[#06B6D4]/10'
                              : 'border-slate-900/10 bg-slate-50/70 hover:-translate-y-0.5 hover:border-[#7C3AED]/50 hover:bg-white dark:border-white/[0.08] dark:bg-[#0A0A0F] dark:hover:border-[#06B6D4]/50 dark:hover:bg-[#14141D]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7C3AED]/12 text-[#6D28D9] transition-colors group-hover:bg-[#7C3AED] group-hover:text-white dark:bg-[#7C3AED]/20 dark:text-[#C4B5FD] dark:group-hover:bg-[#06B6D4] dark:group-hover:text-slate-950">
                              <Icon className="h-5 w-5" />
                            </span>
                            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#7C3AED] dark:group-hover:text-[#06B6D4]" />
                          </div>

                          <div className="mt-5">
                            <p className="font-display text-base font-bold leading-snug text-slate-950 dark:text-white">
                              {opt.title}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                              {opt.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 2: HIGHEST UPSKILLING PRIORITY */}
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: direction * 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -24 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="max-w-2xl">
                    <h3 className="font-display text-2xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-3xl">
                      {STEP_META[1].heading}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-[#A1A1AA]">
                      {STEP_META[1].helper}
                    </p>
                  </div>

                  <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {PRIORITY_OPTIONS.map((opt) => {
                      const Icon = getPriorityIcon(opt.id);
                      const isSelected = priority === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectPriority(opt.id)}
                          className={`surface-inner group flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                            isSelected
                              ? 'border-[#7C3AED] bg-[#7C3AED]/[0.06] dark:border-[#06B6D4] dark:bg-[#06B6D4]/10'
                              : 'border-slate-900/10 bg-slate-50/70 hover:-translate-y-0.5 hover:border-[#7C3AED]/50 hover:bg-white dark:border-white/[0.08] dark:bg-[#0A0A0F] dark:hover:border-[#06B6D4]/50 dark:hover:bg-[#14141D]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#06B6D4]/12 text-[#0E7490] transition-colors group-hover:bg-[#7C3AED] group-hover:text-white dark:bg-[#06B6D4]/15 dark:text-[#67E8F9] dark:group-hover:bg-[#7C3AED] dark:group-hover:text-white">
                              <Icon className="h-5 w-5" />
                            </span>
                            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#7C3AED] dark:group-hover:text-[#06B6D4]" />
                          </div>

                          <div className="mt-5">
                            <p className="font-display text-base font-bold leading-snug text-slate-950 dark:text-white">
                              {opt.title}
                            </p>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                              {opt.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 3: WEEKLY COMMITMENT */}
              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: direction * 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: direction * -24 }}
                  transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="max-w-2xl">
                    <h3 className="font-display text-2xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-3xl">
                      {STEP_META[2].heading}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-[#A1A1AA]">
                      {STEP_META[2].helper}
                    </p>
                  </div>

                  <div className="mt-7 grid grid-cols-1 gap-4 lg:grid-cols-3">
                    {COMMITMENT_OPTIONS.map((opt) => {
                      const Icon = getCommitmentIcon(opt.id);
                      const isSelected = commitment === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleSelectCommitment(opt.id)}
                          className={`surface-inner group flex flex-col justify-between rounded-xl border p-6 text-left transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] ${
                            isSelected
                              ? 'border-[#7C3AED] bg-[#7C3AED]/[0.06] dark:border-[#06B6D4] dark:bg-[#06B6D4]/10'
                              : 'border-slate-900/10 bg-slate-50/70 hover:-translate-y-0.5 hover:border-[#7C3AED]/50 hover:bg-white dark:border-white/[0.08] dark:bg-[#0A0A0F] dark:hover:border-[#06B6D4]/50 dark:hover:bg-[#14141D]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#7C3AED]/12 text-[#6D28D9] transition-colors group-hover:bg-[#7C3AED] group-hover:text-white dark:bg-[#7C3AED]/20 dark:text-[#C4B5FD] dark:group-hover:bg-[#06B6D4] dark:group-hover:text-slate-950">
                              <Icon className="h-5 w-5" />
                            </span>
                            <ArrowRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[#7C3AED] dark:group-hover:text-[#06B6D4]" />
                          </div>

                          <div className="mt-5">
                            <p className="font-display text-lg font-bold leading-snug text-slate-950 dark:text-white">
                              {opt.title}
                            </p>
                            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-sm">
                              {opt.subtitle}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* RESULTS SCREEN */}
              {isResults && matchedData && (
                <motion.div
                  key="step-results"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-10"
                >
                  {/* Summary Header */}
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-900/8 pb-6 dark:border-white/[0.08] lg:flex-row lg:items-end">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-4 w-4" />
                        <span>Curated For Your Profile · 100% Free Access</span>
                      </span>
                      <h3 className="font-display mt-2 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
                        Your Recommended InteractUp Circles
                      </h3>
                      <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-[#A1A1AA]">
                        <span>{selectedProfileLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedPriorityLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{selectedCommitmentLabel}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleRestart}
                      className="inline-flex min-h-[44px] w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-900/12 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/12 dark:bg-[#14141C] dark:text-slate-100 dark:hover:bg-white/[0.08]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Restart Quiz</span>
                    </button>
                  </div>

                  {/* 3 Dynamically Tailored Initiatives */}
                  <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {matchedData.initiatives.map((init, idx) => (
                      <div
                        key={init.id}
                        className="surface-inner flex flex-col justify-between rounded-xl border border-slate-900/10 bg-slate-50/75 p-6 dark:border-white/[0.08] dark:bg-[#0A0A0F]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-mono-tabular font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
                              {idx === 0 ? '01 · Top Match' : `0${idx + 1} · Recommended`}
                            </span>
                            <span className="text-slate-500 dark:text-[#A1A1AA]">
                              {init.format}
                            </span>
                          </div>

                          <h4 className="font-display mt-3 text-lg font-bold leading-snug text-slate-950 dark:text-white">
                            {init.title}
                          </h4>
                          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                            {init.matchReason}
                          </p>
                        </div>

                        <div className="mt-6 border-t border-slate-900/8 pt-4 dark:border-white/[0.08]">
                          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-[#A1A1AA]">
                            <CalendarClock className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#06B6D4]" />
                            <span className="font-mono-tabular">
                              {init.cadence}
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() => onOpenRegistration(init.target)}
                            className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#7C3AED] dark:bg-white/[0.08] dark:text-white dark:hover:bg-[#7C3AED]"
                          >
                            <span>Join This Circle</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Active Peers Matching Your Profile (Community Chapter Leads & Peers) */}
                  <div className="pt-2">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                      <div>
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
                          <Users className="h-4 w-4" />
                          <span>Community Chapter Leads &amp; Active Peers</span>
                        </div>
                        <h4 className="font-display mt-1 text-xl font-extrabold text-slate-950 dark:text-white">
                          Active Peers Matching Your Profile
                        </h4>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-[#A1A1AA]">
                        Say hello directly on WhatsApp to join their next room.
                      </p>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {matchedData.peers.map((peer, peerIdx) => {
                        const connectHref = buildWhatsAppHref(
                          `${peer.whatsappIntro}\n\nProfile: ${selectedProfileLabel}\nGoal: ${selectedPriorityLabel}`
                        );
                        const peerAccent =
                          PEER_ACCENTS[peerIdx % PEER_ACCENTS.length];
                        const isLead =
                          peer.communityRole === 'Community Chapter Lead';

                        return (
                          <div
                            key={peer.id}
                            className="surface-inner flex flex-col justify-between rounded-xl border border-slate-900/10 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#7C3AED]/40 dark:border-white/[0.08] dark:bg-[#14141C] dark:hover:border-[#06B6D4]/40"
                          >
                            <div>
                              <div className="flex items-center gap-3">
                                <AvatarMonogramFrame
                                  initials={peer.initials}
                                  accent={peerAccent}
                                  size="md"
                                  shape="circle"
                                />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-bold text-slate-950 dark:text-white">
                                    {peer.name}
                                  </p>
                                  <span
                                    className={`mt-1 inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                                      isLead
                                        ? 'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:border-violet-400/30 dark:bg-violet-500/15 dark:text-violet-300'
                                        : 'border-cyan-500/25 bg-cyan-500/10 text-cyan-800 dark:border-cyan-400/30 dark:bg-cyan-500/12 dark:text-cyan-300'
                                    }`}
                                  >
                                    {isLead ? 'Chapter Lead' : 'Chapter Peer'}
                                  </span>
                                </div>
                              </div>

                              <p className="mt-3.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                                {peer.roleTag}
                              </p>
                              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-[#A1A1AA]">
                                <MapPin className="h-3 w-3" strokeWidth={1.75} />
                                <span>{peer.campusOrCity}</span>
                              </p>

                              <p className="mt-3 border-t border-slate-900/8 pt-3 text-[11px] leading-relaxed text-slate-500 dark:border-white/[0.08] dark:text-[#A1A1AA]">
                                {peer.interests.join(' · ')}
                              </p>
                            </div>

                            <a
                              href={connectHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#6D28D9]/30 bg-[#6D28D9]/10 px-3 py-2 text-xs font-semibold text-[#6D28D9] transition-all hover:bg-[#6D28D9] hover:text-white active:scale-[0.98] dark:border-[#06B6D4]/30 dark:bg-[#06B6D4]/10 dark:text-[#67E8F9] dark:hover:bg-[#06B6D4] dark:hover:text-slate-950"
                            >
                              <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                              <span>Connect on WhatsApp</span>
                              <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </RevealSection>
    </section>
  );
}
