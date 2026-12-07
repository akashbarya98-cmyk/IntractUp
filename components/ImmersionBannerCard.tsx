'use client';

import React from 'react';
import { ArrowRight, Building2, Calculator, MapPin } from 'lucide-react';
import { RevealSection } from '@/components/ui/RevealSection';
import { SpotlightCard } from '@/components/ui/SpotlightCard';

interface ImmersionBannerCardProps {
  onEnterImmersion: () => void;
  onOpenBudgetEstimator?: () => void;
}

export function ImmersionBannerCard({
  onEnterImmersion,
  onOpenBudgetEstimator,
}: ImmersionBannerCardProps) {
  return (
    <section
      aria-label="University Immersion Program banner"
      className="py-24 md:py-32"
    >
      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SpotlightCard
          spotlightColor="rgba(245, 158, 11, 0.14)"
          radius={520}
          className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-[#121226] via-[#0F1020] to-[#1A140B] p-7 text-white dark:border-amber-400/20 sm:p-10 lg:p-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/12 blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-indigo-600/15 blur-[100px]"
          />

          <div className="relative z-20 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-amber-300">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>For Deans, IQAC &amp; Placement Cells</span>
                </span>
                <span aria-hidden="true" className="text-slate-500">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-indigo-200">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>New Delhi Edition</span>
                </span>
              </div>

              <h2 className="font-display mt-3 text-balance text-2xl font-extrabold leading-[1.05] tracking-[-0.03em] text-white sm:text-3xl lg:text-4xl">
                University Immersion Program — Where academic theory meets
                real-world execution.
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
                2–7 day residential experiential immersions featuring The Real
                Delhi Market Challenge, 10 Strategic Mind Games, InteractUp
                Credits behavioral dossiers, and 12 curated Delhi landmarks.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1.5 font-mono-tabular text-xs font-medium text-amber-200/90">
                <span>2–7 Days Flexible</span>
                <span aria-hidden="true" className="text-slate-500">
                  ·
                </span>
                <span>20+ Student Cohorts</span>
                <span aria-hidden="true" className="text-slate-500">
                  ·
                </span>
                <span>Starting ₹3,000 / student / day</span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-3 sm:flex-row lg:flex-col">
              <button
                type="button"
                onClick={onEnterImmersion}
                className="btn-amber-specular inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 text-sm font-extrabold text-slate-950 transition-all hover:from-amber-300 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
              >
                <span>Explore Immersion Program</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenBudgetEstimator ?? onEnterImmersion}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-400/50 hover:text-white"
              >
                <Calculator className="h-3.5 w-3.5 text-amber-300" />
                <span>Open Cohort Budget Estimator</span>
              </button>
            </div>
          </div>
        </SpotlightCard>
      </RevealSection>
    </section>
  );
}
