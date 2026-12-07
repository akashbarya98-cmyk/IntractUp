'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import {
  ArrowUpRight,
  HeartHandshake,
} from 'lucide-react';
import peerNetworkImg from '@/src/assets/images/bento_peer_network_1796350930466.jpg';
import stageSpeakingImg from '@/src/assets/images/bento_stage_speaking_1796350933420.jpg';
import wellnessCircleImg from '@/src/assets/images/bento_wellness_circle_1796350937363.jpg';
import { RegistrationTarget } from '@/lib/interactup-data';
import { RevealSection } from '@/components/ui/RevealSection';
import { ParallaxTiltCard } from '@/components/ui/ParallaxTiltCard';
import { IsometricPillarBadge } from '@/components/ui/Emblem3D';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { NEURAL_INTENTS } from '@/lib/neural-intent-data';

const SynapticConstellationGlobe = dynamic(
  () =>
    import('@/components/SynapticConstellationGlobe').then(
      (mod) => mod.SynapticConstellationGlobe
    ),
  {
    ssr: false,
    loading: () => (
      <div className="mt-10 flex h-[480px] w-full items-center justify-center rounded-2xl border border-slate-200/85 bg-white/90 dark:border-white/[0.09] dark:bg-[#0B0C14]/90">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#06B6D4] border-t-transparent" />
      </div>
    ),
  }
);

interface GrowthPromiseBentoProps {
  onOpenRegistration: (target: RegistrationTarget) => void;
}

export function GrowthPromiseBento({
  onOpenRegistration,
}: GrowthPromiseBentoProps) {
  const { neuralIntent } = useSpatialExperience();
  const isBuilderFocus = neuralIntent === 'builder';
  const isOratorFocus = neuralIntent === 'orator';
  const isWellnessFocus = neuralIntent === 'wellness';

  return (
    <section
      id="programs"
      className="scroll-mt-28 py-24 md:py-32"
    >
      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <HeartHandshake className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <ScrambleText text="Development & Happiness" trigger="inView" />
            </div>
            <h2 className="font-display mt-2 text-balance text-3xl font-extrabold tracking-[-0.03em] leading-[1.05] text-slate-950 dark:text-white sm:text-4xl lg:text-[2.75rem]">
              Our Growth Promise
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
            Three pillars built for ambitious students who want sharp
            communication skills without sacrificing mental peace or genuine
            friendships.
          </p>
        </div>

        {/* Responsive 3-Column True 3D Parallax Beveled Glass Bento Grid */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Bento Card 1: Supportive Peer Network */}
          <ParallaxTiltCard
            spotlightColor="rgba(124, 58, 237, 0.14)"
            borderColor="rgba(124, 58, 237, 0.8)"
            glareVariant="violet"
            className={`flex flex-col justify-between rounded-2xl border bg-white/95 transition-all duration-300 dark:bg-[#111116]/95 ${
              isBuilderFocus
                ? NEURAL_INTENTS.builder.spotlightRingClass
                : 'border-slate-200/85 hover:border-violet-500/35 dark:border-white/[0.09] dark:hover:border-white/[0.16]'
            }`}
          >
            <div className="relative h-64 w-full overflow-hidden rounded-t-2xl bg-gradient-to-br from-[#13131E] to-[#0B0D14] sm:h-72">
              <Image
                src={peerNetworkImg}
                alt="Diverse Indian university students from MBA, engineering, and design streams collaborating around a modern studio table"
                fill
                referrerPolicy="no-referrer"
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070A]/88 via-[#07070A]/25 to-transparent" />
              {isBuilderFocus && (
                <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/50 bg-[#07070A]/75 px-3 py-1 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] text-[#DDD6FE] backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#A78BFA]" />
                  <span>BUILDER FOCUS</span>
                </div>
              )}
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2 text-xs font-medium text-slate-200">
                <span>01 · Multidisciplinary Peer Ecosystem</span>
                <span className="rounded-full border border-[#67E8F9]/35 bg-black/45 px-2.5 py-0.5 font-mono-tabular text-[11px] text-[#67E8F9] backdrop-blur-sm">
                  Zero Ego Policy
                </span>
              </div>
            </div>

            <div className="preserve-3d relative z-20 flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div className="preserve-3d">
                <div className="preserve-3d flex items-center gap-3.5">
                  <div className="depth-z-44">
                    <IsometricPillarBadge variant="network" />
                  </div>
                  <h3 className="depth-z-36 font-display text-xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-2xl">
                    Supportive Peer Network
                  </h3>
                </div>
                <p className="depth-z-20 mt-4 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
                  Undergrads, MBAs, CAs, engineers, and creatives collaborating
                  with zero ego. Swap interview insights, co-build campus
                  projects, and find accountability partners who actually want
                  you to win.
                </p>
              </div>

              <div className="depth-z-28 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/8 pt-5 dark:border-white/[0.08]">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>MBAs</span>
                  <span aria-hidden="true">·</span>
                  <span>CAs</span>
                  <span aria-hidden="true">·</span>
                  <span>Engineers</span>
                  <span aria-hidden="true">·</span>
                  <span>Creatives</span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenRegistration({
                      id: 'peer-network',
                      title: 'InteractUp Supportive Peer Network',
                      category: 'community',
                      subtitle: 'Connect with students, MBAs, CAs & creatives across 45+ colleges',
                      defaultNote: 'Interested in joining the Supportive Peer Network',
                    })
                  }
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#6D28D9] transition-colors hover:text-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:text-[#C4B5FD] dark:hover:text-white"
                >
                  <span>Join the Network</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </ParallaxTiltCard>

          {/* Bento Card 2: Fearless Impromptu Expression */}
          <ParallaxTiltCard
            spotlightColor="rgba(6, 182, 212, 0.14)"
            borderColor="rgba(6, 182, 212, 0.82)"
            glareVariant="cyan"
            className={`flex flex-col justify-between rounded-2xl border bg-white/95 transition-all duration-300 dark:bg-[#111116]/95 ${
              isOratorFocus
                ? NEURAL_INTENTS.orator.spotlightRingClass
                : 'border-slate-200/85 hover:border-cyan-500/35 dark:border-white/[0.09] dark:hover:border-white/[0.16]'
            }`}
          >
            <div className="relative h-64 w-full overflow-hidden rounded-t-2xl bg-gradient-to-br from-[#121624] to-[#07070A] sm:h-72">
              <Image
                src={stageSpeakingImg}
                alt="Confident Indian college student delivering an impromptu speech with a microphone on a modern stage"
                fill
                referrerPolicy="no-referrer"
                sizes="(max-width: 1024px) 100vw, 33vw"
                className="object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070A]/88 via-[#07070A]/25 to-transparent" />
              {isOratorFocus && (
                <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-[#22D3EE]/50 bg-[#07070A]/75 px-3 py-1 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] text-[#67E8F9] backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]" />
                  <span>ORATOR FOCUS</span>
                </div>
              )}
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2 text-xs font-medium text-slate-200">
                <span>02 · Certified Weekly Fluency</span>
                <span className="rounded-full border border-[#C4B5FD]/35 bg-black/45 px-2.5 py-0.5 font-mono-tabular text-[11px] text-[#C4B5FD] backdrop-blur-sm">
                  Stage Ready
                </span>
              </div>
            </div>

            <div className="preserve-3d relative z-20 flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div className="preserve-3d">
                <div className="preserve-3d flex items-center gap-3.5">
                  <div className="depth-z-44">
                    <IsometricPillarBadge variant="voice" />
                  </div>
                  <h3 className="depth-z-36 font-display text-xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-2xl">
                    Fearless Impromptu Expression
                  </h3>
                </div>
                <p className="depth-z-20 mt-4 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
                  Weekly certified fluency batches and live speaking rooms
                  designed to dismantle hesitation, refine vocal cadence, and
                  help you think clearly on your feet.
                </p>
              </div>

              <div className="depth-z-28 mt-6 flex items-center justify-between gap-4 border-t border-slate-900/8 pt-5 dark:border-white/[0.08]">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Certified Fluency Batches · Weekly
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onOpenRegistration({
                      id: 'fluency-batches',
                      title: 'Weekly Certified Fluency Batch',
                      category: 'fluency',
                      subtitle: 'Live impromptu speaking drills & mentor feedback',
                      defaultNote: 'Requesting enrollment in the upcoming Weekly Certified Fluency Batch',
                    })
                  }
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#0E7490] transition-colors hover:text-[#155E75] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:text-[#67E8F9] dark:hover:text-white"
                >
                  <span>Apply for Batch</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </ParallaxTiltCard>

          {/* Bento Card 3: Wellness & Authentic Bonds */}
          <ParallaxTiltCard
            spotlightColor={
              isWellnessFocus
                ? 'rgba(16, 185, 129, 0.16)'
                : 'rgba(168, 85, 247, 0.14)'
            }
            borderColor={
              isWellnessFocus
                ? 'rgba(16, 185, 129, 0.82)'
                : 'rgba(168, 85, 247, 0.78)'
            }
            glareVariant="indigo"
            className={`flex flex-col justify-between rounded-2xl border bg-white/95 transition-all duration-300 dark:bg-[#111116]/95 ${
              isWellnessFocus
                ? NEURAL_INTENTS.wellness.spotlightRingClass
                : 'border-slate-200/85 hover:border-violet-500/35 dark:border-white/[0.09] dark:hover:border-white/[0.16]'
            }`}
          >
            <div className="relative h-64 w-full overflow-hidden rounded-t-2xl bg-gradient-to-br from-[#181622] to-[#0B0D14] sm:h-72">
              <Image
                src={wellnessCircleImg}
                alt="Indian university students sharing candid conversation in a warm peer mental wellness circle"
                fill
                referrerPolicy="no-referrer"
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07070A]/88 via-[#07070A]/25 to-transparent" />
              {isWellnessFocus && (
                <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/50 bg-[#07070A]/75 px-3 py-1 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-300 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span>WELLNESS FOCUS</span>
                </div>
              )}
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2 text-xs font-medium text-slate-100">
                <span>03 · Safe Spaces &amp; Resilience</span>
                <span className="rounded-full border border-[#67E8F9]/35 bg-black/45 px-2.5 py-0.5 font-mono-tabular text-[11px] text-[#67E8F9] backdrop-blur-sm">
                  Zero Judgement
                </span>
              </div>
            </div>

            <div className="preserve-3d relative z-20 flex flex-1 flex-col justify-between p-6 sm:p-7">
              <div className="preserve-3d">
                <div className="preserve-3d flex items-center gap-3.5">
                  <div className="depth-z-44">
                    <IsometricPillarBadge variant="wellness" />
                  </div>
                  <h3 className="depth-z-36 font-display text-xl font-bold tracking-[-0.03em] text-slate-950 dark:text-white sm:text-2xl">
                    Wellness &amp; Authentic Bonds
                  </h3>
                </div>

                <p className="depth-z-20 mt-4 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
                  Curated wellness circles where strangers become family. Step
                  away from competitive college burnout into facilitated
                  check-ins built on empathy, confidentiality, and real human
                  warmth.
                </p>

                <div className="depth-z-20 mt-5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>Guided Check-Ins</span>
                  <span aria-hidden="true">·</span>
                  <span>Confidential</span>
                  <span aria-hidden="true">·</span>
                  <span>Lifelong Bonds</span>
                </div>
              </div>

              <div className="depth-z-28 mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-900/8 pt-5 dark:border-white/[0.08]">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Weekly Sunday Mixers
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onOpenRegistration({
                      id: 'wellness-circle',
                      title: 'Connect Circle Wellness Mixer',
                      category: 'competition',
                      subtitle: 'Curated wellness circle for authentic bonds & soft skills',
                      defaultNote: 'Would love to join the next Wellness & Authentic Bonds Circle',
                    })
                  }
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[#6D28D9] transition-colors hover:text-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:text-[#C4B5FD] dark:hover:text-white"
                >
                  <span>Join a Wellness Circle</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </ParallaxTiltCard>
        </div>

        {/* Interactive 3D Synaptic Peer Constellation Globe */}
        <SynapticConstellationGlobe onOpenRegistration={onOpenRegistration} />
      </RevealSection>
    </section>
  );
}
