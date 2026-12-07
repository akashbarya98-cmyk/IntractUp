'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Compass,
  MessageCircle,
  Radio,
  Users,
} from 'lucide-react';
import heroFluencyImg from '@/src/assets/images/hero_fluency_session_1796350929755.jpg';
import { FLUENCY_COHORTS, RegistrationTarget } from '@/lib/interactup-data';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { XrayNodeTag } from '@/components/ui/XrayNodeTag';
import { useSpecularGlass } from '@/hooks/use-specular-glass';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { NEURAL_INTENTS } from '@/lib/neural-intent-data';

interface HeroSectionProps {
  onFindCircle: () => void;
  onOpenRegistration: (target: RegistrationTarget) => void;
}

const HEADLINE_FIRST_WORDS = "YOU DON'T HAVE TO BE GREAT TO START,".split(' ');
const HEADLINE_SECOND_WORDS = 'BUT YOU HAVE TO START TO BE GREAT.'.split(' ');

const TAB_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
};

const WORD_REVEAL_EASE = [0.16, 1, 0.3, 1] as const;

export function HeroSection({
  onFindCircle,
  onOpenRegistration,
}: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useSafeReducedMotion();
  const { neuralIntent } = useSpatialExperience();
  const isOratorFocus = neuralIntent === 'orator';
  const spotlightGlassHandlers = useSpecularGlass<HTMLDivElement>();
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const primaryOrbY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 92]
  );
  const secondaryOrbY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -56]
  );

  const [selectedCohortId, setSelectedCohortId] = useState(
    FLUENCY_COHORTS[0].id
  );
  const [findCircleHovered, setFindCircleHovered] = useState(false);
  const selectedCohort =
    FLUENCY_COHORTS.find((c) => c.id === selectedCohortId) ??
    FLUENCY_COHORTS[0];

  const filledPercentage = Math.round(
    ((selectedCohort.totalSeats - selectedCohort.seatsLeft) /
      selectedCohort.totalSeats) *
      100
  );

  const handleOpenWhatsAppCommunity = () => {
    onOpenRegistration({
      id: 'official-whatsapp',
      title: 'InteractUp Official WhatsApp Community',
      category: 'community',
      subtitle: 'Instant access to 14+ active clubs, fluency cohorts & debate alerts',
      defaultNote: 'Requesting invite to the Official InteractUp WhatsApp Community',
    });
  };

  const handleReserveFluencySeat = () => {
    onOpenRegistration({
      id: `fluency-${selectedCohort.id}`,
      title: "Mrs. Shweta Shukla's Small-Group Fluency Session",
      category: 'fluency',
      subtitle: `${selectedCohort.label} (${selectedCohort.schedule}) · 100% Free`,
      defaultNote: `Batch selected: ${selectedCohort.label} (${selectedCohort.schedule})`,
    });
  };

  return (
    <section
      id="lounge"
      ref={heroRef}
      className="relative overflow-hidden pb-16 pt-12 sm:pb-20 sm:pt-16 lg:pb-24 lg:pt-20"
    >
      {/* Restrained ambient architectural accents framing the persistent 3D Chromatic Glass & Titanium Stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="bg-architectural-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_top,black_18%,transparent_68%)]" />
        <motion.div
          style={{ y: primaryOrbY }}
          className="absolute left-1/2 top-[-160px] h-[440px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.12),rgba(6,182,212,0.06)_45%,transparent_72%)] blur-[64px] will-change-transform dark:bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.18),rgba(6,182,212,0.09)_48%,transparent_74%)]"
        />
        <motion.div
          style={{ y: secondaryOrbY }}
          className="absolute right-[8%] top-[18%] h-[280px] w-[400px] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.1),transparent_70%)] blur-[68px] will-change-transform dark:bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.14),transparent_72%)]"
        />

        {/* Subtle 3D Perspective Floor Grid Horizon anchored cleanly to the bottom of Hero */}
        <div className="hero-perspective-floor-mask absolute inset-x-0 bottom-0 h-[220px] overflow-hidden opacity-75 sm:h-[280px] lg:h-[310px]">
          <div className="hero-perspective-grid-plane absolute -inset-x-[25%] bottom-[-24%] h-[360px] sm:h-[420px]" />
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-10">
          {/* Primary Hero Copy Column */}
          <div className="flex flex-col justify-center lg:col-span-7">
            {/* Live status pill requested by user */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: WORD_REVEAL_EASE }}
              className="mb-6 inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-slate-900/10 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm dark:border-white/10 dark:bg-[#111116]/95 dark:text-slate-200 sm:px-4 sm:text-sm"
            >
              <Radio className="h-3.5 w-3.5 shrink-0 text-[#0891B2] dark:text-[#06B6D4]" />
              <ScrambleText
                text="14+ Active Initiatives"
                trigger="inView"
                className="font-mono-tabular tracking-tight"
              />
              <span aria-hidden="true" className="text-slate-400 dark:text-slate-500">
                ·
              </span>
              <ScrambleText
                text="5,000+ Student Builders Online"
                trigger="inView"
                className="font-mono-tabular tracking-tight text-slate-900 dark:text-white"
              />
            </motion.div>

            {/* Kinetic Display Headline — Staggered Word-Reveal */}
            <h1 className="font-display max-w-3xl break-words text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-5xl lg:text-6xl xl:text-[3.65rem]">
              <span className="sr-only">
                YOU DON&apos;T HAVE TO BE GREAT TO START, BUT YOU HAVE TO START TO BE GREAT.
              </span>
              <span aria-hidden="true" className="block">
                {HEADLINE_FIRST_WORDS.map((word, idx) => (
                  <span
                    key={`h1-l1-${idx}`}
                    className="mr-[0.26em] inline-block overflow-hidden pb-[0.06em] align-bottom"
                  >
                    <motion.span
                      initial={{ opacity: 0, y: '105%' }}
                      animate={{ opacity: 1, y: '0%' }}
                      transition={{
                        duration: 0.48,
                        delay: 0.05 + idx * 0.038,
                        ease: WORD_REVEAL_EASE,
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
              <span aria-hidden="true" className="mt-1 block">
                {HEADLINE_SECOND_WORDS.map((word, idx) => (
                  <span
                    key={`h1-l2-${idx}`}
                    className="mr-[0.26em] inline-block overflow-hidden pb-[0.08em] align-bottom"
                  >
                    <motion.span
                      initial={{ opacity: 0, y: '105%' }}
                      animate={{ opacity: 1, y: '0%' }}
                      transition={{
                        duration: 0.5,
                        delay: 0.05 + (HEADLINE_FIRST_WORDS.length + idx) * 0.038,
                        ease: WORD_REVEAL_EASE,
                      }}
                      className="inline-block bg-gradient-to-r from-[#6D28D9] via-[#7C3AED] to-[#0891B2] bg-clip-text text-transparent dark:from-[#A78BFA] dark:via-[#7C3AED] dark:to-[#06B6D4]"
                    >
                      {word}
                    </motion.span>
                  </span>
                ))}
              </span>
            </h1>

            {/* Subheadline */}
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.48,
                delay: 0.52,
                ease: WORD_REVEAL_EASE,
              }}
              className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-lg"
            >
              Conquer stage fear, master public speaking, join supportive mental
              wellness circles, and build lifelong friendships across India&apos;s
              colleges—all inside a{' '}
              <span className="font-semibold text-slate-950 dark:text-white">
                100% free student community
              </span>{' '}
              with zero ego and real mentors.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.48,
                delay: 0.62,
                ease: WORD_REVEAL_EASE,
              }}
              className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <button
                type="button"
                onClick={onFindCircle}
                onMouseEnter={() => setFindCircleHovered(true)}
                onMouseLeave={() => setFindCircleHovered(false)}
                className="btn-primary-specular group inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#6D28D9] px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9] dark:focus-visible:ring-offset-[#07070A] sm:w-auto sm:text-base"
              >
                <Compass className="h-4 w-4 shrink-0" />
                <ScrambleText
                  text="Find Your Circle"
                  trigger="hover"
                  hovered={findCircleHovered}
                  lockWidth
                />
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={handleOpenWhatsAppCommunity}
                className="surface-inner inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-slate-200/90 bg-white px-6 py-3 text-sm font-semibold text-[#0F172A] transition-all duration-200 hover:border-[#0891B2]/55 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] dark:border-white/[0.08] dark:bg-[#111116] dark:text-white dark:hover:border-[#06B6D4]/50 dark:hover:bg-[#17171F] sm:w-auto sm:text-base"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-[#0891B2] dark:text-[#06B6D4]" />
                <span>Join Official WhatsApp</span>
              </button>
            </motion.div>

            {/* Unboxed Metadata Credibility Line */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.72, ease: WORD_REVEAL_EASE }}
              className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-slate-500 dark:text-[#A1A1AA] sm:text-sm"
            >
              <span>100% Free Forever</span>
              <span aria-hidden="true">·</span>
              <span>Weekly Certified Fluency Batches</span>
              <span aria-hidden="true">·</span>
              <span>45+ Campuses Pan-India</span>
            </motion.div>
          </div>

          {/* Interactive Spotlight Card: Mrs. Shweta Shukla's Fluency Sessions */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: 260,
              damping: 26,
              delay: 0.28,
            }}
            className="flex flex-col lg:col-span-5"
          >
            <div
              {...spotlightGlassHandlers}
              className={`surface-elevated glass-refraction group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-white/88 backdrop-blur-xl saturate-150 transition-all duration-300 dark:bg-[#111116]/82 ${
                isOratorFocus
                  ? NEURAL_INTENTS.orator.spotlightRingClass
                  : 'border-slate-200/80 dark:border-white/[0.09]'
              }`}
            >
              <div aria-hidden="true" className="glass-refraction-sheen" />
              <XrayNodeTag
                label="NODE_01 // Z-DEPTH: +24px"
                className={isOratorFocus ? 'left-3 right-auto top-3' : 'right-3 top-3'}
              />
              {/* Top Editorial Visual Header */}
              <div className="relative h-56 w-full overflow-hidden bg-gradient-to-br from-[#181824] via-[#111116] to-[#0B1220] sm:h-64">
                <Image
                  src={heroFluencyImg}
                  alt="Mrs. Shweta Shukla leading an intimate small-group fluency coaching session with college students"
                  fill
                  priority
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07070A]/90 via-[#07070A]/25 to-transparent" />
                <div
                  aria-hidden="true"
                  className="glass-header-holo-grid glass-header-holo-grid-dark"
                />
                {isOratorFocus && (
                  <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/50 bg-[#07070A]/75 px-3 py-1 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] text-[#67E8F9] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]" />
                    <span>ORATOR FOCUS</span>
                  </div>
                )}
                <div className="absolute bottom-4 left-5 right-5 z-10 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#67E8F9]">
                      Featured Weekly Chapter · Live Small-Group
                    </p>
                    <h2 className="font-display mt-0.5 text-lg font-bold leading-snug text-white sm:text-xl">
                      Mrs. Shweta Shukla&apos;s Fluency Sessions
                    </h2>
                  </div>
                </div>
              </div>

              {/* Interactive Slot Selector & Live Seat Indicator */}
              <div className="relative z-10 flex flex-1 flex-col justify-between p-5 sm:p-6">
                <div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    Step into a judgement-free 12-student room to sharpen spoken
                    fluency, structure impromptu thoughts, and replace stage
                    nerves with calm authority.
                  </p>

                  {/* Cohort Switcher (Interactive Segmented Tabs with layoutId spring) */}
                  <div
                    role="tablist"
                    aria-label="Select upcoming fluency batch"
                    className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-[#07070A]"
                  >
                    {FLUENCY_COHORTS.map((cohort) => {
                      const active = cohort.id === selectedCohort.id;
                      return (
                        <button
                          key={cohort.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSelectedCohortId(cohort.id)}
                          className={`relative min-h-[44px] whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                            active
                              ? 'text-slate-950 dark:text-white'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="hero-fluency-cohort-pill"
                              transition={TAB_SPRING}
                              className="surface-inner absolute inset-0 rounded-xl bg-white shadow-sm dark:bg-[#191922]"
                            />
                          )}
                          <span className="relative z-10">{cohort.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Live Slot Availability Bar */}
                  <div className="mt-5 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
                        <CalendarClock className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                        <span>{selectedCohort.schedule}</span>
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#0E7490] dark:text-[#67E8F9]">
                        {selectedCohort.seatsLeft} of {selectedCohort.totalSeats}{' '}
                        seats left
                      </span>
                    </div>

                    <div
                      className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10"
                      role="progressbar"
                      aria-valuenow={filledPercentage}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Cohort seat capacity"
                    >
                      <motion.div
                        key={selectedCohort.id}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: filledPercentage / 100 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: 'left' }}
                        className="h-full w-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]"
                      />
                    </div>

                    <div className="flex items-center justify-between pt-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" />
                        <span>Max 12 speakers per batch</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Certified · Free</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <button
                  type="button"
                  onClick={handleReserveFluencySeat}
                  className="mt-6 flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#7C3AED]/30 bg-[#7C3AED]/10 px-4 py-2.5 text-sm font-semibold text-[#6D28D9] transition-all duration-200 hover:border-[#7C3AED] hover:bg-[#7C3AED] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:border-[#7C3AED]/40 dark:bg-[#7C3AED]/15 dark:text-[#C4B5FD] dark:hover:bg-[#7C3AED] dark:hover:text-white"
                >
                  <span>Reserve Seat for {selectedCohort.label}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
