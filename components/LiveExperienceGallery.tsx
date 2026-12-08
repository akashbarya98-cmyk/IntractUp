'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Film,
  Layers,
  LayoutGrid,
  Mic,
  MoveHorizontal,
  Pause,
  Play,
  Quote,
  Swords,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import {
  GALLERY_ARCHIVE_ITEMS,
  GALLERY_CATEGORIES,
  GalleryArchiveItem,
  GalleryCategory,
  GalleryCoverPattern,
} from '@/lib/community-archive-data';
import { RegistrationTarget } from '@/lib/interactup-data';
import { RevealSection } from '@/components/ui/RevealSection';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSafeReducedMotion } from '@/hooks/use-safe-reduced-motion';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { useSpecularGlass } from '@/hooks/use-specular-glass';
import { useBodyScrollLock } from '@/hooks/use-body-scroll-lock';

interface LiveExperienceGalleryProps {
  onOpenRegistration: (target: RegistrationTarget) => void;
}

type GalleryViewMode = 'spatial' | 'grid';

function CategoryGlyph({
  category,
  className = 'h-4 w-4',
}: {
  category: GalleryArchiveItem['category'];
  className?: string;
}) {
  switch (category) {
    case 'Reels & Clips':
      return <Clapperboard className={className} strokeWidth={1.75} />;
    case 'Leader Talks':
      return <Mic className={className} strokeWidth={1.75} />;
    case 'Debates & Battles':
      return <Swords className={className} strokeWidth={1.75} />;
    case 'Workshops & Meetups':
      return <Users className={className} strokeWidth={1.75} />;
  }
}

function GeometricCoverBackdrop({
  pattern,
  accentHex,
  idPrefix,
}: {
  pattern: GalleryCoverPattern;
  accentHex: string;
  idPrefix: string;
}) {
  const safeId = idPrefix.replace(/[^a-zA-Z0-9_-]/g, '');

  if (pattern === 'waves') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 600 340"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <defs>
          <linearGradient
            id={`wave-${safeId}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor={accentHex} stopOpacity="0.05" />
            <stop offset="50%" stopColor={accentHex} stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3, 4].map((row) => (
          <path
            key={row}
            d={`M -20 ${90 + row * 34} Q 150 ${40 + row * 28}, 300 ${110 + row * 30} T 620 ${80 + row * 32}`}
            fill="none"
            stroke={`url(#wave-${safeId})`}
            strokeWidth={row === 2 ? 1.4 : 0.9}
          />
        ))}
      </svg>
    );
  }

  if (pattern === 'rings') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 500 320"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
      >
        {[64, 114, 168, 224, 286].map((r, idx) => (
          <circle
            key={r}
            cx="420"
            cy="64"
            r={r}
            fill="none"
            stroke={idx % 2 === 0 ? accentHex : '#ffffff'}
            strokeOpacity={0.35 - idx * 0.04}
            strokeWidth={idx === 1 ? 1.25 : 0.85}
            strokeDasharray={idx % 2 === 1 ? '4 8' : undefined}
          />
        ))}
      </svg>
    );
  }

  if (pattern === 'orbit') {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 560 320"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <ellipse
          cx="410"
          cy="110"
          rx="210"
          ry="82"
          transform="rotate(-18 410 110)"
          fill="none"
          stroke={accentHex}
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="3 6"
        />
        <ellipse
          cx="410"
          cy="110"
          rx="145"
          ry="54"
          transform="rotate(-18 410 110)"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.22"
          strokeWidth="0.9"
        />
        <circle cx="294" cy="96" r="3" fill={accentHex} fillOpacity="0.85" />
        <circle cx="496" cy="140" r="2.5" fill="#ffffff" fillOpacity="0.65" />
      </svg>
    );
  }

  if (pattern === 'diagonal') {
    return (
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
      >
        <defs>
          <pattern
            id={`diag-${safeId}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(35)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="28"
              stroke={accentHex}
              strokeWidth="0.85"
              strokeOpacity="0.48"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#diag-${safeId})`} />
      </svg>
    );
  }

  // Architectural precision grid
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
    >
      <defs>
        <pattern
          id={`grid-${safeId}`}
          width="36"
          height="36"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 36 0 L 0 0 0 36"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.16"
            strokeWidth="0.8"
          />
          <circle cx="0" cy="0" r="1.2" fill={accentHex} fillOpacity="0.55" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#grid-${safeId})`} />
    </svg>
  );
}

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(':').map((n) => parseInt(n, 10));
  if (
    parts.length === 2 &&
    !Number.isNaN(parts[0]) &&
    !Number.isNaN(parts[1])
  ) {
    return parts[0] * 60 + parts[1];
  }
  return 120;
}

function formatSecondsToClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function CinemaModalContent({
  item,
  onClose,
  onJoinNextSession,
}: {
  item: GalleryArchiveItem;
  onClose: () => void;
  onJoinNextSession: (target: RegistrationTarget) => void;
}) {
  const totalSeconds = parseDurationToSeconds(item.duration);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const cinemaGlassHandlers = useSpecularGlass<HTMLDivElement>();

  useBodyScrollLock(true);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 1;
        if (next >= totalSeconds) {
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, totalSeconds]);

  const progressPercent = Math.min(
    100,
    (currentTime / Math.max(totalSeconds, 1)) * 100
  );

  const handleJumpChapter = (idx: number) => {
    setActiveChapterIdx(idx);
    const chapterSec = parseDurationToSeconds(item.chapters[idx].time);
    setCurrentTime(Math.min(chapterSec, totalSeconds));
    setIsPlaying(true);
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    let matched = 0;
    item.chapters.forEach((ch, idx) => {
      if (val >= parseDurationToSeconds(ch.time)) {
        matched = idx;
      }
    });
    setActiveChapterIdx(matched);
  };

  return (
    <motion.div
      {...cinemaGlassHandlers}
      initial={{ opacity: 0, scale: 0.94, y: 18 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 12 }}
      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
      className="surface-elevated holo-glass-border glass-refraction group relative z-10 flex max-h-[88dvh] w-[calc(100%-2rem)] max-w-4xl flex-col overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#0B0B10]/90 text-white shadow-[0_0_70px_-18px_rgba(34,211,238,0.45),0_28px_60px_-24px_rgba(124,58,237,0.5)] backdrop-blur-xl saturate-150"
    >
      <div aria-hidden="true" className="glass-refraction-sheen" />
      {/* Top Cinema Header */}
      <div className="relative flex shrink-0 items-center justify-between gap-4 overflow-hidden border-b border-white/10 px-4 py-3.5 sm:px-7 sm:py-4">
        <div
          aria-hidden="true"
          className="glass-header-holo-grid glass-header-holo-grid-dark"
        />
        <div className="relative z-10 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#67E8F9]">
            <span>{item.category}</span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="text-slate-300">{item.format}</span>
            <span aria-hidden="true" className="text-slate-500">
              ·
            </span>
            <span className="text-slate-400">{item.locationOrCohort}</span>
          </div>
          <h3
            id="cinema-modal-title"
            className="font-display mt-1 truncate text-base font-extrabold text-white sm:text-xl"
          >
            {item.title}
          </h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close cinema preview"
          className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-slate-300 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      </div>

      {/* Scrollable Cinema Content */}
      <div className="flex-1 overflow-y-auto overscroll-contain">
        {/* Bespoke Editorial Cinema Preview Stage with Glowing Holographic Scanline Frame */}
        <div className="relative bg-[#05050A] p-2 sm:p-3">
          <div
            style={{ backgroundImage: item.cover.mesh }}
            className="relative aspect-video w-full overflow-hidden rounded-xl border border-cyan-400/35 bg-[#07070D] shadow-[inset_0_0_32px_rgba(34,211,238,0.18),0_0_28px_-8px_rgba(124,58,237,0.45)]"
          >
            <GeometricCoverBackdrop
              pattern={item.cover.pattern}
              accentHex={item.cover.accentHex}
              idPrefix={`modal-${item.id}`}
            />

            {/* Glowing Holographic Scanline Overlay + Vertical Laser Sweep */}
            <div
              aria-hidden="true"
              className="cinema-holo-scanlines pointer-events-none absolute inset-0 z-10 opacity-75"
            />
            <div
              aria-hidden="true"
              className="cinema-holo-beam pointer-events-none absolute inset-x-0 top-0 z-10 h-14"
            />
            <SpatialCornerBrackets tone="violet" insetClass="inset-2.5" />

            <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#05050A]/92 via-black/25 to-black/30" />

            {/* Top Editorial Stage Bar */}
            <div className="absolute inset-x-4 top-4 z-20 flex items-center justify-between gap-3 sm:inset-x-6 sm:top-5">
              <div className="inline-flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-400/30 bg-black/45 text-white shadow-[0_0_16px_-4px_rgba(34,211,238,0.6)] backdrop-blur-md">
                  <CategoryGlyph category={item.category} className="h-4 w-4" />
                </span>
                <span className="font-mono-tabular text-xs font-semibold tracking-wider text-white/95">
                  {item.cover.episodeCode} · {item.cover.formatTag}
                </span>
              </div>
              <span className="hidden items-center gap-2 rounded-full border border-cyan-400/30 bg-black/50 px-2.5 py-1 font-mono-tabular text-[10px] font-semibold tracking-widest text-[#67E8F9] backdrop-blur-md sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]" />
                <span>HOLO-CINEMA // STAGE</span>
              </span>
            </div>

            {/* Center Editorial Title Waterline + Frosted Play/Pause Control */}
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-6 pb-16 text-center">
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-label={
                  isPlaying ? 'Pause archive preview' : 'Play archive preview'
                }
                className="group/play flex h-16 w-16 items-center justify-center rounded-full border border-cyan-300/45 bg-white/15 text-white shadow-[0_0_32px_-4px_rgba(34,211,238,0.5),0_12px_36px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-200 hover:scale-110 hover:border-white/70 hover:bg-[#7C3AED]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
              >
                {isPlaying ? (
                  <Pause className="h-6 w-6" strokeWidth={1.75} />
                ) : (
                  <Play
                    className="ml-0.5 h-6 w-6 fill-current"
                    strokeWidth={1.75}
                  />
                )}
              </button>
              <p className="font-display mt-4 max-w-xl text-balance text-xl font-extrabold text-white drop-shadow-sm sm:text-2xl">
                {item.title}
              </p>
              <p className="mt-1 hidden max-w-md text-xs text-slate-200/85 sm:block">
                {item.subtitle}
              </p>
            </div>

            {/* Bottom Player Controls & Interactive Scrubber */}
            <div className="absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="line-clamp-1 rounded-lg border border-white/10 bg-black/55 px-3 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-md">
                  Chapter:{' '}
                  {item.chapters[activeChapterIdx]?.label ?? item.subtitle}
                </p>
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-black/55 px-2.5 py-1.5 font-mono-tabular text-[11px] text-[#67E8F9] backdrop-blur-md">
                  <Volume2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{isPlaying ? 'Preview Playing' : 'Paused'}</span>
                </span>
              </div>

              {/* Scrubber Bar */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-[#7C3AED]"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" strokeWidth={1.75} />
                  ) : (
                    <Play
                      className="ml-0.5 h-3.5 w-3.5 fill-current"
                      strokeWidth={1.75}
                    />
                  )}
                </button>

                <span className="font-mono-tabular text-xs text-slate-300">
                  {formatSecondsToClock(currentTime)}
                </span>

                <div className="relative flex flex-1 items-center">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      style={{ width: `${progressPercent}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4]"
                    />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={totalSeconds}
                    value={currentTime}
                    onChange={handleScrub}
                    aria-label="Seek archive timeline"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                </div>

                <span className="font-mono-tabular text-xs text-slate-400">
                  {item.duration}
                </span>
              </div>

              {/* Clickable Chapter Timestamps */}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {item.chapters.map((chapter, idx) => {
                  const active = idx === activeChapterIdx;
                  return (
                    <button
                      key={chapter.time}
                      type="button"
                      onClick={() => handleJumpChapter(idx)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-[#06B6D4]/60 bg-[#06B6D4]/20 text-white'
                          : 'border-white/10 bg-black/45 text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      <span className="font-mono-tabular text-[#67E8F9]">
                        {chapter.time}
                      </span>
                      <span>{chapter.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Highlights, Takeaways & CTA */}
        <div className="grid grid-cols-1 gap-6 p-6 sm:p-7 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="surface-inner rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <Quote
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#A78BFA]"
                  strokeWidth={1.75}
                />
                <p className="text-sm font-medium leading-relaxed text-slate-100">
                  &ldquo;{item.highlightQuote}&rdquo;
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA]">
                Key Session Takeaways
              </h4>
              <ul className="mt-3 space-y-2.5">
                {item.takeaways.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#06B6D4]"
                      strokeWidth={1.75}
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="surface-inner flex flex-col justify-between rounded-xl border border-white/10 bg-[#12121A] p-5 lg:col-span-5">
            <div>
              <p className="text-xs font-semibold text-[#67E8F9]">
                Experience It Live
              </p>
              <h4 className="font-display mt-1.5 text-lg font-bold text-white">
                {item.nextSessionTarget.title}
              </h4>
              <p className="mt-2 text-xs leading-relaxed text-[#A1A1AA]">
                {item.nextSessionTarget.subtitle}. Every InteractUp session is
                100% free, interactive, and open to students and young
                professionals across India.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onJoinNextSession(item.nextSessionTarget)}
              className="btn-primary-specular mt-6 flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#7C3AED] px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4]"
            >
              <span>Join Next Session</span>
              <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

interface SpatialDeckStageProps {
  items: GalleryArchiveItem[];
  activeIndex: number;
  onChangeIndex: (nextIndex: number) => void;
  onLaunchItem: (item: GalleryArchiveItem) => void;
  reducedMotion: boolean;
}

function getCircularOffset(index: number, active: number, total: number): number {
  if (total <= 1) return 0;
  let diff = index - active;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

function SpatialDeckStage({
  items,
  activeIndex,
  onChangeIndex,
  onLaunchItem,
  reducedMotion,
}: SpatialDeckStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageWidth, setStageWidth] = useState(1100);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const total = items.length;
  const safeIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;
  const centeredItem = items[safeIndex];

  // Track stage container width so card spacing scales cleanly across tablet & desktop widths
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const syncWidth = () => {
      setStageWidth(el.getBoundingClientRect().width || 1100);
    };
    syncWidth();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(syncWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stepPrev = useCallback(() => {
    if (total <= 1) return;
    onChangeIndex((safeIndex - 1 + total) % total);
  }, [onChangeIndex, safeIndex, total]);

  const stepNext = useCallback(() => {
    if (total <= 1) return;
    onChangeIndex((safeIndex + 1) % total);
  }, [onChangeIndex, safeIndex, total]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepNext();
    } else if ((e.key === 'Enter' || e.key === ' ') && centeredItem) {
      // Allow Enter/Space when the stage container itself has focus
      if (e.target === e.currentTarget) {
        e.preventDefault();
        onLaunchItem(centeredItem);
      }
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not hijack clicks on explicit nav buttons
    if ((e.target as HTMLElement).closest('[data-deck-nav="true"]')) return;
    dragStartXRef.current = e.clientX;
    didDragRef.current = false;
    setIsDragging(true);
    setDragOffsetPx(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || dragStartXRef.current === null) return;
    const delta = e.clientX - dragStartXRef.current;
    if (Math.abs(delta) > 7) {
      didDragRef.current = true;
    }
    // Clamp live drag excursion gracefully
    const maxDrag = Math.min(360, stageWidth * 0.45);
    setDragOffsetPx(Math.max(-maxDrag, Math.min(maxDrag, delta)));
  };

  const finishDrag = () => {
    if (!isDragging) return;
    const delta = dragOffsetPx;
    dragStartXRef.current = null;
    setIsDragging(false);
    setDragOffsetPx(0);

    if (total > 1 && Math.abs(delta) > 46) {
      const steps = Math.max(1, Math.round(Math.abs(delta) / 220));
      const direction = delta < 0 ? 1 : -1;
      onChangeIndex((safeIndex + direction * steps + total * 10) % total);
    }

    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  };

  // Responsive curved stage geometry derived from container width
  const cardWidth = Math.min(440, Math.max(276, stageWidth * 0.42));
  const stepX = Math.min(286, Math.max(155, stageWidth * 0.255));
  const dragStepRatio = dragOffsetPx / Math.max(220, stepX);

  return (
    <div className="mt-8">
      {/* Interactive Curved 3D Perspective Stage */}
      <div
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="3D spatial carousel"
        aria-label="Live Experience Gallery 3D Spatial Deck — use Left and Right arrow keys or drag to browse"
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={finishDrag}
        style={{ perspective: '1400px' }}
        className={`relative isolate flex h-[430px] w-full select-none items-center justify-center overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-b from-slate-100/75 via-white/60 to-slate-100/85 outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/[0.08] dark:bg-gradient-to-b dark:from-[#0C0C15]/85 dark:via-[#090910]/70 dark:to-[#0B0B14]/90 sm:h-[465px] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Subtle Spatial Floor Perspective Grid & Center Pedestal Spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-[radial-gradient(ellipse_52%_75%_at_50%_100%,rgba(124,58,237,0.16),rgba(6,182,212,0.09)_45%,transparent_75%)] dark:bg-[radial-gradient(ellipse_52%_75%_at_50%_100%,rgba(124,58,237,0.28),rgba(6,182,212,0.16)_48%,transparent_75%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-8 h-px bg-gradient-to-r from-transparent via-[#6D28D9]/30 to-transparent dark:via-[#22D3EE]/35"
        />

        {/* Top Stage Telemetry Header */}
        <div className="pointer-events-none absolute inset-x-5 top-4 z-30 flex items-center justify-between gap-3 sm:inset-x-7">
          <span className="inline-flex items-center gap-2 font-mono-tabular text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-600 dark:text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-[#0891B2] shadow-[0_0_8px_rgba(6,182,212,0.85)] dark:bg-[#22D3EE]" />
            <span>
              DECK {String(safeIndex + 1).padStart(2, '0')} /{' '}
              {String(total).padStart(2, '0')}
            </span>
          </span>
          <span className="hidden items-center gap-1.5 font-mono-tabular text-[10px] font-medium tracking-wider text-slate-500 dark:text-slate-400 sm:inline-flex">
            <MoveHorizontal className="h-3.5 w-3.5 text-[#6D28D9] dark:text-[#22D3EE]" />
            <span>DRAG · ARROW KEYS · CLICK CENTER TO LAUNCH</span>
          </span>
        </div>

        {/* Left / Right Curved Stage Navigation Controls */}
        {total > 1 && (
          <>
            <button
              type="button"
              data-deck-nav="true"
              onClick={stepPrev}
              aria-label="Previous gallery experience"
              className="absolute left-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-300/80 bg-white/90 text-slate-800 shadow-lg backdrop-blur-xl transition-all hover:scale-105 hover:border-[#6D28D9]/55 hover:text-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/15 dark:bg-[#11111B]/90 dark:text-white dark:hover:border-[#22D3EE]/60 dark:hover:text-[#67E8F9] sm:left-5"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              data-deck-nav="true"
              onClick={stepNext}
              aria-label="Next gallery experience"
              className="absolute right-3 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-300/80 bg-white/90 text-slate-800 shadow-lg backdrop-blur-xl transition-all hover:scale-105 hover:border-[#6D28D9]/55 hover:text-[#6D28D9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/15 dark:bg-[#11111B]/90 dark:text-white dark:hover:border-[#22D3EE]/60 dark:hover:text-[#67E8F9] sm:right-5"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
            </button>
          </>
        )}

        {/* Curved 3D Card Array */}
        <div
          style={{ transformStyle: 'preserve-3d' }}
          className="relative flex h-full w-full items-center justify-center"
        >
          {items.map((item, idx) => {
            const rawOffset = getCircularOffset(idx, safeIndex, total);
            const d = rawOffset + dragStepRatio;
            const absD = Math.abs(d);
            const isVisible = absD <= 2.45;
            const isCentered = rawOffset === 0;

            if (!isVisible) return null;

            // Smooth curved arc: center faces forward at full scale; flanking cards angle cleanly inward and recess in Z
            const clampedD = Math.max(-2.4, Math.min(2.4, d));
            const translateX =
              Math.sign(clampedD) *
              (Math.min(1, Math.abs(clampedD)) * stepX +
                Math.max(0, Math.abs(clampedD) - 1) * stepX * 0.72);
            const translateZ =
              60 - Math.min(1, absD) * 165 - Math.max(0, absD - 1) * 145;
            const rotateY = -Math.max(-52, Math.min(52, clampedD * 30));
            const scale = Math.max(0.68, 1 - absD * 0.13);
            const opacity =
              absD <= 1.25
                ? 1 - absD * 0.16
                : Math.max(0, 0.8 - (absD - 1.25) * 0.68);
            const zIndex = Math.round(25 - absD * 6);

            return (
              <motion.button
                key={item.id}
                type="button"
                aria-label={
                  isCentered
                    ? `Launch cinema preview for ${item.title}`
                    : `Center ${item.title} in spatial deck`
                }
                aria-current={isCentered ? 'true' : undefined}
                onClick={() => {
                  if (didDragRef.current) return;
                  if (isCentered) {
                    onLaunchItem(item);
                  } else {
                    onChangeIndex(idx);
                  }
                }}
                animate={{
                  x: translateX,
                  z: translateZ,
                  rotateY,
                  scale,
                  opacity,
                }}
                transition={
                  isDragging || reducedMotion
                    ? { duration: 0 }
                    : {
                        type: 'spring',
                        stiffness: 260,
                        damping: 28,
                        mass: 0.75,
                      }
                }
                style={{
                  width: `${cardWidth}px`,
                  zIndex,
                  backgroundImage: item.cover.mesh,
                  transformStyle: 'preserve-3d',
                }}
                className={`group absolute flex h-[310px] flex-col justify-between overflow-hidden rounded-2xl border bg-[#0B0B14] p-5 text-left text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] sm:h-[332px] sm:p-6 ${
                  isCentered
                    ? 'holo-glass-border border-cyan-300/45 shadow-[0_26px_64px_-20px_rgba(0,0,0,0.68),0_0_40px_-14px_rgba(34,211,238,0.45)]'
                    : 'border-white/15 shadow-[0_20px_48px_-24px_rgba(0,0,0,0.65)] hover:border-white/35'
                }`}
              >
                {/* Geometric SVG Pattern Backdrop */}
                <GeometricCoverBackdrop
                  pattern={item.cover.pattern}
                  accentHex={item.cover.accentHex}
                  idPrefix={`deck-${item.id}`}
                />

                {/* Editorial Contrast Scrim */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                    isCentered
                      ? 'bg-gradient-to-t from-[#05050B]/92 via-[#06060C]/28 to-black/15'
                      : 'bg-gradient-to-t from-[#05050B]/95 via-[#06060C]/55 to-black/35'
                  }`}
                />

                {isCentered && (
                  <SpatialCornerBrackets tone="violet" insetClass="inset-2" />
                )}

                {/* Top Row: Category + Episode Code + Format Tag */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/40 text-white backdrop-blur-md"
                      style={{ color: item.cover.accentHex }}
                    >
                      <CategoryGlyph
                        category={item.category}
                        className="h-4 w-4"
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[11px] font-semibold text-white/95">
                        {item.category}
                      </p>
                      <p className="font-mono-tabular text-[10px] tracking-wider text-white/65">
                        {item.cover.episodeCode}
                      </p>
                    </div>
                  </div>

                  <span className="font-mono-tabular shrink-0 rounded-lg border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-100 backdrop-blur-md">
                    {item.cover.formatTag}
                  </span>
                </div>

                {/* Centered Play Trigger on Active Card */}
                {isCentered && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative z-10 my-auto flex justify-center"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full border border-cyan-300/50 bg-white/15 text-white shadow-[0_0_28px_-4px_rgba(34,211,238,0.55),0_10px_28px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-transform duration-200 group-hover:scale-110 group-hover:bg-[#7C3AED]/80">
                      <Play
                        className="ml-0.5 h-5 w-5 fill-current"
                        strokeWidth={1.75}
                      />
                    </span>
                  </div>
                )}

                {/* Bottom Editorial Typography Lockup */}
                <div className="relative z-10">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-white/75">
                    <span
                      style={{ color: item.cover.accentHex }}
                      className="font-semibold"
                    >
                      {item.format}
                    </span>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <span className="truncate">{item.locationOrCohort}</span>
                  </div>

                  <h3 className="font-display mt-1.5 line-clamp-2 text-balance text-xl font-extrabold leading-[1.1] tracking-[-0.03em] text-white sm:text-2xl">
                    {item.title}
                  </h3>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-200/85">
                    {item.subtitle}
                  </p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom Active Deck Telemetry & Direct Jump Scrub Dots */}
      {centeredItem && (
        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-[#A1A1AA]">
            <span className="font-mono-tabular font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
              {centeredItem.cover.episodeCode}
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ·
            </span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {centeredItem.title}
            </span>
            <button
              type="button"
              onClick={() => onLaunchItem(centeredItem)}
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-[#6D28D9]/30 bg-[#6D28D9]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9] transition-colors hover:bg-[#6D28D9] hover:text-white dark:border-[#06B6D4]/35 dark:bg-[#06B6D4]/15 dark:text-[#67E8F9] dark:hover:bg-[#06B6D4] dark:hover:text-slate-950"
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Launch Cinema</span>
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Select featured gallery item"
            className="flex flex-wrap items-center justify-center gap-1.5"
          >
            {items.map((item, idx) => {
              const active = idx === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Jump to ${item.title}`}
                  onClick={() => onChangeIndex(idx)}
                  className={`h-2 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                    active
                      ? 'w-6 bg-gradient-to-r from-[#6D28D9] to-[#0891B2] dark:from-[#8B5CF6] dark:to-[#22D3EE]'
                      : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-white/20 dark:hover:bg-white/40'
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export function LiveExperienceGallery({
  onOpenRegistration,
}: LiveExperienceGalleryProps) {
  const isMobile = useIsMobile();
  const prefersReducedMotion = useSafeReducedMotion();
  const { playClick } = useSpatialExperience();

  const [selectedCategory, setSelectedCategory] =
    useState<GalleryCategory>('All Archive');
  const [userViewMode, setUserViewMode] = useState<GalleryViewMode | null>(
    null
  );
  const [deckIndex, setDeckIndex] = useState(0);
  const [activeItem, setActiveItem] = useState<GalleryArchiveItem | null>(null);

  // Default to Spatial 3D Deck on desktop (>= 768px) and Classic Grid on mobile (< 768px)
  const viewMode: GalleryViewMode =
    userViewMode ?? (isMobile ? 'grid' : 'spatial');

  const filteredItems =
    selectedCategory === 'All Archive'
      ? GALLERY_ARCHIVE_ITEMS
      : GALLERY_ARCHIVE_ITEMS.filter(
          (item) => item.category === selectedCategory
        );

  const isFourItemCategory = filteredItems.length === 4;

  const handleSelectCategory = (category: GalleryCategory) => {
    if (category !== selectedCategory) playClick();
    setSelectedCategory(category);
    setDeckIndex(0);
  };

  const handleJoinFromModal = (target: RegistrationTarget) => {
    setActiveItem(null);
    onOpenRegistration(target);
  };

  return (
    <section id="gallery" className="scroll-mt-28 py-24 md:py-32">
      <RevealSection className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-[#6D28D9] dark:text-[#06B6D4]">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-600 dark:text-violet-400">
                <Film className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <ScrambleText
                text={`Community Live Archive · ${GALLERY_ARCHIVE_ITEMS.length} Featured Moments`}
                trigger="inView"
              />
            </div>
            <h2 className="font-display mt-2.5 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-slate-950 dark:text-white sm:text-4xl lg:text-[2.65rem]">
              The Live Experience Gallery
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-600 dark:text-[#A1A1AA] sm:text-base">
            Step inside past Mock Press simulations, executive Leader Talks,
            high-voltage debate battles, and city meetups—click any cover to
            launch the interactive cinema preview.
          </p>
        </div>

        {/* Category Filters + Sleek Spatial 3D Deck / Classic Grid View Toggle */}
        <div className="mt-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          {/* Horizontal Category Filter Pills */}
          <div
            role="tablist"
            aria-label="Filter Live Experience Gallery by category"
            className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto whitespace-nowrap px-4 pb-1 sm:mx-0 sm:px-0 lg:pb-0"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              const count =
                category === 'All Archive'
                  ? GALLERY_ARCHIVE_ITEMS.length
                  : GALLERY_ARCHIVE_ITEMS.filter(
                      (i) => i.category === category
                    ).length;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleSelectCategory(category)}
                  className={`relative inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] sm:text-sm ${
                    isSelected
                      ? 'border-transparent text-white'
                      : 'border-slate-200/80 bg-white text-slate-700 hover:border-[#6D28D9]/45 hover:text-[#0F172A] dark:border-white/10 dark:bg-[#111116] dark:text-slate-300 dark:hover:border-[#06B6D4]/50 dark:hover:text-white'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="gallery-active-filter-pill"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="btn-primary-specular absolute inset-0 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#0891B2] dark:from-[#7C3AED] dark:to-[#06B6D4]"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                  <span
                    className={`relative z-10 font-mono-tabular text-[11px] ${
                      isSelected
                        ? 'text-white/85'
                        : 'text-slate-500 dark:text-[#A1A1AA]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sleek View Toggle: Spatial 3D Deck vs Classic Grid */}
          <div
            role="tablist"
            aria-label="Gallery presentation mode"
            className="surface-inner inline-flex w-fit shrink-0 items-center gap-1 self-start rounded-full border border-slate-200/85 bg-slate-100/90 p-1 dark:border-white/[0.09] dark:bg-[#111116] lg:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'spatial'}
              onClick={() => {
                if (viewMode !== 'spatial') playClick();
                setUserViewMode('spatial');
              }}
              className={`relative inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                viewMode === 'spatial'
                  ? 'text-white'
                  : 'text-slate-600 hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-white'
              }`}
            >
              {viewMode === 'spatial' && (
                <motion.span
                  layoutId="gallery-view-mode-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="btn-primary-specular absolute inset-0 rounded-full bg-[#6D28D9] dark:bg-[#7C3AED]"
                />
              )}
              <Layers className="relative z-10 h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="relative z-10">Spatial 3D Deck</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'grid'}
              onClick={() => {
                if (viewMode !== 'grid') playClick();
                setUserViewMode('grid');
              }}
              className={`relative inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                viewMode === 'grid'
                  ? 'text-white'
                  : 'text-slate-600 hover:text-[#0F172A] dark:text-[#A1A1AA] dark:hover:text-white'
              }`}
            >
              {viewMode === 'grid' && (
                <motion.span
                  layoutId="gallery-view-mode-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="btn-primary-specular absolute inset-0 rounded-full bg-[#6D28D9] dark:bg-[#7C3AED]"
                />
              )}
              <LayoutGrid
                className="relative z-10 h-3.5 w-3.5"
                strokeWidth={1.75}
              />
              <span className="relative z-10">Classic Grid</span>
            </button>
          </div>
        </div>

        {/* Presentation Surface: Spatial 3D Deck OR Classic Editorial Grid */}
        <AnimatePresence mode="wait" initial={false}>
          {viewMode === 'spatial' ? (
            <motion.div
              key={`spatial-${selectedCategory}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              <SpatialDeckStage
                items={filteredItems}
                activeIndex={deckIndex}
                onChangeIndex={setDeckIndex}
                onLaunchItem={setActiveItem}
                reducedMotion={Boolean(prefersReducedMotion)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="classic-grid"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              layout
              className={`mt-7 grid grid-cols-1 gap-5 ${
                isFourItemCategory
                  ? 'sm:grid-cols-2'
                  : 'sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              <AnimatePresence mode="popLayout">
                {filteredItems.map((item) => {
                  const spanWide =
                    selectedCategory === 'All Archive' &&
                    item.featuredSpan === 'wide';
                  const isReel = item.category === 'Reels & Clips';

                  return (
                    <motion.button
                      key={item.id}
                      layout
                      type="button"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                      onClick={() => setActiveItem(item)}
                      style={{ backgroundImage: item.cover.mesh }}
                      className={`surface-elevated group relative flex min-h-[268px] flex-col justify-between overflow-hidden rounded-2xl border border-slate-900/12 bg-[#0B0B14] p-5 text-left text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/[0.09] dark:hover:border-white/25 sm:min-h-[288px] sm:p-6 ${
                        spanWide ? 'lg:col-span-2' : ''
                      }`}
                    >
                      {/* Subtle Geometric SVG Grid / Wave / Orbit Overlay */}
                      <GeometricCoverBackdrop
                        pattern={item.cover.pattern}
                        accentHex={item.cover.accentHex}
                        idPrefix={`card-${item.id}`}
                      />

                      {/* Subtle Bottom Editorial Scrim for 4.5:1 Contrast */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#06060C]/92 via-[#06060C]/35 to-black/10 transition-opacity duration-200 group-hover:via-[#06060C]/25"
                      />

                      {/* Top Row: Category Icon Container + Duration/Format Tag */}
                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-black/35 text-white backdrop-blur-md transition-colors group-hover:border-white/30"
                            style={{ color: item.cover.accentHex }}
                          >
                            <CategoryGlyph
                              category={item.category}
                              className="h-4 w-4"
                            />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[11px] font-semibold text-white/95">
                              {item.category}
                            </p>
                            <p className="font-mono-tabular text-[10px] tracking-wider text-white/60">
                              {item.cover.episodeCode}
                            </p>
                          </div>
                        </div>

                        <span className="font-mono-tabular shrink-0 rounded-lg border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-100 backdrop-blur-md">
                          {item.cover.formatTag}
                        </span>
                      </div>

                      {/* Frosted-Glass Play Button Overlay */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute right-5 top-1/2 z-10 -translate-y-1/2 sm:right-6"
                      >
                        <span
                          className={`flex items-center justify-center rounded-full border border-white/30 bg-white/15 text-white shadow-[0_8px_32px_rgba(0,0,0,0.45)] backdrop-blur-xl transition-all duration-200 ease-out group-hover:scale-110 group-hover:border-white/55 group-hover:bg-white/25 ${
                            isReel
                              ? 'h-13 w-13 opacity-95'
                              : 'h-12 w-12 scale-90 opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          <Play
                            className="ml-0.5 h-5 w-5 fill-current"
                            strokeWidth={1.75}
                          />
                        </span>
                      </div>

                      {/* Bottom Editorial Typography Lockup */}
                      <div className="relative z-10 mt-10 pr-14 sm:pr-16">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-medium text-white/75">
                          <span
                            style={{ color: item.cover.accentHex }}
                            className="font-semibold"
                          >
                            {item.format}
                          </span>
                          <span aria-hidden="true" className="text-white/35">
                            ·
                          </span>
                          <span className="truncate">
                            {item.locationOrCohort}
                          </span>
                        </div>

                        <h3
                          className={`font-display mt-1.5 text-balance font-extrabold leading-[1.08] tracking-[-0.03em] text-white ${
                            spanWide
                              ? 'text-2xl sm:text-[1.7rem]'
                              : 'text-xl sm:text-[1.35rem]'
                          }`}
                        >
                          {item.title}
                        </h3>

                        <p className="mt-1.5 line-clamp-2 max-w-xl text-xs leading-relaxed text-slate-200/85">
                          {item.subtitle}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </RevealSection>

      {/* Cinema Modal */}
      <AnimatePresence>
        {activeItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cinema-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setActiveItem(null)}
              className="fixed inset-0 bg-slate-950/80 backdrop-blur-md dark:bg-black/85"
            />
            <CinemaModalContent
              key={activeItem.id}
              item={activeItem}
              onClose={() => setActiveItem(null)}
              onJoinNextSession={handleJoinFromModal}
            />
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
