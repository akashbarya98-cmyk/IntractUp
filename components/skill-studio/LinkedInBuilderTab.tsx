'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  Copy,
  Globe,
  MessageSquare,
  PenTool,
  Repeat2,
  Send,
  ThumbsUp,
  Wand2,
} from 'lucide-react';
import {
  generateLinkedInPost,
  LINKEDIN_ACCOMPLISHMENTS,
  LINKEDIN_TONES,
  playCopyChime,
  PostTone,
} from '@/lib/skill-studio-data';
import { useToast } from '@/components/ui/ToastProvider';

export function LinkedInBuilderTab() {
  const { showToast } = useToast();
  const [accomplishmentId, setAccomplishmentId] = useState(
    LINKEDIN_ACCOMPLISHMENTS[0].id
  );
  const [customWin, setCustomWin] = useState('');
  const [tone, setTone] = useState<PostTone>('Inspiring');
  const [displayedPost, setDisplayedPost] = useState(() =>
    generateLinkedInPost(LINKEDIN_ACCOMPLISHMENTS[0].id, '', 'Inspiring')
  );
  const [fullPost, setFullPost] = useState(() =>
    generateLinkedInPost(LINKEDIN_ACCOMPLISHMENTS[0].id, '', 'Inspiring')
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  const streamIntervalRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const selectedAccomplishment =
    LINKEDIN_ACCOMPLISHMENTS.find((a) => a.id === accomplishmentId) ??
    LINKEDIN_ACCOMPLISHMENTS[0];

  useEffect(() => {
    return () => {
      if (streamIntervalRef.current !== null) {
        window.clearInterval(streamIntervalRef.current);
      }
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleGeneratePost = () => {
    if (streamIntervalRef.current !== null) {
      window.clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }

    const nextPost = generateLinkedInPost(accomplishmentId, customWin, tone);
    setFullPost(nextPost);
    setDisplayedPost('');
    setIsStreaming(true);

    let cursor = 0;
    const chunkSize = 14;

    streamIntervalRef.current = window.setInterval(() => {
      cursor += chunkSize;
      if (cursor >= nextPost.length) {
        setDisplayedPost(nextPost);
        setIsStreaming(false);
        if (streamIntervalRef.current !== null) {
          window.clearInterval(streamIntervalRef.current);
          streamIntervalRef.current = null;
        }
        return;
      }
      setDisplayedPost(nextPost.slice(0, cursor));
    }, 18);
  };

  const handleCopyPost = async () => {
    const textToCopy = fullPost || displayedPost;
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      // Fallback ignored if clipboard blocked
    }

    playCopyChime();
    setToastVisible(true);
    showToast({
      title: 'LinkedIn post copied to clipboard',
      description: `${tone} tone draft is ready to paste into your LinkedIn composer.`,
      variant: 'success',
    });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 2200);
  };

  return (
    <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Left Control Panel */}
      <div className="surface-inner flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-5 dark:border-white/[0.08] dark:bg-[#0A0A0F] sm:p-6">
        <div className="space-y-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
              <PenTool className="h-3.5 w-3.5" />
              <span>Portfolio Copywriter Engine</span>
            </div>
            <h3 className="font-display mt-1.5 text-xl font-extrabold leading-[1.08] tracking-[-0.03em] text-slate-950 dark:text-white">
              Turn Your Session Win Into Proof
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-[#A1A1AA]">
              Select your InteractUp milestone, drop in one honest sentence
              about what happened, and craft a recruiter-ready LinkedIn post.
            </p>
          </div>

          {/* Accomplishment Dropdown */}
          <div>
            <label
              htmlFor="linkedin-accomplishment"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Select Accomplishment
            </label>
            <select
              id="linkedin-accomplishment"
              value={accomplishmentId}
              onChange={(e) => setAccomplishmentId(e.target.value)}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0F172A] focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#14141C] dark:text-white dark:focus:border-[#06B6D4]"
            >
              {LINKEDIN_ACCOMPLISHMENTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {/* 1-Sentence Win Input */}
          <div>
            <label
              htmlFor="linkedin-win-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Your 1-Sentence Win
            </label>
            <textarea
              id="linkedin-win-input"
              rows={3}
              value={customWin}
              onChange={(e) => setCustomWin(e.target.value)}
              placeholder={selectedAccomplishment.defaultWin}
              className="mt-1.5 min-h-[88px] w-full resize-none rounded-xl border border-slate-200/90 bg-white px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-slate-400 focus:border-[#6D28D9] focus:outline-none focus:ring-2 focus:ring-[#6D28D9]/20 dark:border-white/10 dark:bg-[#14141C] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-[#06B6D4]"
            />
          </div>

          {/* Tone Selector */}
          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Narrative Tone
            </span>
            <div
              role="radiogroup"
              aria-label="Select LinkedIn post tone"
              className="mt-2 grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200/80 bg-slate-100/90 p-1 dark:border-white/[0.06] dark:bg-[#14141C]"
            >
              {LINKEDIN_TONES.map((option) => {
                const active = tone === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setTone(option)}
                    className={`relative min-h-[44px] whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] ${
                      active
                        ? 'text-[#0F172A] dark:text-white'
                        : 'text-slate-600 hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="linkedin-tone-pill"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-lg bg-white shadow-sm dark:bg-[#7C3AED]"
                      />
                    )}
                    <span className="relative z-10">{option}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGeneratePost}
          className="btn-primary-specular mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#6D28D9] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]"
        >
          <Wand2 className="h-4 w-4 shrink-0" />
          <span>Generate Copywriter Post</span>
        </button>
      </div>

      {/* Right Panel: Realistic LinkedIn Post Mockup */}
      <div className="surface-inner flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white dark:border-white/[0.08] dark:bg-[#14141C]">
        <div className="p-5 sm:p-7">
          {/* Mockup Profile Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#6D28D9] to-[#0891B2] font-display text-base font-extrabold text-white shadow-md dark:from-[#7C3AED] dark:to-[#06B6D4]">
                IU
              </div>
              <div>
                <p className="text-sm font-bold text-[#0F172A] dark:text-white">
                  InteractUp Student Builder
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Upskilling in Soft Skills &amp; Impromptu Debating
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-[#A1A1AA]">
                  <span>Just now</span>
                  <span aria-hidden="true">·</span>
                  <Globe className="h-3 w-3" />
                  <span>{tone} Tone</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyPost}
              className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200/90 bg-slate-50 px-4 py-2 text-xs font-semibold text-[#0F172A] transition-colors hover:border-[#6D28D9]/45 hover:bg-[#6D28D9]/10 hover:text-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-100 dark:hover:border-[#06B6D4]/50 dark:hover:bg-[#06B6D4]/15 dark:hover:text-[#67E8F9]"
            >
              {toastVisible ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Post Content</span>
                </>
              )}
            </button>
          </div>

          {/* Streamed Post Body */}
          <div className="mt-5 min-h-[260px] rounded-xl border border-slate-900/6 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 dark:border-white/[0.06] dark:bg-[#0B0B10] dark:text-slate-200 sm:p-5">
            <div className="whitespace-pre-wrap font-sans">
              {displayedPost}
              {isStreaming && (
                <span
                  aria-hidden="true"
                  className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-[#06B6D4] align-middle"
                />
              )}
            </div>
          </div>
        </div>

        {/* Realistic LinkedIn Social Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/8 px-6 py-3.5 text-xs font-medium text-slate-500 dark:border-white/[0.08] dark:text-[#A1A1AA]">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-1.5">
              <ThumbsUp className="h-3.5 w-3.5" />
              <span>Like</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Comment</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Repeat2 className="h-3.5 w-3.5" />
              <span>Repost</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Send className="h-3.5 w-3.5" />
              <span>Send</span>
            </span>
          </div>
          <span className="font-mono-tabular text-[11px]">
            {fullPost.length} chars · Ready to publish
          </span>
        </div>
      </div>

      {/* Floating Copied Toast */}
      <AnimatePresence>
        {toastVisible && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            role="status"
            className="fixed bottom-6 right-6 z-[80] flex items-center gap-2 rounded-full border border-emerald-500/40 bg-slate-950 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl dark:bg-[#14141F]"
          >
            <Check className="h-4 w-4 text-emerald-400" />
            <span>Copied! Ready to paste on LinkedIn</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
