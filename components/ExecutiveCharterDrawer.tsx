'use client';

import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Landmark,
  ScrollText,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  EXECUTIVE_CHARTER_BENEFITS,
  HUB_REGISTRATION_TARGETS,
} from '@/lib/governance-data';
import { RegistrationTarget } from '@/lib/interactup-data';
import { useSpecularGlass } from '@/hooks/use-specular-glass';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';

interface ExecutiveCharterDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenRegistration: (target: RegistrationTarget) => void;
}

function CharterDrawerBody({
  onClose,
  onOpenRegistration,
}: {
  onClose: () => void;
  onOpenRegistration: (target: RegistrationTarget) => void;
}) {
  const drawerGlassHandlers = useSpecularGlass<HTMLDivElement>();

  useBodyScrollLock(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleApplyLeadership = () => {
    onClose();
    onOpenRegistration(HUB_REGISTRATION_TARGETS.charterInquiry);
  };

  return (
    <motion.div
      {...drawerGlassHandlers}
      initial={{ x: '100%', scale: 0.985, opacity: 0.9 }}
      animate={{ x: 0, scale: 1, opacity: 1 }}
      exit={{ x: '100%', scale: 0.985, opacity: 0.9 }}
      transition={{ type: 'spring', stiffness: 360, damping: 34 }}
      className="holo-glass-border glass-refraction relative z-10 flex max-h-[88dvh] w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-white/92 shadow-2xl backdrop-blur-xl saturate-150 dark:border-white/10 dark:bg-[#0B0B10]/88 sm:h-[100dvh] sm:max-h-none sm:w-full sm:max-w-2xl sm:rounded-none sm:border-y-0 sm:border-r-0 sm:border-l"
    >
      <div aria-hidden="true" className="glass-refraction-sheen" />
      {/* Editorial Top Header */}
      <div className="relative shrink-0 overflow-hidden border-b border-slate-900/10 bg-slate-50/90 px-5 py-5 dark:border-white/[0.08] dark:bg-[#111118]/90 sm:px-8 sm:py-6">
        <div aria-hidden="true" className="glass-header-holo-grid" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-[#7C3AED]/20 blur-[70px]"
        />
        <div className="relative z-10 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
              <ScrollText className="h-4 w-4 shrink-0" />
              <span>National Governance Charter · Tenure 2026–2027</span>
            </div>
            <h2
              id="charter-drawer-title"
              className="font-display mt-2 text-xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-3xl"
            >
              Executive Benefits Charter
            </h2>
            <p className="mt-1.5 max-w-lg text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-sm">
              Designed to reward real student leadership with institutional
              credibility, lifelong executive community, and a 20-year
              stewardship horizon.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Executive Benefits Charter"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-900/10 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Scrollable 5 Benefits Editorial Content */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-7">
        <div className="divide-y divide-slate-900/8 dark:divide-white/[0.08]">
          {EXECUTIVE_CHARTER_BENEFITS.map((benefit) => (
            <div
              key={benefit.number}
              className="py-6 first:pt-0 last:pb-2"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-5">
                <span className="font-mono-tabular flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7C3AED]/25 bg-[#7C3AED]/10 text-xs font-bold text-[#6D28D9] dark:border-[#06B6D4]/30 dark:bg-[#06B6D4]/10 dark:text-[#67E8F9]">
                  {benefit.number}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold tracking-tight text-slate-950 dark:text-white">
                      {benefit.title}
                    </h3>
                    <span className="font-mono-tabular text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      {benefit.credentialTag}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-[#6D28D9] dark:text-[#A78BFA]">
                    {benefit.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                    {benefit.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Institutional Verification Strip */}
        <div className="surface-inner mt-6 rounded-xl border border-slate-900/10 bg-slate-50 p-5 dark:border-white/[0.08] dark:bg-[#111118]">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#06B6D4] text-white">
              <Landmark className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-semibold text-slate-950 dark:text-white">
                Verifiable Tenure Registry &amp; Sovereign Stewardship
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
                Every 2026–2027 National Core Committee appointment is logged in
                the InteractUp Registry under code format{' '}
                <span className="font-mono-tabular font-semibold text-slate-900 dark:text-slate-200">
                  IU-2026-NCC-XXX
                </span>{' '}
                for seamless recruiter, university, and alumni verification.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#06B6D4]" />
                  Merit-Selected Tenure
                </span>
                <span className="inline-flex items-center gap-1">
                  <Award className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#A78BFA]" />
                  Zero Membership Fee
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  10 National Seats
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="shrink-0 border-t border-slate-900/10 bg-slate-50/90 px-5 py-4 dark:border-white/[0.08] dark:bg-[#111118] sm:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-600 dark:text-[#A1A1AA]">
            Interested in leading a campus chapter or future NCC cycle?
          </p>
          <button
            type="button"
            onClick={handleApplyLeadership}
            className="btn-primary-specular inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#7C3AED] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] sm:text-sm"
          >
            <span>Express Leadership Interest</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function ExecutiveCharterDrawer({
  open,
  onClose,
  onOpenRegistration,
}: ExecutiveCharterDrawerProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center sm:items-stretch sm:justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="charter-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-md dark:bg-black/80"
          />
          <CharterDrawerBody
            onClose={onClose}
            onOpenRegistration={onOpenRegistration}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
