'use client';

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import {
  Award,
  Check,
  Copy,
  Flame,
  PauseCircle,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  generateVerificationId,
  RANK_TIERS,
} from '@/lib/skill-studio-data';
import {
  MetallicRankMedal3D,
  type MetallicRankTier,
} from '@/components/ui/Emblem3D';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';

function resolveMedalTier(name: string): MetallicRankTier {
  const lower = name.toLowerCase();
  if (lower.includes('gold')) return 'gold';
  if (lower.includes('silver')) return 'silver';
  if (lower.includes('bronze')) return 'bronze';
  return 'newcomer';
}

const RankMedallion3D = dynamic(
  () => import('@/components/skill-studio/RankMedallion3D'),
  {
    ssr: false,
    loading: () => (
      <div className="surface-inner flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-slate-900/10 bg-[#F4F6FB] p-6 text-center dark:border-white/[0.08] dark:bg-[#0B0B13]">
        <div className="h-24 w-24 animate-pulse rounded-full border border-slate-300/60 bg-slate-200/70 dark:border-white/10 dark:bg-white/[0.06]" />
        <p className="mt-4 font-mono-tabular text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Initializing 3D Minted Medallion…
        </p>
      </div>
    ),
  }
);

interface ActivityEntry {
  id: number;
  type: 'win' | 'loss' | 'reset';
  headline: string;
  detail: string;
  timeLabel: string;
}

const CELEBRATION_SPARKS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const distance = 58 + (i % 3) * 26;
  const palette = ['#FBBF24', '#FDE68A', '#22D3EE', '#A855F7', '#F59E0B'];
  return {
    id: i,
    x: Number((Math.cos(angle) * distance).toFixed(2)),
    y: Number((Math.sin(angle) * distance).toFixed(2)),
    size: i % 3 === 0 ? 7 : 5,
    color: palette[i % palette.length],
    delay: (i % 4) * 0.03,
  };
});

interface PersistedStreakState {
  rankIndex: number;
  currentStreak: number;
  totalWins: number;
  pausedOnLoss: boolean;
  recipientName: string;
}

const STREAK_STORAGE_KEY = 'interactup-streak-arena-v1';
const STREAK_CHANGE_EVENT = 'interactup-streak-arena-change';

const DEFAULT_STREAK_STATE: PersistedStreakState = {
  rankIndex: 2, // Start at Bronze 1 so user immediately sees rich progress
  currentStreak: 2,
  totalWins: 2,
  pausedOnLoss: false,
  recipientName: 'Aarav Sharma',
};

function readRawStreakStore(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(STREAK_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStreakStore(state: PersistedStreakState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage access failures
  }
  window.dispatchEvent(new Event(STREAK_CHANGE_EVENT));
}

function subscribeStreakStore(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STREAK_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener(STREAK_CHANGE_EVENT, onStoreChange);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(STREAK_CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', onStorage);
  };
}

function getServerStreakSnapshot(): string | null {
  return null;
}

function parseStreakState(raw: string | null): PersistedStreakState {
  if (!raw) return DEFAULT_STREAK_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedStreakState>;
    const rankIndex =
      typeof parsed.rankIndex === 'number' &&
      Number.isInteger(parsed.rankIndex) &&
      parsed.rankIndex >= 0 &&
      parsed.rankIndex < RANK_TIERS.length
        ? parsed.rankIndex
        : DEFAULT_STREAK_STATE.rankIndex;
    const currentStreak =
      typeof parsed.currentStreak === 'number' && parsed.currentStreak >= 0
        ? Math.floor(parsed.currentStreak)
        : DEFAULT_STREAK_STATE.currentStreak;
    const totalWins =
      typeof parsed.totalWins === 'number' && parsed.totalWins >= 0
        ? Math.floor(parsed.totalWins)
        : DEFAULT_STREAK_STATE.totalWins;
    const pausedOnLoss =
      typeof parsed.pausedOnLoss === 'boolean'
        ? parsed.pausedOnLoss
        : DEFAULT_STREAK_STATE.pausedOnLoss;
    const recipientName =
      typeof parsed.recipientName === 'string'
        ? parsed.recipientName.slice(0, 64)
        : DEFAULT_STREAK_STATE.recipientName;
    return {
      rankIndex,
      currentStreak,
      totalWins,
      pausedOnLoss,
      recipientName,
    };
  } catch {
    return DEFAULT_STREAK_STATE;
  }
}

export function StreakArenaTab() {
  const prefersReducedMotion = useSafeReducedMotion();
  const { playClick, playRankUp } = useSpatialExperience();
  const rawStoredStreak = useSyncExternalStore(
    subscribeStreakStore,
    readRawStreakStore,
    getServerStreakSnapshot
  );
  const persisted = useMemo(
    () => parseStreakState(rawStoredStreak),
    [rawStoredStreak]
  );
  const { rankIndex, currentStreak, totalWins, pausedOnLoss, recipientName } =
    persisted;
  const [copiedId, setCopiedId] = useState(false);
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [goldBurstId, setGoldBurstId] = useState<number | null>(null);
  const [promotionSignal, setPromotionSignal] = useState(0);
  const [shieldSignal, setShieldSignal] = useState(0);
  const [winBtnHovered, setWinBtnHovered] = useState(false);
  const burstTimerRef = useRef<number | null>(null);

  const [activityFeed, setActivityFeed] = useState<ActivityEntry[]>([
    {
      id: 1,
      type: 'win',
      headline: 'Promoted to Bronze 1 · Verified Speaker',
      detail:
        'Won 2 consecutive weekly speaking rounds. Rank locked with Pause-on-Loss protection.',
      timeLabel: 'Initial State',
    },
  ]);

  // 3D Tilt & Holographic Foil Motion Values
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 220, damping: 24, mass: 0.55 });
  const smoothY = useSpring(pointerY, { stiffness: 220, damping: 24, mass: 0.55 });

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [9, -9]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-11, 11]);
  const sheenX = useTransform(smoothX, [-0.5, 0.5], [10, 90]);
  const sheenY = useTransform(smoothY, [-0.5, 0.5], [10, 90]);
  const foilAngle = useTransform(smoothX, [-0.5, 0.5], [105, 138]);
  const foilPos = useTransform(smoothX, [-0.5, 0.5], [20, 80]);

  const holoSpotlight = useMotionTemplate`radial-gradient(380px circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.24), rgba(168,85,247,0.16) 28%, rgba(34,211,238,0.16) 52%, rgba(251,191,36,0.12) 72%, transparent 82%)`;
  const holoFoilBand = useMotionTemplate`linear-gradient(${foilAngle}deg, transparent ${foilPos}%, rgba(255,255,255,0.14) calc(${foilPos}% + 10%), rgba(103,232,249,0.2) calc(${foilPos}% + 16%), rgba(251,191,36,0.16) calc(${foilPos}% + 22%), transparent calc(${foilPos}% + 34%))`;

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  const currentTier = RANK_TIERS[rankIndex];
  const isMaxGoldTier = rankIndex === RANK_TIERS.length - 1;
  const progressPercent = Math.round(
    (rankIndex / (RANK_TIERS.length - 1)) * 100
  );
  const verificationId = generateVerificationId(currentTier, totalWins);

  const triggerGoldCelebration = () => {
    if (prefersReducedMotion) return;
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    setGoldBurstId(Date.now());
    burstTimerRef.current = window.setTimeout(() => {
      setGoldBurstId(null);
    }, 1500);
  };

  const pushActivity = (
    type: ActivityEntry['type'],
    headline: string,
    detail: string
  ) => {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setActivityFeed((prev) => [
      { id: Date.now() + Math.random(), type, headline, detail, timeLabel },
      ...prev.slice(0, 5),
    ]);
  };

  const handleWinMatch = () => {
    const nextWins = totalWins + 1;
    const nextStreak = currentStreak + 1;
    const nextRank = Math.min(rankIndex + 1, RANK_TIERS.length - 1);
    const nextTier = RANK_TIERS[nextRank];

    playRankUp();

    writeStreakStore({
      rankIndex: nextRank,
      currentStreak: nextStreak,
      totalWins: nextWins,
      pausedOnLoss: false,
      recipientName,
    });
    setPromotionSignal((n) => n + 1);

    if (nextRank === RANK_TIERS.length - 1) {
      triggerGoldCelebration();
    }

    if (rankIndex === RANK_TIERS.length - 1) {
      pushActivity(
        'win',
        `Defended ${nextTier.name} Crown (Streak ${nextStreak})`,
        `Already at maximum tier! Your Laureate credential ID stays active and verifiable on LinkedIn.`
      );
    } else {
      pushActivity(
        'win',
        `Promoted to ${nextTier.name} (${nextTier.title})`,
        `Streak extended to ${nextStreak}. New verifiable LinkedIn ID minted: ${generateVerificationId(
          nextTier,
          nextWins
        )}.`
      );
    }
  };

  const handleLoseMatch = () => {
    playClick();
    writeStreakStore({
      rankIndex,
      currentStreak: 0,
      totalWins,
      pausedOnLoss: true,
      recipientName,
    });
    setShieldSignal((n) => n + 1);
    pushActivity(
      'loss',
      `Pause-on-Loss Activated · ${currentTier.name} Protected`,
      `Your active streak paused at 0, but your ${currentTier.name} rank and verified certificate did NOT reset or demote.`
    );
  };

  const handleReset = () => {
    playClick();
    writeStreakStore({
      rankIndex: 0,
      currentStreak: 0,
      totalWins: 0,
      pausedOnLoss: false,
      recipientName,
    });
    setGoldBurstId(null);
    pushActivity(
      'reset',
      'Simulation Reset to Newcomer',
      'Click "Win Match" to test tier promotions and "Lose Match" to test Pause-on-Loss protection.'
    );
  };

  const handleCopyVerificationId = async () => {
    try {
      await navigator.clipboard.writeText(verificationId);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const canHoverPointer = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !canHoverPointer()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = (e.clientX - rect.left) / rect.width - 0.5;
    const normY = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(normX);
    pointerY.set(normY);
  };

  const handleCardMouseEnter = () => {
    if (!canHoverPointer()) return;
    setIsCardHovered(true);
  };

  const handleCardMouseLeave = () => {
    setIsCardHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  const beamGradientClass = pausedOnLoss
    ? 'from-amber-500 via-amber-400 to-yellow-300'
    : isMaxGoldTier
    ? 'from-[#7C3AED] via-amber-400 to-yellow-200'
    : 'from-[#7C3AED] via-[#A855F7] to-[#06B6D4]';

  return (
    <div className="space-y-6">
      {/* Pause-on-Loss Explainer & Interactive Simulator Controls */}
      <div className="surface-inner group relative flex flex-col justify-between gap-5 rounded-xl border border-slate-900/10 bg-slate-50/70 p-6 dark:border-white/[0.08] dark:bg-[#0A0A0F] lg:flex-row lg:items-center">
        <SpatialCornerBrackets
          tone={pausedOnLoss || isMaxGoldTier ? 'amber' : 'violet'}
          insetClass="inset-2"
        />
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
            <ShieldCheck className="h-4 w-4" />
            <ScrambleText
              text="Pause-on-Loss Rank Architecture · Verifiable LinkedIn IDs"
              trigger="inView"
            />
          </div>
          <h3 className="font-display mt-1.5 text-xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-2xl">
            Losing Never Resets Your Rank.
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
            Growth shouldn&apos;t punish you for taking tough debates. When you
            lose a round, your win streak simply pauses—your unlocked rank tier
            and verifiable InteractUp certificate stay permanently protected.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleWinMatch}
            onMouseEnter={() => setWinBtnHovered(true)}
            onMouseLeave={() => setWinBtnHovered(false)}
            className="btn-primary-specular inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <TrendingUp className="h-4 w-4" />
            <ScrambleText
              text="Win Match"
              trigger="hover"
              hovered={winBtnHovered}
              lockWidth
            />
          </button>

          <button
            type="button"
            onClick={handleLoseMatch}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-amber-500/45 bg-amber-500/10 px-5 py-2.5 text-sm font-semibold text-amber-800 transition-colors hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:text-amber-300"
          >
            <PauseCircle className="h-4 w-4" />
            <span>Lose Match</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-900/12 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-[#14141C] dark:text-slate-200 dark:hover:bg-white/[0.08]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Interactive Glowing Rank Ladder with Animated Connecting Progress Beam */}
      <div
        className={`surface-inner group relative overflow-hidden rounded-xl border p-6 transition-colors duration-300 ${
          pausedOnLoss
            ? 'border-amber-500/40 bg-amber-50/40 dark:border-amber-400/35 dark:bg-[#14110B]'
            : isMaxGoldTier
            ? 'border-amber-400/40 bg-white dark:border-amber-400/30 dark:bg-[#0F0E15]'
            : 'border-slate-900/10 bg-white dark:border-white/[0.08] dark:bg-[#0D0D13]'
        }`}
      >
        <SpatialCornerBrackets
          tone={pausedOnLoss || isMaxGoldTier ? 'amber' : 'violet'}
          insetClass="inset-2"
        />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-950 dark:text-white">
              <Trophy
                className={`h-4 w-4 ${
                  pausedOnLoss || isMaxGoldTier
                    ? 'text-amber-500 dark:text-amber-400'
                    : 'text-[#7C3AED] dark:text-[#06B6D4]'
                }`}
              />
              <span>Current Rank: {currentTier.name}</span>
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="inline-flex items-center gap-1.5 font-mono-tabular">
              <Flame
                className={`h-4 w-4 ${
                  currentStreak > 0
                    ? 'text-amber-500'
                    : 'text-slate-400 dark:text-slate-500'
                }`}
              />
              <span>Active Streak: {currentStreak}</span>
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            {pausedOnLoss ? (
              <motion.span
                initial={{ opacity: 0.7, scale: 0.98 }}
                animate={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: [0.75, 1, 0.75] }
                }
                transition={{
                  repeat: Infinity,
                  duration: 2.1,
                  ease: 'easeInOut',
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 font-mono-tabular text-[11px] font-bold text-amber-800 dark:border-amber-400/35 dark:text-amber-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Paused · Rank Protected</span>
              </motion.span>
            ) : (
              <span className="font-mono-tabular">
                Ladder Progress: {progressPercent}%
              </span>
            )}
          </div>

          <span
            className={`font-mono-tabular text-xs font-semibold ${
              pausedOnLoss || isMaxGoldTier
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-[#6D28D9] dark:text-[#67E8F9]'
            }`}
          >
            Tier {rankIndex + 1} / {RANK_TIERS.length}
          </span>
        </div>

        {/* Mobile Thin Progress Beam */}
        <div
          aria-hidden="true"
          className="relative mt-5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10 md:hidden"
        >
          <motion.div
            animate={{
              scaleX: Math.max(0.04, progressPercent / 100),
              opacity:
                pausedOnLoss && !prefersReducedMotion ? [0.6, 1, 0.6] : 1,
            }}
            transition={{
              scaleX: { type: 'spring', stiffness: 240, damping: 28 },
              opacity: pausedOnLoss
                ? { repeat: Infinity, duration: 2, ease: 'easeInOut' }
                : { duration: 0.25 },
            }}
            style={{ transformOrigin: 'left' }}
            className={`h-full w-full rounded-full bg-gradient-to-r ${beamGradientClass}`}
          />
        </div>

        {/* Horizontal Glowing Connecting Beam & 7 Tier Nodes */}
        <div className="relative mt-6 md:mt-7">
          {/* Desktop Beam Track */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[7%] right-[7%] top-[27px] hidden md:block"
          >
            {/* Base recessed rail */}
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/[0.08]" />

            {/* Soft blurred outer beam glow */}
            <motion.div
              animate={{
                scaleX: progressPercent / 100,
                opacity:
                  pausedOnLoss && !prefersReducedMotion
                    ? [0.35, 0.9, 0.35]
                    : 0.75,
              }}
              transition={{
                scaleX: { type: 'spring', stiffness: 220, damping: 26 },
                opacity: pausedOnLoss
                  ? { repeat: Infinity, duration: 2, ease: 'easeInOut' }
                  : { duration: 0.3 },
              }}
              style={{ transformOrigin: 'left' }}
              className={`absolute inset-0 -top-0.5 h-2.5 w-full rounded-full bg-gradient-to-r blur-[6px] ${beamGradientClass}`}
            />

            {/* Crisp luminous core beam */}
            <motion.div
              animate={{
                scaleX: progressPercent / 100,
                opacity:
                  pausedOnLoss && !prefersReducedMotion
                    ? [0.7, 1, 0.7]
                    : 1,
              }}
              transition={{
                scaleX: { type: 'spring', stiffness: 220, damping: 26 },
                opacity: pausedOnLoss
                  ? { repeat: Infinity, duration: 2, ease: 'easeInOut' }
                  : { duration: 0.3 },
              }}
              style={{ transformOrigin: 'left' }}
              className={`absolute inset-0 h-1.5 w-full rounded-full bg-gradient-to-r ${beamGradientClass}`}
            />
          </div>

          <div className="relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 md:grid-cols-7">
            {RANK_TIERS.map((tier, idx) => {
              const unlocked = idx <= rankIndex;
              const isCurrent = idx === rankIndex;
              const isGoldNode = idx === RANK_TIERS.length - 1;

              return (
                <button
                  key={tier.code}
                  type="button"
                  onClick={() => {
                    playClick();
                    writeStreakStore({
                      rankIndex: idx,
                      currentStreak,
                      totalWins,
                      pausedOnLoss: false,
                      recipientName,
                    });
                    pushActivity(
                      'win',
                      `Previewing ${tier.name} Tier`,
                      `Inspecting ${tier.title} certificate preview and credential ID format.`
                    );
                  }}
                  className={`group relative flex min-h-[84px] flex-col items-center justify-center rounded-2xl border p-2.5 text-center transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] md:border-transparent md:p-2 ${
                    isCurrent
                      ? pausedOnLoss
                        ? 'border-amber-500/35 bg-amber-500/[0.08] dark:border-amber-400/30 dark:bg-amber-400/[0.07]'
                        : isGoldNode
                        ? 'border-amber-500/35 bg-amber-500/[0.08] dark:border-amber-400/30 dark:bg-amber-400/[0.06]'
                        : 'border-[#6D28D9]/30 bg-[#6D28D9]/[0.06] dark:border-[#06B6D4]/30 dark:bg-white/[0.04]'
                      : 'border-slate-200/70 hover:bg-slate-50 dark:border-white/[0.06] dark:hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="relative flex h-12 w-12 items-center justify-center">
                    {/* Gold 1 Node Micro-Celebration Pulse */}
                    <AnimatePresence>
                      {isGoldNode && goldBurstId !== null && (
                        <motion.span
                          key={goldBurstId}
                          initial={{ scale: 0.7, opacity: 0.95 }}
                          animate={{ scale: 2.4, opacity: 0 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                          className="pointer-events-none absolute inset-0 rounded-full border-2 border-amber-400 bg-amber-400/25"
                        />
                      )}
                    </AnimatePresence>

                    {isCurrent && (
                      <motion.span
                        layoutId="rank-node-aura"
                        animate={
                          pausedOnLoss && !prefersReducedMotion
                            ? {
                                scale: [1, 1.32, 1],
                                opacity: [0.45, 0.95, 0.45],
                              }
                            : { scale: 1, opacity: 0.75 }
                        }
                        transition={
                          pausedOnLoss
                            ? {
                                repeat: Infinity,
                                duration: 2,
                                ease: 'easeInOut',
                              }
                            : { type: 'spring', stiffness: 320, damping: 28 }
                        }
                        className={`absolute -inset-2 rounded-full blur-md ${
                          pausedOnLoss
                            ? 'bg-amber-400/65'
                            : isGoldNode
                            ? 'bg-amber-400/60'
                            : 'bg-[#7C3AED]/50 dark:bg-[#06B6D4]/50'
                        }`}
                      />
                    )}

                    <MetallicRankMedal3D
                      tier={resolveMedalTier(tier.name)}
                      label={tier.name}
                      code={tier.code}
                      unlocked={unlocked}
                      isCurrent={isCurrent}
                      pausedOnLoss={pausedOnLoss}
                      size="sm"
                    />
                  </div>

                  <span
                    className={`mt-2.5 text-xs font-bold leading-tight ${
                      isCurrent
                        ? pausedOnLoss
                          ? 'text-amber-700 dark:text-amber-300'
                          : 'text-slate-950 dark:text-white'
                        : unlocked
                        ? 'text-slate-700 dark:text-slate-200'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {tier.shortLabel}
                  </span>
                  <span className="mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    {tier.isMax ? 'Max Tier' : tier.code}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Primary Showcase: Interactive 3D Machined Rank Medallion + 3D Holographic Certificate */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Three.js 3D Machined Rank Medallion */}
        <div className="lg:col-span-5">
          <RankMedallion3D
            tier={resolveMedalTier(currentTier.name)}
            tierName={currentTier.name}
            tierCode={currentTier.code}
            tierTitle={currentTier.title}
            rankIndex={rankIndex}
            pausedOnLoss={pausedOnLoss}
            promotionSignal={promotionSignal}
            shieldSignal={shieldSignal}
          />
        </div>

        {/* 3D Tilt-on-Hover Holographic Verified Certificate */}
        <div className="relative lg:col-span-7 [perspective:1100px]">
          {/* Micro-Celebration Particle Burst on reaching Gold 1 */}
          <AnimatePresence>
            {goldBurstId !== null && (
              <div
                key={goldBurstId}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-visible"
              >
                <motion.div
                  initial={{ opacity: 0.65, scale: 0.6 }}
                  animate={{ opacity: 0, scale: 1.45 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute h-64 w-64 rounded-full bg-amber-400/25 blur-3xl"
                />
                {CELEBRATION_SPARKS.map((spark) => (
                  <motion.span
                    key={spark.id}
                    initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                    animate={{
                      x: spark.x * 1.9,
                      y: spark.y * 1.45,
                      scale: [0.4, 1.2, 0],
                      opacity: [1, 1, 0],
                    }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: 1.05,
                      delay: spark.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{
                      width: spark.size,
                      height: spark.size,
                      backgroundColor: spark.color,
                      boxShadow: `0 0 10px ${spark.color}`,
                    }}
                    className="absolute rounded-full"
                  />
                ))}
              </div>
            )}
          </AnimatePresence>

          <motion.div
            onMouseMove={handleCardMouseMove}
            onMouseEnter={handleCardMouseEnter}
            onMouseLeave={handleCardMouseLeave}
            onTouchStart={handleCardMouseLeave}
            style={
              prefersReducedMotion
                ? undefined
                : {
                    rotateX,
                    rotateY,
                    transformStyle: 'preserve-3d',
                  }
            }
            className={`preserve-3d group relative h-full rounded-2xl border p-6 text-white transition-shadow duration-300 sm:p-8 ${
              isMaxGoldTier
                ? 'border-amber-300/45 bg-gradient-to-br from-[#19140A] via-[#15121F] to-[#0C121D] shadow-[inset_0_1px_1px_rgba(253,230,138,0.3),inset_0_-1px_2px_rgba(0,0,0,0.5),0_26px_60px_-24px_rgba(245,158,11,0.35)]'
                : pausedOnLoss
                ? 'border-amber-400/40 bg-gradient-to-br from-[#171310] via-[#131320] to-[#0A111A] shadow-[inset_0_1px_1px_rgba(251,191,36,0.22),inset_0_-1px_2px_rgba(0,0,0,0.5),0_24px_54px_-24px_rgba(245,158,11,0.28)]'
                : 'border-white/15 bg-gradient-to-br from-[#0F1022] via-[#131322] to-[#09131E] shadow-[inset_0_1px_1px_rgba(255,255,255,0.18),inset_0_-1px_2px_rgba(0,0,0,0.5),0_26px_58px_-24px_rgba(124,58,237,0.38)]'
            }`}
          >
            {/* Clipped background surface layer so preserve-3d Z-planes float freely above */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
            >
              {/* Dynamic Cursor-Tracking Holographic Foil Sheen Layers */}
              <motion.div
                style={{ background: holoSpotlight }}
                animate={{ opacity: isCardHovered ? 1 : 0.25 }}
                transition={{ duration: 0.25 }}
                className="absolute inset-0 z-10 mix-blend-screen"
              />
              <motion.div
                style={{ background: holoFoilBand }}
                animate={{ opacity: isCardHovered ? 0.95 : 0.35 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 z-10"
              />

              {/* Subtle Fine Guilloche / Specular Rim Pattern */}
              <div className="absolute inset-2.5 z-10 rounded-xl border border-white/[0.07]" />

              {/* Ambient Corner Depth Blooms */}
              <div
                className={`absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[90px] transition-colors duration-500 ${
                  isMaxGoldTier
                    ? 'bg-amber-400/24'
                    : pausedOnLoss
                    ? 'bg-amber-500/20'
                    : 'bg-[#7C3AED]/22'
                }`}
              />
              <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#06B6D4]/16 blur-[85px]" />
            </div>

            <div className="preserve-3d relative z-20 flex h-full flex-col justify-between">
              <div className="preserve-3d flex flex-wrap items-center justify-between gap-3">
                <div className="preserve-3d flex items-center gap-3.5">
                  <div
                    className={`depth-z-44 flex h-12 w-12 items-center justify-center rounded-xl border shadow-lg ${
                      isMaxGoldTier
                        ? 'border-amber-300/50 bg-amber-400/20 text-amber-200'
                        : pausedOnLoss
                        ? 'border-amber-400/45 bg-amber-500/15 text-amber-300'
                        : 'border-cyan-400/35 bg-[#7C3AED]/20 text-[#67E8F9]'
                    }`}
                  >
                    <Award className="h-6 w-6" strokeWidth={1.75} />
                  </div>
                  <div className="depth-z-28">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#67E8F9]">
                      <span>Verified InteractUp Certificate</span>
                      {isMaxGoldTier && (
                        <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                      )}
                    </p>
                    <p className="text-xs text-[#A1A1AA]">
                      Paired with Minted 3D Medallion · Hover Card for Foil Depth
                    </p>
                  </div>
                </div>

                <span
                  className={`depth-z-36 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono-tabular text-[11px] font-semibold ${
                    pausedOnLoss
                      ? 'border-amber-400/40 bg-amber-500/15 text-amber-300'
                      : isMaxGoldTier
                      ? 'border-amber-300/45 bg-amber-400/15 text-amber-200'
                      : 'border-emerald-400/35 bg-emerald-500/12 text-emerald-300'
                  }`}
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <ScrambleText
                    text={
                      pausedOnLoss
                        ? 'Rank Locked & Protected'
                        : isMaxGoldTier
                        ? 'Gold 1 Laureate'
                        : 'Active Credential'
                    }
                    trigger="change"
                  />
                </span>
              </div>

              <div className="depth-z-28 mt-7">
                <label
                  htmlFor="cert-recipient-name"
                  className="text-[11px] font-medium text-[#A1A1AA]"
                >
                  Awarded To (Click to personalize preview)
                </label>
                <input
                  id="cert-recipient-name"
                  type="text"
                  value={recipientName}
                  onChange={(e) =>
                    writeStreakStore({
                      rankIndex,
                      currentStreak,
                      totalWins,
                      pausedOnLoss,
                      recipientName: e.target.value,
                    })
                  }
                  className="font-display mt-1 block w-full border-b border-white/15 bg-transparent pb-1.5 text-2xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white focus:border-[#06B6D4] focus:outline-none sm:text-3xl"
                />
              </div>

              <div className="depth-z-28 mt-5 flex flex-wrap items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs text-[#A1A1AA]">Unlocked Rank Tier</p>
                  <p className="font-display mt-0.5 text-xl font-bold text-white">
                    {currentTier.name} — {currentTier.title}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs text-[#A1A1AA]">Matches Won</p>
                  <p
                    className={`font-mono-tabular mt-0.5 text-lg font-bold ${
                      isMaxGoldTier ? 'text-amber-300' : 'text-[#67E8F9]'
                    }`}
                  >
                    {totalWins} Verified Rounds
                  </p>
                </div>
              </div>

              {/* Verifiable Database ID Bar */}
              <div className="depth-z-20 mt-7 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-black/45 px-4 py-3 backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
                    LinkedIn Verifiable Database ID
                  </p>
                  <p className="font-mono-tabular mt-0.5 text-sm font-semibold tracking-wide text-white">
                    {verificationId}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCopyVerificationId}
                  className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20"
                >
                  {copiedId ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied ID</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy ID</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </div>

      </div>

      {/* Real-Time Simulation Activity Feed */}
      <div className="surface-inner flex flex-col rounded-xl border border-slate-900/10 bg-slate-50/70 p-5 dark:border-white/[0.08] dark:bg-[#0A0A0F]">
        <div className="flex items-center justify-between border-b border-slate-900/8 pb-3 dark:border-white/[0.08]">
          <h4 className="font-display text-sm font-bold text-slate-950 dark:text-white">
            Simulation Activity Feed
          </h4>
          <span className="font-mono-tabular text-[11px] text-slate-500 dark:text-[#A1A1AA]">
            {activityFeed.length} events
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {activityFeed.map((entry) => (
            <motion.div
              key={entry.id}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl border border-slate-900/8 bg-white p-3.5 dark:border-white/[0.06] dark:bg-[#111116]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                  {entry.type === 'win' ? (
                    <TrendingUp className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : entry.type === 'loss' ? (
                    <PauseCircle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  )}
                  <span>{entry.headline}</span>
                </span>
                <span className="font-mono-tabular shrink-0 text-[10px] text-slate-400">
                  {entry.timeLabel}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                {entry.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
