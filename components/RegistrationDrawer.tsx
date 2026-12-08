'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  X,
} from 'lucide-react';
import {
  buildWhatsAppHref,
  formatWhatsAppRegistrationMessage,
  RegistrationTarget,
} from '@/lib/interactup-data';
import { useToast } from '@/components/ui/ToastProvider';
import { useSpecularGlass } from '@/hooks/use-specular-glass';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';

interface RegistrationDrawerProps {
  target: RegistrationTarget | null;
  onClose: () => void;
}

function RegistrationDrawerContent({
  target,
  onClose,
}: {
  target: RegistrationTarget;
  onClose: () => void;
}) {
  const { showToast } = useToast();
  const drawerGlassHandlers = useSpecularGlass<HTMLDivElement>();
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [streamAndYear, setStreamAndYear] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState(target.defaultNote ?? '');
  const [copied, setCopied] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useBodyScrollLock(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const formattedMessage = formatWhatsAppRegistrationMessage({
    eventTitle: target.title,
    name: name || '[Your Name]',
    college: college || '[Your College / Institution]',
    streamAndYear: streamAndYear || '[Course & Year]',
    phone: phone || '[WhatsApp Number]',
    note,
  });

  const waHref = buildWhatsAppHref(formattedMessage);

  const validateFields = (): boolean => {
    if (!name.trim()) {
      setValidationError('Please enter your full name.');
      return false;
    }
    if (!college.trim()) {
      setValidationError('Please enter your college or institution name.');
      return false;
    }
    if (!streamAndYear.trim()) {
      setValidationError(
        'Please enter your course and year (e.g. B.Tech 2nd Year).'
      );
      return false;
    }
    const digitsOnly = phone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setValidationError('Please enter a valid 10-digit WhatsApp number.');
      return false;
    }
    setValidationError(null);
    return true;
  };

  const handleCopyMessage = async () => {
    if (!validateFields()) return;
    try {
      await navigator.clipboard.writeText(formattedMessage);
      setCopied(true);
      setSubmitted(true);
      showToast({
        title: 'Slot registration brief copied',
        description: `Paste it into InteractUp WhatsApp to confirm ${target.title}.`,
        variant: 'success',
      });
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setValidationError(
        'Clipboard access was blocked. You can still send directly via WhatsApp below.'
      );
    }
  };

  const handleWhatsAppClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!validateFields()) {
      e.preventDefault();
      return;
    }
    setSubmitted(true);
    showToast({
      title: 'Slot request ready on WhatsApp',
      description: `Opening pre-filled registration for ${target.title}.`,
      variant: 'success',
    });
  };

  return (
    <motion.div
      {...drawerGlassHandlers}
      initial={{ x: '100%', scale: 0.985, opacity: 0.9 }}
      animate={{ x: 0, scale: 1, opacity: 1 }}
      exit={{ x: '100%', scale: 0.985, opacity: 0.9 }}
      transition={{ type: 'spring', stiffness: 360, damping: 34 }}
      className="holo-glass-border glass-refraction relative z-10 flex max-h-[88dvh] w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-900/10 bg-white/92 shadow-2xl backdrop-blur-xl saturate-150 dark:border-white/10 dark:bg-[#0D0D12]/88 sm:h-[100dvh] sm:max-h-none sm:w-full sm:max-w-lg sm:rounded-none sm:border-y-0 sm:border-r-0 sm:border-l"
    >
      <div aria-hidden="true" className="glass-refraction-sheen" />
      {/* Header */}
      <div className="relative flex shrink-0 items-start justify-between gap-4 overflow-hidden border-b border-slate-900/10 px-5 py-4 dark:border-white/[0.08] sm:px-6 sm:py-5">
        <div aria-hidden="true" className="glass-header-holo-grid" />
        <div className="relative z-10 min-w-0">
          <p className="text-xs font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
            Instant WhatsApp Registration · 100% Free
          </p>
          <h2
            id="registration-drawer-title"
            className="font-display mt-1 text-lg font-bold leading-snug text-slate-950 dark:text-white sm:text-xl"
          >
            {target.title}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-[#A1A1AA]">
            {target.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close registration drawer"
          className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-900/10 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6 sm:py-6">
        <div className="space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Aarav Sharma"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#14141B] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#06B6D4] dark:focus:bg-[#16161F]"
            />
          </div>

          <div>
            <label
              htmlFor="reg-college"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              College / University
            </label>
            <input
              id="reg-college"
              type="text"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              placeholder="e.g. SRCC, Delhi University / IIT Delhi"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#14141B] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#06B6D4] dark:focus:bg-[#16161F]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-stream"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Course &amp; Year
              </label>
              <input
                id="reg-stream"
                type="text"
                value={streamAndYear}
                onChange={(e) => setStreamAndYear(e.target.value)}
                placeholder="e.g. B.Com Hons · 2nd Yr"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#14141B] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#06B6D4] dark:focus:bg-[#16161F]"
              />
            </div>
            <div>
              <label
                htmlFor="reg-phone"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                WhatsApp Number
              </label>
              <input
                id="reg-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98XXX XXXXX"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#14141B] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#06B6D4] dark:focus:bg-[#16161F]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-note"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Team / Batch Note (Optional)
            </label>
            <textarea
              id="reg-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Teammate names, batch timing, or questions"
              className="mt-1.5 min-h-[76px] w-full resize-none rounded-xl border border-slate-200/90 bg-slate-50 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#14141B] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#06B6D4] dark:focus:bg-[#16161F]"
            />
          </div>

          {validationError && (
            <p
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              {validationError}
            </p>
          )}

          {submitted && !validationError && (
            <p
              role="status"
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              Your WhatsApp registration message is ready! Send it in the opened
              chat or paste the copied message to confirm your seat.
            </p>
          )}

          {/* Live WhatsApp Message Preview */}
          <div className="pt-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Formatted WhatsApp Message Preview
              </span>
              <span className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
                Updates live
              </span>
            </div>
            <pre className="surface-inner mt-2 whitespace-pre-wrap rounded-xl border border-slate-900/10 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-200 dark:border-white/[0.08] dark:bg-[#07070A]">
              {formattedMessage}
            </pre>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="shrink-0 border-t border-slate-900/10 bg-slate-50/80 px-5 py-4 dark:border-white/[0.08] dark:bg-[#111116] sm:px-6">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleWhatsAppClick}
            className="btn-primary-specular inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#7C3AED] px-4 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#6D28D9] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
          >
            <MessageCircle className="h-4 w-4 shrink-0" />
            <span>Send on WhatsApp</span>
            <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" />
          </a>

          <button
            type="button"
            onClick={handleCopyMessage}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-slate-900/12 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:border-white/12 dark:bg-[#181821] dark:text-slate-100 dark:hover:bg-[#20202C]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-500" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy Text</span>
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export function RegistrationDrawer({
  target,
  onClose,
}: RegistrationDrawerProps) {
  return (
    <AnimatePresence>
      {target && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center sm:items-stretch sm:justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="registration-drawer-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-md dark:bg-black/75"
          />
          <RegistrationDrawerContent
            key={target.id}
            target={target}
            onClose={onClose}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
