'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  Compass,
  LogIn,
  Menu,
  Moon,
  Scan,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { ScrambleText } from '@/components/ui/ScrambleText';

export type ActiveViewMode = 'community' | 'immersion';

interface NavbarProps {
  viewMode: ActiveViewMode;
  onChangeViewMode: (mode: ActiveViewMode) => void;
  onOpenTeamLogin: () => void;
  onOpenCommandMenu: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const NAV_LINKS = [
  { label: 'Programs', subtitle: 'Growth promise & active tracks', sectionId: 'programs' },
  { label: 'Skill Studio', subtitle: 'Speaker booth, streak & LinkedIn lab', sectionId: 'skill-studio' },
  { label: 'Gallery', subtitle: 'Live keynotes, debates & reels', sectionId: 'gallery' },
  { label: 'Community', subtitle: 'Live hub & National Core Committee', sectionId: 'live-hub' },
];

export function Navbar({
  viewMode,
  onChangeViewMode,
  onOpenTeamLogin,
  onOpenCommandMenu,
  onNavigateSection,
}: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { playClick, xrayMode, toggleXrayMode } = useSpatialExperience();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ctaHovered, setCtaHovered] = useState(false);

  const isImmersion = viewMode === 'immersion';

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const handleLinkClick = (sectionId: string) => {
    playClick();
    setMobileOpen(false);
    onNavigateSection(sectionId);
  };

  const handleImmersionToggle = () => {
    setMobileOpen(false);
    onChangeViewMode(isImmersion ? 'community' : 'immersion');
  };

  const handleScrollToEstimator = () => {
    setMobileOpen(false);
    const el = document.getElementById('immersion-budget-estimator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header className="sticky top-3 z-50 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className={`surface-elevated holo-glass-border relative flex items-center justify-between gap-2 rounded-full border px-3 py-1.5 backdrop-blur-xl saturate-150 transition-colors sm:gap-3 sm:px-5 sm:py-2 ${
            isImmersion
              ? 'holo-glass-amber border-amber-500/20 bg-white/86 dark:border-amber-400/15 dark:bg-[#0E0F1B]/80'
              : 'border-slate-200/70 bg-white/86 dark:border-white/[0.08] dark:bg-[#111116]/78'
          }`}
        >
          {/* Left Zone: Brand Logo + Wordmark (plus Back to Student Community pill on md+ when in Immersion view) */}
          <div className="flex min-w-0 shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                if (isImmersion) {
                  onChangeViewMode('community');
                }
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group flex min-h-[44px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9]"
              aria-label="InteractUp Home"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105 ${
                  isImmersion
                    ? 'bg-gradient-to-br from-amber-400 to-indigo-600 text-slate-950'
                    : 'bg-gradient-to-br from-[#6D28D9] to-[#0891B2] text-white dark:from-[#7C3AED] dark:to-[#06B6D4]'
                }`}
              >
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </span>
              <span className="font-display text-lg font-bold tracking-tight text-[#0F172A] dark:text-white">
                Interact
                <span
                  className={
                    isImmersion
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-[#6D28D9] dark:text-[#06B6D4]'
                  }
                >
                  Up
                </span>
              </span>
            </button>

            {isImmersion && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onChangeViewMode('community');
                }}
                className="hidden min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-slate-200/90 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-[#0F172A] transition-colors hover:border-amber-500/50 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-white lg:inline-flex"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Student Community</span>
              </button>
            )}
          </div>

          {/* Center Zone (Desktop lg+): 4 Clean Links + Distinct University Immersion Pill */}
          {!isImmersion && (
            <nav
              aria-label="Primary Navigation"
              className="hidden items-center gap-0.5 lg:flex xl:gap-1.5"
            >
              {NAV_LINKS.map((item) => (
                <button
                  key={item.sectionId}
                  type="button"
                  onClick={() => handleLinkClick(item.sectionId)}
                  className="min-h-[44px] shrink-0 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
                >
                  {item.label}
                </button>
              ))}

              <button
                type="button"
                onClick={handleImmersionToggle}
                aria-pressed={isImmersion}
                className="ml-1 inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-500/40 bg-amber-500/10 px-3.5 py-1.5 text-xs font-semibold text-amber-800 transition-all duration-200 hover:border-amber-600 hover:bg-amber-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:border-amber-400/35 dark:bg-amber-400/10 dark:text-amber-300 dark:hover:border-amber-400 dark:hover:bg-amber-400/20"
              >
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span>University Immersion</span>
              </button>
            </nav>
          )}

          {/* Right Zone: Mobile/Tablet (< lg) = Theme Toggle + Search/Jump + Hamburger; Desktop (lg+) = + Team Login + Primary CTA */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => {
                playClick();
                toggleTheme();
              }}
              aria-label={
                theme === 'dark'
                  ? 'Switch to Editorial Daylight light theme'
                  : 'Switch to Midnight Neon dark theme'
              }
              title={
                theme === 'dark'
                  ? 'Switch to Editorial Daylight'
                  : 'Switch to Midnight Neon'
              }
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-slate-50/90 text-slate-700 transition-colors hover:border-slate-300 hover:bg-white hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-white/20 dark:hover:bg-white/[0.08] dark:hover:text-white"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Holographic Blueprint / X-Ray Vision HUD Toggle (Shift + X) */}
            <button
              type="button"
              onClick={toggleXrayMode}
              aria-pressed={xrayMode}
              aria-label={
                xrayMode
                  ? 'Exit Holographic Blueprint X-Ray Vision (Shift + X)'
                  : 'Enable Holographic Blueprint X-Ray Vision (Shift + X)'
              }
              title="Holographic Blueprint / X-Ray Vision (Shift+X)"
              className={`hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] sm:flex ${
                xrayMode
                  ? 'border-cyan-500/65 bg-cyan-500/14 text-[#0E7490] shadow-[0_0_18px_-4px_rgba(6,182,212,0.55)] dark:border-cyan-400/65 dark:bg-cyan-400/18 dark:text-[#67E8F9]'
                  : 'border-slate-200/90 bg-slate-50/90 text-slate-600 hover:border-cyan-500/45 hover:bg-white hover:text-[#0E7490] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-cyan-400/50 dark:hover:bg-white/[0.08] dark:hover:text-[#67E8F9]'
              }`}
            >
              <Scan className="h-4 w-4" />
            </button>

            {/* Quick Command Palette Trigger (Icon on mobile/tablet, pill with ⌘K on lg+) */}
            <button
              type="button"
              onClick={() => {
                playClick();
                setMobileOpen(false);
                onOpenCommandMenu();
              }}
              aria-label="Open Quick Command Palette (Command or Control K)"
              title="Quick Command Palette (⌘K / Ctrl+K)"
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-slate-200/90 bg-slate-50/90 text-slate-600 transition-colors hover:border-[#6D28D9]/40 hover:bg-white hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:border-[#06B6D4]/50 dark:hover:bg-white/[0.08] dark:hover:text-white lg:w-auto lg:px-3"
            >
              <Search className="h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#06B6D4]" />
              <span className="hidden text-xs font-medium text-slate-500 dark:text-slate-400 xl:inline">
                Jump
              </span>
              <kbd className="hidden rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono-tabular text-[10px] font-bold text-slate-600 shadow-[0_1px_0_rgba(15,23,42,0.06)] dark:border-white/15 dark:bg-white/[0.08] dark:text-slate-300 lg:inline-block">
                ⌘K
              </kbd>
            </button>

            {/* Desktop Team Login */}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenTeamLogin();
              }}
              className="hidden min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100/90 hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:text-slate-300 dark:hover:bg-white/[0.06] dark:hover:text-white lg:inline-flex"
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden xl:inline">Team Login</span>
              <span className="xl:hidden">Login</span>
            </button>

            {/* Desktop Primary CTA */}
            {isImmersion ? (
              <button
                type="button"
                onClick={handleScrollToEstimator}
                onMouseEnter={() => setCtaHovered(true)}
                onMouseLeave={() => setCtaHovered(false)}
                className="btn-amber-specular hidden min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-4 text-sm font-bold text-slate-950 transition-all duration-200 hover:from-amber-300 hover:to-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 lg:inline-flex"
              >
                <Building2 className="h-4 w-4 shrink-0" />
                <ScrambleText
                  text="Estimate Cohort"
                  trigger="hover"
                  hovered={ctaHovered}
                  lockWidth
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleLinkClick('find-your-circle')}
                onMouseEnter={() => setCtaHovered(true)}
                onMouseLeave={() => setCtaHovered(false)}
                className="btn-primary-specular hidden min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#6D28D9] px-4 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#5B21B6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0891B2] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9] dark:focus-visible:ring-offset-[#07070A] lg:inline-flex"
              >
                <Compass className="h-4 w-4 shrink-0" />
                <ScrambleText
                  text="Find Circle"
                  trigger="hover"
                  hovered={ctaHovered}
                  lockWidth
                />
              </button>
            )}

            {/* Mobile / Tablet Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200/90 bg-slate-50/90 text-[#0F172A] transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6D28D9] dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.1] lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Smooth Full-Screen Glassmorphic Mobile Drawer (< lg) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile Navigation Drawer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[70] flex min-h-[100dvh] flex-col bg-[#FAFAFC]/96 backdrop-blur-2xl dark:bg-[#07070A]/96 lg:hidden"
          >
            {/* Subtle Ambient Drawer Glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-72 bg-[radial-gradient(ellipse_at_top,rgba(109,40,217,0.16),rgba(8,145,178,0.08)_50%,transparent_75%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(124,58,237,0.24),rgba(6,182,212,0.12)_50%,transparent_75%)]"
            />

            {/* Sticky Drawer Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-slate-200/80 px-5 py-4 dark:border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-full ${
                    isImmersion
                      ? 'bg-gradient-to-br from-amber-400 to-indigo-600 text-slate-950'
                      : 'bg-gradient-to-br from-[#6D28D9] to-[#0891B2] text-white dark:from-[#7C3AED] dark:to-[#06B6D4]'
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </span>
                <div>
                  <span className="font-display block text-lg font-bold leading-none tracking-tight text-[#0F172A] dark:text-white">
                    Interact
                    <span
                      className={
                        isImmersion
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-[#6D28D9] dark:text-[#06B6D4]'
                      }
                    >
                      Up
                    </span>
                  </span>
                  <span className="font-mono-tabular mt-0.5 block text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#A1A1AA]">
                    {isImmersion ? 'Executive Institutional' : 'Student Community'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label="Toggle theme"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/90 bg-white text-slate-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
                >
                  {theme === 'dark' ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation drawer"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200/90 bg-white text-[#0F172A] dark:border-white/10 dark:bg-white/[0.06] dark:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Internally Scrollable Navigation Body */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 overflow-y-auto px-5 py-6"
            >
              {isImmersion && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onChangeViewMode('community');
                  }}
                  className="mb-5 flex min-h-[52px] w-full items-center justify-between rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-left text-sm font-bold text-amber-800 transition-colors hover:bg-amber-500/15 dark:border-amber-400/35 dark:bg-amber-400/12 dark:text-amber-300"
                >
                  <span className="flex items-center gap-2.5">
                    <ArrowLeft className="h-4 w-4 shrink-0" />
                    <span>Back to Student Community</span>
                  </span>
                  <span className="font-mono-tabular text-[10px] uppercase tracking-wider opacity-80">
                    Home
                  </span>
                </button>
              )}

              <p className="font-mono-tabular mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#A1A1AA]">
                Explore InteractUp
              </p>

              <nav aria-label="Mobile Primary Navigation" className="space-y-2">
                {NAV_LINKS.map((item) => (
                  <button
                    key={item.sectionId}
                    type="button"
                    onClick={() => handleLinkClick(item.sectionId)}
                    className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 text-left transition-colors hover:border-[#6D28D9]/40 hover:bg-slate-50 dark:border-white/[0.08] dark:bg-[#111116] dark:hover:border-white/20"
                  >
                    <span className="min-w-0">
                      <span className="font-display block text-base font-bold text-[#0F172A] dark:text-white">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-[#A1A1AA]">
                        {item.subtitle}
                      </span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#06B6D4]" />
                  </button>
                ))}
              </nav>

              {/* Highlighted University Immersion Program Switcher Card */}
              <div className="mt-6">
                <p className="font-mono-tabular mb-3 text-[11px] font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                  Institutional Flagship
                </p>
                <button
                  type="button"
                  onClick={handleImmersionToggle}
                  className={`relative flex w-full flex-col gap-2 overflow-hidden rounded-2xl border p-4 text-left transition-all ${
                    isImmersion
                      ? 'border-amber-500/55 bg-gradient-to-br from-amber-500/18 via-amber-500/10 to-indigo-600/12 dark:border-amber-400/45 dark:from-amber-500/18 dark:via-[#141526] dark:to-indigo-500/15'
                      : 'border-amber-500/35 bg-gradient-to-br from-amber-500/12 via-white to-indigo-500/[0.06] dark:border-amber-400/25 dark:from-amber-500/12 dark:via-[#12131F] dark:to-indigo-500/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                      <Building2 className="h-4 w-4 shrink-0" />
                      <span>University Immersion Program</span>
                    </span>
                    <span className="rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-0.5 font-mono-tabular text-[10px] font-bold text-amber-900 dark:text-amber-200">
                      {isImmersion ? 'ACTIVE VIEW' : 'NEW DELHI'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    2–7 day experiential leadership immersion for Deans, IQAC &amp; Placement Cells — starting ₹3,000/student/day.
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>
                      {isImmersion
                        ? 'Switch back to Student Community'
                        : 'Open University Immersion Suite'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              </div>

              {/* Secondary Utility Actions */}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenCommandMenu();
                  }}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-xs font-semibold text-[#0F172A] dark:border-white/[0.08] dark:bg-[#111116] dark:text-slate-200"
                >
                  <Search className="h-4 w-4 text-[#6D28D9] dark:text-[#06B6D4]" />
                  <span>Quick Jump</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenTeamLogin();
                  }}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200/80 bg-white px-3 py-2.5 text-xs font-semibold text-[#0F172A] dark:border-white/[0.08] dark:bg-[#111116] dark:text-slate-200"
                >
                  <LogIn className="h-4 w-4 text-[#6D28D9] dark:text-[#06B6D4]" />
                  <span>Team Login</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleXrayMode();
                    setMobileOpen(false);
                  }}
                  aria-pressed={xrayMode}
                  className={`col-span-2 flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    xrayMode
                      ? 'border-cyan-500/60 bg-cyan-500/14 text-[#0E7490] dark:border-cyan-400/55 dark:bg-cyan-400/15 dark:text-[#67E8F9]'
                      : 'border-slate-200/80 bg-white text-[#0F172A] dark:border-white/[0.08] dark:bg-[#111116] dark:text-slate-200'
                  }`}
                >
                  <Scan className="h-4 w-4 text-[#0891B2] dark:text-[#22D3EE]" />
                  <span>
                    {xrayMode
                      ? 'Holographic X-Ray Vision: ON (Tap to Exit)'
                      : 'Holographic Blueprint / X-Ray Vision'}
                  </span>
                </button>
              </div>
            </motion.div>

            {/* Pinned Bottom Primary CTA */}
            <div className="shrink-0 border-t border-slate-200/80 bg-white/95 px-5 py-4 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0B0B10]/95">
              {isImmersion ? (
                <button
                  type="button"
                  onClick={handleScrollToEstimator}
                  className="btn-amber-specular flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 px-6 py-3 text-sm font-bold text-slate-950 transition-all hover:from-amber-300 hover:to-amber-400"
                >
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span>Estimate Cohort Investment</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleLinkClick('find-your-circle')}
                  className="btn-primary-specular flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#6D28D9] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-[#5B21B6] dark:bg-[#7C3AED] dark:hover:bg-[#6D28D9]"
                >
                  <Compass className="h-4 w-4 shrink-0" />
                  <span>Find Your Circle</span>
                  <ArrowRight className="h-4 w-4 shrink-0" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
