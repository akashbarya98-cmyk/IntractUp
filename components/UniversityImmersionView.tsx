'use client';

import React, { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import {
  motion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calculator,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import delhiHeroImg from '@/src/assets/images/immersion_delhi_hero_1796355103808.jpg';
import { EXECUTIVE_QUICK_SPECS } from '@/lib/immersion-data';
import { ImmersionCurriculumSections } from '@/components/immersion/ImmersionCurriculumSections';
import { ImmersionExperienceAndBudget } from '@/components/immersion/ImmersionExperienceAndBudget';
import { ProposalModal } from '@/components/immersion/ProposalModal';
import { SectionDivider } from '@/components/ui/SectionDivider';
import { ScrambleText } from '@/components/ui/ScrambleText';

const DelhiHubWireframe3D = dynamic(
  () =>
    import('@/components/immersion/DelhiHubWireframe3D').then(
      (mod) => mod.DelhiHubWireframe3D
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] w-full rounded-2xl border border-amber-400/20 bg-[#0A0C1D]/90" />
    ),
  }
);

interface UniversityImmersionViewProps {
  onBackToCommunity: () => void;
}

const IMMERSION_HEADLINE_BASE = ['Where', 'academic', 'theory', 'meets'];
const IMMERSION_HEADLINE_ACCENT = ['real-world', 'execution.'];
const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function UniversityImmersionView({
  onBackToCommunity,
}: UniversityImmersionViewProps) {
  const heroStageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useSafeReducedMotion();
  const { scrollYProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });
  const ambientOrbY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 88]
  );

  const [cohortSize, setCohortSize] = useState(40);
  const [durationDays, setDurationDays] = useState(3);
  const [proposalOpen, setProposalOpen] = useState(false);
  const [partnerHovered, setPartnerHovered] = useState(false);

  const handleScrollToEstimator = () => {
    const el = document.getElementById('immersion-budget-estimator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
      className="relative pb-24 pt-6 sm:pt-10"
    >
      {/* Restrained Executive Institutional Gold + Deep Indigo Ambient Radial Mesh with Parallax */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] overflow-hidden"
      >
        <div className="bg-architectural-grid absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_top,black_25%,transparent_75%)]" />
        <motion.div
          style={{
            y: ambientOrbY,
            background:
              'radial-gradient(ellipse 64% 48% at 50% 6%, rgba(245, 158, 11, 0.11), transparent 72%), radial-gradient(ellipse 46% 40% at 22% 24%, rgba(79, 70, 229, 0.13), transparent 70%), radial-gradient(ellipse 42% 36% at 80% 22%, rgba(217, 119, 6, 0.08), transparent 70%)',
          }}
          className="absolute inset-0 opacity-85 will-change-transform dark:opacity-100"
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Institutional Context Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToCommunity}
            className="surface-inner inline-flex min-h-[44px] items-center gap-2 rounded-full border border-slate-200/90 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-amber-500/55 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/12 dark:bg-[#111118] dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Student Community</span>
          </button>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-slate-600 dark:text-[#A1A1AA]">
            <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Designed for Deans, IQAC &amp; Placement Cells</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              <span>New Delhi Edition</span>
            </span>
          </div>
        </div>

        {/* =============================================================== */}
        {/* EXECUTIVE HERO                                                  */}
        {/* =============================================================== */}
        <section
          id="immersion-hero"
          ref={heroStageRef}
          className="surface-elevated overflow-hidden rounded-2xl border border-amber-500/25 bg-[#0A0B14] text-white dark:border-amber-400/20"
        >
          <div className="relative">
            {/* Editorial New Delhi Architectural Twilight Image */}
            <div className="relative min-h-[420px] w-full overflow-hidden sm:min-h-[480px]">
              <Image
                src={delhiHeroImg}
                alt="India Gate and Kartavya Path boulevard in New Delhi illuminated at twilight"
                fill
                priority
                referrerPolicy="no-referrer"
                sizes="100vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#070812]/95 via-[#0B0D1D]/82 to-[#070812]/50" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0B14] via-transparent to-black/30" />

              <div className="relative z-10 grid min-h-[420px] grid-cols-1 items-center gap-8 p-6 sm:min-h-[480px] sm:p-10 lg:grid-cols-12 lg:gap-10 lg:p-12">
                <div className="flex flex-col justify-center lg:col-span-7">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
                    className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-400/35 bg-amber-500/15 px-3.5 py-1 text-xs font-semibold text-amber-300 backdrop-blur-md"
                  >
                    <Building2 className="h-3.5 w-3.5" />
                    <ScrambleText
                      text="University Immersion Program — New Delhi Edition"
                      trigger="inView"
                    />
                  </motion.div>

                  <h1 className="font-display mt-5 max-w-3xl break-words text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[3.35rem]">
                    <span className="sr-only">
                      Where academic theory meets real-world execution.
                    </span>
                    <span aria-hidden="true">
                      {IMMERSION_HEADLINE_BASE.map((word, idx) => (
                        <span
                          key={`imm-w1-${idx}`}
                          className="mr-[0.26em] inline-block overflow-hidden pb-[0.06em] align-bottom"
                        >
                          <motion.span
                            initial={{ opacity: 0, y: '105%' }}
                            animate={{ opacity: 1, y: '0%' }}
                            transition={{
                              duration: 0.48,
                              delay: 0.06 + idx * 0.05,
                              ease: EASE_OUT_EXPO,
                            }}
                            className="inline-block"
                          >
                            {word}
                          </motion.span>
                        </span>
                      ))}
                      {IMMERSION_HEADLINE_ACCENT.map((word, idx) => (
                        <span
                          key={`imm-w2-${idx}`}
                          className="mr-[0.26em] inline-block overflow-hidden pb-[0.08em] align-bottom"
                        >
                          <motion.span
                            initial={{ opacity: 0, y: '105%' }}
                            animate={{ opacity: 1, y: '0%' }}
                            transition={{
                              duration: 0.5,
                              delay:
                                0.06 +
                                (IMMERSION_HEADLINE_BASE.length + idx) * 0.05,
                              ease: EASE_OUT_EXPO,
                            }}
                            className="inline-block bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-200 bg-clip-text text-transparent"
                          >
                            {word}
                          </motion.span>
                        </span>
                      ))}
                    </span>
                  </h1>

                  <motion.p
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.36,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-lg"
                  >
                    A structured, residential multi-day immersion in New Delhi
                    combining live market simulations, 10 strategic mind games,
                    360° behavioral credit tracking, cultural heritage exposure,
                    and faculty-ready IQAC outcome dossiers.
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.46,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5"
                  >
                    <button
                      type="button"
                      onClick={() => setProposalOpen(true)}
                      onMouseEnter={() => setPartnerHovered(true)}
                      onMouseLeave={() => setPartnerHovered(false)}
                      className="btn-amber-specular inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 text-sm font-extrabold text-slate-950 transition-all duration-200 hover:from-amber-300 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:w-auto sm:text-base"
                    >
                      <ScrambleText
                        text="Partner With Us"
                        trigger="hover"
                        hovered={partnerHovered}
                        lockWidth
                      />
                      <ArrowRight className="h-4 w-4 shrink-0" />
                    </button>

                    <button
                      type="button"
                      onClick={handleScrollToEstimator}
                      className="inline-flex min-h-[48px] w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:border-amber-400/60 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 sm:w-auto sm:text-base"
                    >
                      <Calculator className="h-4 w-4 shrink-0 text-amber-300" />
                      <span>Estimate Cohort Investment</span>
                    </button>
                  </motion.div>
                </div>

                {/* Right Column: Interactive 3D Glowing Wireframe Delhi Immersion Hub */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    duration: 0.55,
                    delay: 0.25,
                    ease: EASE_OUT_EXPO,
                  }}
                  className="lg:col-span-5"
                >
                  <DelhiHubWireframe3D />
                </motion.div>
              </div>
            </div>

            {/* Quick Specs Strip — Brushed Anodized Gunmetal */}
            <div className="texture-anodized-gunmetal grid grid-cols-2 border-t border-white/10 lg:grid-cols-4">
              {EXECUTIVE_QUICK_SPECS.map((spec, idx) => (
                <motion.div
                  key={spec.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.52 + idx * 0.06,
                    ease: EASE_OUT_EXPO,
                  }}
                  className={`px-4 py-4 sm:px-6 sm:py-5 ${
                    idx % 2 === 1 ? 'border-l border-white/10' : ''
                  } ${
                    idx >= 2 ? 'border-t border-white/10 lg:border-t-0' : ''
                  } ${idx > 0 ? 'lg:border-l lg:border-white/10' : ''}`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA] sm:text-[11px]">
                    {spec.label}
                  </p>
                  <p className="font-mono-tabular mt-1 text-sm font-bold text-amber-300 sm:text-lg">
                    {spec.value}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <SectionDivider className="my-20 md:my-28" />

        {/* Sections 01, 02, 03 */}
        <div>
          <ImmersionCurriculumSections />
        </div>

        <SectionDivider className="my-20 md:my-28" />

        {/* Sections 04, 05, 06 */}
        <div>
          <ImmersionExperienceAndBudget
            cohortSize={cohortSize}
            durationDays={durationDays}
            onChangeCohortSize={setCohortSize}
            onChangeDurationDays={setDurationDays}
            onOpenProposal={() => setProposalOpen(true)}
          />
        </div>
      </div>

      {/* Institutional Proposal Modal */}
      <ProposalModal
        open={proposalOpen}
        initialCohortSize={cohortSize}
        initialDurationDays={durationDays}
        onClose={() => setProposalOpen(false)}
      />
    </motion.div>
  );
}
