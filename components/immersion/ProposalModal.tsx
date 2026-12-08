'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  formatINR,
  formatInstitutionalProposalWhatsApp,
  RATE_PER_STUDENT_PER_DAY,
} from '@/lib/immersion-data';
import { buildWhatsAppHref } from '@/lib/interactup-data';
import { useToast } from '@/components/ui/ToastProvider';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';

interface ProposalModalProps {
  open: boolean;
  initialCohortSize: number;
  initialDurationDays: number;
  onClose: () => void;
}

const PREFERRED_MONTHS = [
  'January 2027',
  'February 2027',
  'March 2027',
  'August 2027',
  'September 2027',
  'October 2027',
  'November 2027',
  'December 2027 (Youth Summit Edition)',
];

function ProposalModalBody({
  initialCohortSize,
  initialDurationDays,
  onClose,
}: {
  initialCohortSize: number;
  initialDurationDays: number;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const [universityName, setUniversityName] = useState('');
  const [facultyCoordinator, setFacultyCoordinator] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [cohortSize, setCohortSize] = useState(String(initialCohortSize));
  const [preferredMonth, setPreferredMonth] = useState(PREFERRED_MONTHS[0]);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useBodyScrollLock(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const parsedCohort = Math.max(20, parseInt(cohortSize, 10) || initialCohortSize);
  const perStudentRate = initialDurationDays * RATE_PER_STUDENT_PER_DAY;
  const totalEstimate = parsedCohort * perStudentRate;

  const formattedInquiry = formatInstitutionalProposalWhatsApp({
    universityName: universityName || '[University / College Name]',
    facultyCoordinator: facultyCoordinator || '[Faculty Coordinator / Dean]',
    officialEmail: officialEmail || '[coordinator@university.edu.in]',
    whatsappNumber: whatsappNumber || '[+91 XXXXX XXXXX]',
    cohortSize: parsedCohort,
    durationDays: initialDurationDays,
    preferredMonth,
  });

  const waHref = buildWhatsAppHref(formattedInquiry);

  const validate = (): boolean => {
    if (!universityName.trim()) {
      setError('Please enter your University or Institution name.');
      return false;
    }
    if (!facultyCoordinator.trim()) {
      setError('Please enter the Faculty Coordinator or Dean name.');
      return false;
    }
    if (!officialEmail.trim() || !officialEmail.includes('@')) {
      setError('Please enter a valid official email address.');
      return false;
    }
    const digits = whatsappNumber.replace(/\D/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit WhatsApp contact number.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleCopy = async () => {
    if (!validate()) return;
    try {
      await navigator.clipboard.writeText(formattedInquiry);
      setCopied(true);
      setSubmitted(true);
      showToast({
        title: 'Institutional proposal brief copied',
        description: `${parsedCohort} students · ${initialDurationDays} days (${formatINR(totalEstimate)}) ready to share.`,
        variant: 'amber',
      });
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setError('Clipboard access blocked. Use the direct WhatsApp button below.');
    }
  };

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!validate()) {
      e.preventDefault();
      return;
    }
    setSubmitted(true);
    showToast({
      title: 'Institutional proposal dispatched',
      description: `Opening New Delhi Immersion partnership brief for ${universityName}.`,
      variant: 'amber',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 12 }}
      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      className="surface-elevated holo-glass-border holo-glass-amber relative z-10 flex max-h-[88dvh] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-2xl border border-amber-500/20 bg-white/92 backdrop-blur-xl saturate-150 dark:border-amber-400/18 dark:bg-[#0D0D14]/86"
    >
      {/* Header */}
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-900/10 bg-slate-50 px-5 py-4 dark:border-white/[0.08] dark:bg-[#12121C] sm:px-6 sm:py-5">
        <div className="min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-400">
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span>Institutional Partnerships · New Delhi Edition</span>
          </div>
          <h2
            id="proposal-modal-title"
            className="font-display mt-1 text-lg font-extrabold text-slate-950 dark:text-white sm:text-xl"
          >
            Request Tailored Immersion Proposal
          </h2>
          <p className="mt-0.5 font-mono-tabular text-xs text-slate-500 dark:text-[#A1A1AA]">
            {parsedCohort} Students · {initialDurationDays} Days · Est.{' '}
            {formatINR(totalEstimate)}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close proposal modal"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-900/10 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Form Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="prop-university"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              University / Institution Name
            </label>
            <input
              id="prop-university"
              type="text"
              value={universityName}
              onChange={(e) => setUniversityName(e.target.value)}
              placeholder="e.g. Christ University / NMIMS / Symbiosis Institute"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-[#141420] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
            />
          </div>

          <div>
            <label
              htmlFor="prop-coordinator"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Faculty Coordinator / Dean
            </label>
            <input
              id="prop-coordinator"
              type="text"
              value={facultyCoordinator}
              onChange={(e) => setFacultyCoordinator(e.target.value)}
              placeholder="e.g. Dr. Meenakshi Nair (IQAC Head)"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-[#141420] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
            />
          </div>

          <div>
            <label
              htmlFor="prop-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Official Email
            </label>
            <input
              id="prop-email"
              type="email"
              value={officialEmail}
              onChange={(e) => setOfficialEmail(e.target.value)}
              placeholder="placement@university.edu.in"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-[#141420] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
            />
          </div>

          <div>
            <label
              htmlFor="prop-whatsapp"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              WhatsApp Number
            </label>
            <input
              id="prop-whatsapp"
              type="tel"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+91 98XXX XXXXX"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-[#141420] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-amber-400"
            />
          </div>

          <div>
            <label
              htmlFor="prop-cohort"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Cohort Size (20–200+ Students)
            </label>
            <input
              id="prop-cohort"
              type="number"
              min={20}
              max={500}
              value={cohortSize}
              onChange={(e) => setCohortSize(e.target.value)}
              className="font-mono-tabular mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-[#141420] dark:text-white dark:focus:border-amber-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="prop-month"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Preferred Month
            </label>
            <select
              id="prop-month"
              value={preferredMonth}
              onChange={(e) => setPreferredMonth(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-amber-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-white/10 dark:bg-[#141420] dark:text-white dark:focus:border-amber-400"
            >
              {PREFERRED_MONTHS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
          >
            {error}
          </p>
        )}

        {submitted && !error && (
          <p
            role="status"
            className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
          >
            Your institutional proposal inquiry is formatted and ready to send
            via WhatsApp.
          </p>
        )}

        {/* Live Inquiry Preview */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Pre-Filled Institutional WhatsApp Brief
            </span>
            <span className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
              Live preview
            </span>
          </div>
          <pre className="surface-inner mt-2 whitespace-pre-wrap rounded-xl border border-slate-900/10 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200 dark:border-white/[0.08] dark:bg-[#07070B]">
            {formattedInquiry}
          </pre>
        </div>
      </div>

      {/* Footer CTA */}
      <div className="shrink-0 border-t border-slate-900/10 bg-slate-50 px-5 py-4 dark:border-white/[0.08] dark:bg-[#12121C] sm:px-6">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleWhatsAppClick}
            className="btn-amber-specular inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-2.5 text-sm font-bold text-slate-950 transition-all hover:from-amber-400 hover:to-amber-500 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>Send Institutional Inquiry on WhatsApp</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-slate-900/12 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 dark:border-white/12 dark:bg-[#1A1A26] dark:text-slate-100 dark:hover:bg-white/10"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Brief</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function ProposalModal({
  open,
  initialCohortSize,
  initialDurationDays,
  onClose,
}: ProposalModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="proposal-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-md dark:bg-black/80"
          />
          <ProposalModalBody
            key={`${initialCohortSize}-${initialDurationDays}`}
            initialCohortSize={initialCohortSize}
            initialDurationDays={initialDurationDays}
            onClose={onClose}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
