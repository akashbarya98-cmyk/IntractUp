'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Building2,
  ChevronDown,
  ChevronUp,
  HeartHandshake,
  Mic,
  Rocket,
  Sparkles,
} from 'lucide-react';
import {
  NEURAL_INTENT_ORDER,
  NEURAL_INTENTS,
  type NeuralIntentId,
  type NeuralIntentJumpTarget,
} from '@/lib/neural-intent-data';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { useSpecularGlass } from '@/hooks/use-specular-glass';
import { ScrambleText } from '@/components/ui/ScrambleText';

interface NeuralIntentBarProps {
  onSelectIntent: (intent: NeuralIntentId) => void;
  onExecuteJump: (target: NeuralIntentJumpTarget) => void;
  /** 'inline' renders below Hero on <xl viewports; 'docked' pins cleanly at bottom-center on xl+ */
  placement: 'inline' | 'docked';
}

const INTENT_ICONS: Record<
  NeuralIntentId,
  React.ComponentType<{ className?: string }>
> = {
  orator: Mic,
  builder: Rocket,
  wellness: HeartHandshake,
  dean: Building2,
};

const PILL_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
};

export function NeuralIntentBar({
  onSelectIntent,
  onExecuteJump,
  placement,
}: NeuralIntentBarProps) {
  const { neuralIntent, playClick } = useSpatialExperience();
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const glassHandlers = useSpecularGlass<HTMLDivElement>();

  const activeConfig = NEURAL_INTENTS[neuralIntent];
  const isDocked = placement === 'docked';

  const handleIntentClick = (intentId: NeuralIntentId) => {
    if (intentId === neuralIntent && intentId !== 'dean') {
      playClick();
      onExecuteJump(NEURAL_INTENTS[intentId].recommendedTarget);
      return;
    }
    onSelectIntent(intentId);
  };

  const handleRecommendedClick = () => {
    playClick();
    onExecuteJump(activeConfig.recommendedTarget);
  };

  if (isDocked) {
    return (
      <div
        aria-label="Neural Intent OS Dock"
        className="pointer-events-none fixed bottom-5 left-1/2 z-[55] hidden -translate-x-1/2 flex-col items-center xl:flex"
      >
        <AnimatePresence mode="wait" initial={false}>
          {dockCollapsed ? (
            <motion.button
              key="neural-dock-collapsed"
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.18 }}
              onClick={() => {
                playClick();
                setDockCollapsed(false);
              }}
              className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2.5 rounded-full border border-slate-300/80 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-900 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.3)] backdrop-blur-2xl saturate-150 transition-colors hover:border-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/15 dark:bg-[#0D0E16]/90 dark:text-white dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.85)]"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${activeConfig.hudDotClass}`}
              />
              <span className="font-mono-tabular text-[11px] font-bold tracking-[0.08em]">
                INTENT: {activeConfig.code}
              </span>
              <ChevronUp className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
            </motion.button>
          ) : (
            <motion.div
              key="neural-dock-expanded"
              {...glassHandlers}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="glass-refraction pointer-events-auto relative flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/88 p-1.5 pl-2.5 shadow-[0_22px_54px_-16px_rgba(15,23,42,0.32),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl saturate-150 dark:border-white/[0.13] dark:bg-[#0B0C14]/88 dark:shadow-[0_26px_64px_-16px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.12)]"
            >
              <div aria-hidden="true" className="glass-refraction-sheen" />

              {/* Compact OS Persona Segmented Switcher */}
              <div
                role="radiogroup"
                aria-label="Neural Intent Persona Mode"
                className="relative z-10 flex items-center gap-1 rounded-full bg-slate-100/90 p-1 dark:bg-white/[0.04]"
              >
                {NEURAL_INTENT_ORDER.map((id) => {
                  const item = NEURAL_INTENTS[id];
                  const Icon = INTENT_ICONS[id];
                  const isActive = neuralIntent === id;

                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => handleIntentClick(id)}
                      title={`${item.code} — ${item.shortSubtitle}`}
                      className={`relative flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 font-mono-tabular text-[11px] font-bold tracking-[0.06em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                        isActive
                          ? id === 'dean'
                            ? 'text-slate-950'
                            : 'text-white'
                          : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="neural-intent-dock-pill"
                          transition={PILL_SPRING}
                          className={`absolute inset-0 rounded-full ${item.pillActiveClass}`}
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                      <span className="relative z-10">{item.code}</span>
                    </button>
                  );
                })}
              </div>

              {/* Hairline Divider */}
              <span
                aria-hidden="true"
                className="relative z-10 h-5 w-px shrink-0 bg-slate-200 dark:bg-white/12"
              />

              {/* Compact Recommended Next Action Telemetry Chip */}
              <button
                type="button"
                onClick={handleRecommendedClick}
                className="group relative z-10 inline-flex min-h-[36px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-slate-200/85 bg-slate-50/90 px-3 py-1.5 text-xs font-semibold text-slate-900 transition-colors hover:border-slate-300 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-white/20 dark:hover:bg-white/[0.09]"
              >
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${activeConfig.hudDotClass}`}
                />
                <span className="hidden font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 2xl:inline">
                  Next:
                </span>
                <ScrambleText
                  text={activeConfig.recommendedActionLabel}
                  trigger="change"
                  className="max-w-[168px] truncate text-[11px] font-bold"
                />
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-950 dark:text-slate-400 dark:group-hover:text-white" />
              </button>

              {/* Collapse Toggle */}
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setDockCollapsed(true);
                }}
                aria-label="Minimize Neural Intent Bar"
                title="Minimize Neural Intent Bar"
                className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Inline placement right below the Hero for mobile, tablet, and <1280px viewports
  return (
    <section
      aria-label="Neural Intent Persona Selector"
      className="relative z-20 mx-auto -mt-4 mb-10 max-w-7xl px-4 sm:px-6 lg:px-8 xl:hidden"
    >
      <div
        {...glassHandlers}
        className="glass-refraction relative overflow-hidden rounded-2xl border border-slate-200/85 bg-white/88 p-3.5 shadow-[0_18px_42px_-16px_rgba(15,23,42,0.18)] backdrop-blur-xl saturate-150 dark:border-white/[0.1] dark:bg-[#0D0E16]/86 dark:shadow-[0_22px_48px_-16px_rgba(0,0,0,0.75)] sm:p-4"
      >
        <div aria-hidden="true" className="glass-refraction-sheen" />

        <div className="relative z-10 flex flex-col gap-3">
          {/* Top Row: Adaptive Persona Title + Spectrum Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full ${activeConfig.hudDotClass}`}
              />
              <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-[0.12em] text-slate-900 dark:text-white">
                Neural Intent OS
              </span>
              <span
                aria-hidden="true"
                className="text-slate-300 dark:text-white/20"
              >
                ·
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                {activeConfig.shortSubtitle}
              </span>
            </div>
            <span className="hidden items-center gap-1.5 font-mono-tabular text-[10px] font-semibold text-slate-500 dark:text-slate-400 sm:inline-flex">
              <Sparkles className="h-3 w-3" />
              <span>{activeConfig.lightingSummary}</span>
            </span>
          </div>

          {/* 4 Live Persona Mode Buttons */}
          <div
            role="radiogroup"
            aria-label="Select visitor persona mode"
            className="grid grid-cols-2 gap-1.5 sm:grid-cols-4"
          >
            {NEURAL_INTENT_ORDER.map((id) => {
              const item = NEURAL_INTENTS[id];
              const Icon = INTENT_ICONS[id];
              const isActive = neuralIntent === id;

              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => handleIntentClick(id)}
                  className={`relative flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-3 py-2 font-mono-tabular text-xs font-bold tracking-[0.04em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                    isActive
                      ? id === 'dean'
                        ? 'border-transparent text-slate-950'
                        : 'border-transparent text-white'
                      : 'border-slate-200/80 bg-slate-50/85 text-slate-700 hover:border-slate-300 hover:text-slate-950 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-white/15 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="neural-intent-inline-pill"
                      transition={PILL_SPRING}
                      className={`absolute inset-0 rounded-xl ${item.pillActiveClass}`}
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                  <span className="relative z-10">{item.code}</span>
                </button>
              );
            })}
          </div>

          {/* Recommended Next Action Telemetry Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/75 pt-2.5 dark:border-white/[0.08]">
            <div className="min-w-0 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Spotlighting:{' '}
              </span>
              <span className="font-medium">
                {activeConfig.spotlightModules.join(' · ')}
              </span>
            </div>

            <button
              type="button"
              onClick={handleRecommendedClick}
              className="group inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-300/80 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-950 transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/15 dark:bg-white/[0.07] dark:text-white dark:hover:bg-white/[0.12]"
            >
              <span>{activeConfig.recommendedActionLabel}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
