'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BadgeCheck,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CORE_COMMITTEE_MEMBERS } from '@/lib/governance-data';
import { useToast } from '@/components/ui/ToastProvider';
import { useSpecularGlass } from '@/hooks/use-specular-glass';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';

interface TeamLoginModalProps {
  open: boolean;
  onClose: () => void;
}

const DEMO_ID_DIRECTORY: Record<
  string,
  { name: string; role: string; pillar: string }
> = Object.fromEntries(
  CORE_COMMITTEE_MEMBERS.map((member, index) => [
    `IU-2026-NCC-${String(index + 1).padStart(3, '0')}`,
    { name: member.name, role: member.role, pillar: member.pillar },
  ])
);

function TeamLoginDialogContent({ onClose }: { onClose: () => void }) {
  const { showToast } = useToast();
  const modalGlassHandlers = useSpecularGlass<HTMLDivElement>();
  const [memberId, setMemberId] = useState('');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [status, setStatus] = useState<{
    type: 'error' | 'verified' | 'info';
    title?: string;
    message: string;
  } | null>(null);

  useBodyScrollLock(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleUseSampleId = () => {
    setMemberId('IU-2026-NCC-001');
    setPasscode('CORE2026');
    setStatus(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedId = memberId.trim().toUpperCase();

    if (!normalizedId) {
      setStatus({
        type: 'error',
        message:
          'Enter your Core Committee Member ID (e.g. IU-2026-NCC-001) or @interactup.in email.',
      });
      return;
    }

    if (passcode.trim().length < 6) {
      setStatus({
        type: 'error',
        message: 'Executive passcode must be at least 6 characters.',
      });
      return;
    }

    const matchedExec = DEMO_ID_DIRECTORY[normalizedId];
    if (matchedExec) {
      setStatus({
        type: 'verified',
        title: `Verified Executive ID · ${matchedExec.name} (${matchedExec.role})`,
        message: `Mandate: ${matchedExec.pillar}. National Governance console sessions require active 2FA approval from the Founder's Office.`,
      });
      showToast({
        title: `Executive ID verified · ${matchedExec.name}`,
        description: `${matchedExec.role} · Tenure 2026–2027`,
        variant: 'success',
      });
      return;
    }

    if (normalizedId.includes('@INTERACTUP.IN')) {
      setStatus({
        type: 'info',
        title: 'Chapter Workspace Lookup',
        message:
          'Your @interactup.in address is recognized. Please sign in using your assigned Tenure 2026–2027 Member ID (IU-2026-NCC-XXX) or contact your regional coordinator.',
      });
      return;
    }

    setStatus({
      type: 'error',
      message:
        'Unrecognized Core Committee Member ID. Format must match IU-2026-NCC-001 through IU-2026-NCC-010.',
    });
  };

  return (
    <motion.div
      {...modalGlassHandlers}
      initial={{ opacity: 0, scale: 0.94, y: 16 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 10 }}
      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      className="surface-elevated holo-glass-border glass-refraction relative z-10 flex max-h-[88dvh] w-[calc(100%-2rem)] max-w-md flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-white/90 backdrop-blur-xl saturate-150 dark:border-white/10 dark:bg-[#111116]/86"
    >
      <div aria-hidden="true" className="glass-refraction-sheen" />
      <div className="relative flex shrink-0 items-start justify-between gap-4 overflow-hidden border-b border-slate-900/10 px-5 py-4 dark:border-white/[0.08] sm:px-6 sm:py-5">
        <div aria-hidden="true" className="glass-header-holo-grid" />
        <div className="relative z-10 flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#7C3AED]/12 text-[#6D28D9] dark:bg-[#7C3AED]/20 dark:text-[#C4B5FD]">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2
              id="team-login-title"
              className="font-display text-lg font-bold text-slate-950 dark:text-white"
            >
              Core Committee Login
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A1A1AA]">
              Tenure 2026–2027 · Member ID &amp; Chapter Access
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close Team Login modal"
          className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-900/10 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6"
      >
        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="team-member-id"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Core Committee Member ID
            </label>
            <button
              type="button"
              onClick={handleUseSampleId}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6D28D9] transition-colors hover:underline dark:text-[#67E8F9]"
            >
              <KeyRound className="h-3 w-3" />
              <span>Try Sample ID</span>
            </button>
          </div>
          <input
            id="team-member-id"
            type="text"
            value={memberId}
            onChange={(e) => setMemberId(e.target.value)}
            placeholder="IU-2026-NCC-001"
            className="font-mono-tabular mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#0A0A0F] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#06B6D4]"
          />
        </div>

        <div>
          <label
            htmlFor="team-passcode"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Executive Passcode
          </label>
          <div className="relative mt-1.5">
            <input
              id="team-passcode"
              type={showPasscode ? 'text' : 'password'}
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Enter executive passcode"
              className="min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 py-2.5 pl-3.5 pr-11 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#0A0A0F] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#06B6D4]"
            />
            <button
              type="button"
              onClick={() => setShowPasscode((prev) => !prev)}
              aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
            >
              {showPasscode ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {status && (
          <div
            role={status.type === 'error' ? 'alert' : 'status'}
            className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
              status.type === 'error'
                ? 'border-rose-500/30 bg-rose-500/10 font-medium text-rose-700 dark:text-rose-300'
                : status.type === 'verified'
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                : 'border-[#06B6D4]/30 bg-[#06B6D4]/10 text-[#0E7490] dark:text-[#67E8F9]'
            }`}
          >
            {status.title && (
              <p className="mb-1 flex items-center gap-1.5 font-bold">
                {status.type === 'verified' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <BadgeCheck className="h-4 w-4 shrink-0" />
                )}
                <span>{status.title}</span>
              </p>
            )}
            <p>{status.message}</p>
          </div>
        )}

        <button
          type="submit"
          className="btn-primary-specular flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#6D28D9] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
        >
          <Lock className="h-4 w-4" />
          <span>Verify Member ID</span>
        </button>

        <p className="text-center text-[11px] text-slate-500 dark:text-[#A1A1AA]">
          Valid IDs: <span className="font-mono-tabular">IU-2026-NCC-001</span>{' '}
          to <span className="font-mono-tabular">IU-2026-NCC-010</span>
        </p>
      </form>
    </motion.div>
  );
}

export function TeamLoginModal({ open, onClose }: TeamLoginModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="team-login-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md dark:bg-black/75"
          />
          <TeamLoginDialogContent onClose={onClose} />
        </div>
      )}
    </AnimatePresence>
  );
}
