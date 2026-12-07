'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  Calculator,
  Command,
  Compass,
  Cpu,
  Crown,
  Film,
  Flame,
  LogIn,
  MessageCircle,
  Mic,
  Moon,
  Radio,
  Scan,
  Search,
  Share2,
  Sparkles,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';
import { useSpatialExperience } from '@/components/SpatialExperienceProvider';
import { useToast } from '@/components/ui/ToastProvider';
import { ActiveViewMode } from '@/components/Navbar';
import { StudioTabId } from '@/components/skill-studio/SkillStudioSection';
import { RegistrationTarget } from '@/lib/interactup-data';
import { SpatialCornerBrackets } from '@/components/ui/SpatialCornerBrackets';
import { ScrambleText } from '@/components/ui/ScrambleText';
import { useSpecularGlass } from '@/hooks/use-specular-glass';

interface QuickCommandMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  viewMode: ActiveViewMode;
  onChangeViewMode: (mode: ActiveViewMode) => void;
  onJumpToStudioTab: (tab: StudioTabId) => void;
  onNavigateSection: (sectionId: string) => void;
  onEnterImmersion: (targetSectionId?: string) => void;
  onOpenRegistration: (target: RegistrationTarget) => void;
  onOpenTeamLogin: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  description: string;
  category: 'Mission Tools' | 'Community & Spaces' | 'System Controls';
  keywords: string[];
  shortcut?: string;
  accent?: 'violet' | 'cyan' | 'amber' | 'emerald';
  icon: React.ComponentType<{ className?: string }>;
  action: () => void;
}

/**
 * Lightweight fuzzy scorer supporting exact matches, word-prefix matches,
 * multi-token queries ("imm est"), and ordered character subsequences ("spkbth", "strk").
 */
function scoreFuzzyString(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  const t = target.toLowerCase();
  if (!q) return 1;
  if (t === q) return 220;
  if (t.startsWith(q)) return 170;

  const subIdx = t.indexOf(q);
  if (subIdx !== -1) {
    const isWordStart = subIdx === 0 || /[\s\-_/]/.test(t[subIdx - 1]);
    return isWordStart ? 145 : 115 - Math.min(subIdx, 30);
  }

  // Multi-word token matching (every whitespace-separated token must match)
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    let tokenTotal = 0;
    for (const token of tokens) {
      const idx = t.indexOf(token);
      if (idx === -1) {
        tokenTotal = 0;
        break;
      }
      const isBoundary = idx === 0 || /[\s\-_/]/.test(t[idx - 1]);
      tokenTotal += isBoundary ? 42 : 26;
    }
    if (tokenTotal > 0) return 60 + tokenTotal;
  }

  // Ordered subsequence fuzzy match (e.g. "spkbth" -> "30s Speaker Booth")
  let qi = 0;
  let consecutive = 0;
  let score = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      const isBoundary = ti === 0 || /[\s\-_/]/.test(t[ti - 1]);
      score += 10 + consecutive * 4 + (isBoundary ? 8 : 0);
    } else {
      consecutive = 0;
    }
  }

  if (qi < q.length) return 0;
  return score;
}

function computeCommandRelevance(query: string, item: CommandItem): number {
  const q = query.trim();
  if (!q) return 1;

  const labelScore = scoreFuzzyString(q, item.label) * 1.45;
  const descScore = scoreFuzzyString(q, item.description) * 0.9;
  const catScore = scoreFuzzyString(q, item.category) * 0.7;
  const keywordScore = item.keywords.reduce(
    (best, kw) => Math.max(best, scoreFuzzyString(q, kw) * 1.15),
    0
  );

  // Also test combined haystack for cross-field multi-token queries (e.g. "circle quiz")
  const combined = `${item.label} ${item.description} ${item.keywords.join(' ')}`;
  const combinedScore = scoreFuzzyString(q, combined) * 0.85;

  return Math.max(labelScore, descScore, catScore, keywordScore, combinedScore);
}

const ACCENT_ICON_CLASSES: Record<
  NonNullable<CommandItem['accent']>,
  string
> = {
  violet:
    'border-[#6D28D9]/25 bg-[#6D28D9]/10 text-[#6D28D9] dark:border-[#8B5CF6]/30 dark:bg-[#7C3AED]/15 dark:text-[#C4B5FD]',
  cyan: 'border-[#0891B2]/25 bg-[#0891B2]/10 text-[#0891B2] dark:border-[#06B6D4]/30 dark:bg-[#06B6D4]/15 dark:text-[#67E8F9]',
  amber:
    'border-amber-500/30 bg-amber-500/12 text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300',
  emerald:
    'border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-400/15 dark:text-emerald-300',
};

export function QuickCommandMenu({
  open,
  onOpenChange,
  viewMode,
  onChangeViewMode,
  onJumpToStudioTab,
  onNavigateSection,
  onEnterImmersion,
  onOpenRegistration,
  onOpenTeamLogin,
}: QuickCommandMenuProps) {
  const { theme, toggleTheme } = useTheme();
  const {
    audioEnabled,
    toggleAudio,
    playClick,
    quality3D,
    isAutoLite,
    toggleQuality3D,
    xrayMode,
    toggleXrayMode,
  } = useSpatialExperience();
  const { showToast } = useToast();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const modalGlassHandlers = useSpecularGlass<HTMLDivElement>();

  const closePalette = useCallback(() => {
    onOpenChange(false);
    setQuery('');
    setActiveIndex(0);
  }, [onOpenChange]);

  const commands = useMemo<CommandItem[]>(
    () => [
      {
        id: 'speaker-booth',
        label: '30s Speaker Booth',
        description:
          'Practice impromptu speaking with live Web Audio wave visualizer & pace coaching',
        category: 'Mission Tools',
        keywords: [
          'mic',
          'speaking',
          'anxiety',
          'timer',
          'audio',
          'impromptu',
          'skill studio',
          'booth',
        ],
        shortcut: 'LAB 01',
        accent: 'violet',
        icon: Mic,
        action: () => {
          playClick();
          onJumpToStudioTab('speaker-booth');
          closePalette();
        },
      },
      {
        id: 'streak-simulator',
        label: 'Streak Simulator (Certificate Arena)',
        description:
          'Inspect the 3D Minted Medallion & test Pause-on-Loss rank promotions',
        category: 'Mission Tools',
        keywords: [
          'certificate',
          'streak',
          'medallion',
          'rank',
          'bronze',
          'silver',
          'gold',
          'badge',
          'linkedin id',
        ],
        shortcut: 'LAB 02',
        accent: 'amber',
        icon: Trophy,
        action: () => {
          playClick();
          onJumpToStudioTab('streak-arena');
          closePalette();
        },
      },
      {
        id: 'linkedin-builder',
        label: 'LinkedIn Builder',
        description:
          'Generate recruiter-ready LinkedIn posts from your InteractUp sessions & wins',
        category: 'Mission Tools',
        keywords: [
          'viral',
          'post',
          'portfolio',
          'copy',
          'social',
          'resume',
          'share',
        ],
        shortcut: 'LAB 03',
        accent: 'cyan',
        icon: Share2,
        action: () => {
          playClick();
          onJumpToStudioTab('linkedin-builder');
          closePalette();
        },
      },
      {
        id: 'perfect-circle-quiz',
        label: 'Perfect Circle Quiz',
        description:
          '3-step personalized matcher for Debate, Finance, Wellness & Leadership circles',
        category: 'Mission Tools',
        keywords: [
          'quiz',
          'circle',
          'match',
          'finder',
          'discover',
          'clubs',
          'track',
        ],
        shortcut: 'QUIZ',
        accent: 'violet',
        icon: Compass,
        action: () => {
          playClick();
          onNavigateSection('find-your-circle');
          closePalette();
        },
      },
      {
        id: 'core-committee-orbit',
        label: 'Core Committee Orbit',
        description:
          'Explore the 3D orbital leadership roster & Executive Charter (Tenure 2026–2027)',
        category: 'Mission Tools',
        keywords: [
          'national',
          'committee',
          'orbit',
          'leadership',
          'president',
          'charter',
          'team',
        ],
        shortcut: '3D ORBIT',
        accent: 'cyan',
        icon: Crown,
        action: () => {
          playClick();
          onNavigateSection('core-committee');
          closePalette();
        },
      },
      {
        id: 'immersion-estimator',
        label: 'University Immersion Estimator',
        description:
          'Calculate New Delhi institutional cohort budget (₹3,000/student/day · 2–7 days)',
        category: 'Mission Tools',
        keywords: [
          'university',
          'immersion',
          'estimator',
          'budget',
          'calculator',
          'delhi',
          'dean',
          'placement',
          'cohort',
        ],
        shortcut: 'DELHI',
        accent: 'amber',
        icon: Calculator,
        action: () => {
          onEnterImmersion('immersion-budget-estimator');
          closePalette();
        },
      },
      {
        id: 'live-gallery',
        label: 'Live Experience Gallery (3D Spatial Deck)',
        description:
          'Browse reels, leader talks, debates & workshops on the curved 3D stage',
        category: 'Community & Spaces',
        keywords: [
          'gallery',
          'reels',
          'talks',
          'cinema',
          'video',
          'spatial deck',
          'debates',
        ],
        accent: 'cyan',
        icon: Film,
        action: () => {
          playClick();
          onNavigateSection('gallery');
          closePalette();
        },
      },
      {
        id: 'competitions',
        label: 'Active Competitions & Weekly Arenas',
        description:
          'Jump into Impromptu Debates, Wellness Mixers & Casing Challenges',
        category: 'Community & Spaces',
        keywords: ['events', 'debates', 'casing', 'wellness', 'live', 'register'],
        accent: 'violet',
        icon: Flame,
        action: () => {
          playClick();
          onNavigateSection('competitions');
          closePalette();
        },
      },
      {
        id: 'live-hub',
        label: 'Live Hub & WhatsApp Community Console',
        description:
          'Real-time student feed, upcoming session timers & peer channel activity',
        category: 'Community & Spaces',
        keywords: ['hub', 'console', 'feed', 'schedule', 'live'],
        accent: 'emerald',
        icon: Radio,
        action: () => {
          playClick();
          onNavigateSection('live-hub');
          closePalette();
        },
      },
      {
        id: 'join-whatsapp',
        label: 'Join InteractUp Free (WhatsApp Onboarding)',
        description:
          'Unlock 100% free access across 45+ premier campuses in 30 seconds',
        category: 'Community & Spaces',
        keywords: ['join', 'free', 'whatsapp', 'register', 'student', 'signup'],
        accent: 'emerald',
        icon: MessageCircle,
        action: () => {
          playClick();
          closePalette();
          onOpenRegistration({
            id: 'command-whatsapp-join',
            title: 'Join InteractUp Community (100% Free)',
            category: 'community',
            subtitle:
              'Instant WhatsApp invite for live debates, casing challenges & wellness circles',
            defaultNote:
              'Opened via Spatial Command Dock — excited to join free InteractUp sessions!',
          });
        },
      },
      {
        id: 'toggle-immersion-portal',
        label:
          viewMode === 'immersion'
            ? 'Return to Student Community Lounge'
            : 'Enter University Immersion Portal',
        description:
          viewMode === 'immersion'
            ? 'Switch back to Student Community, Skill Studio & Peer Circles'
            : 'Launch the New Delhi 3D Architectural Topography & Institutional Suite',
        category: 'System Controls',
        keywords: [
          'portal',
          'immersion',
          'university',
          'switch',
          'community',
          'mode',
        ],
        accent: 'amber',
        icon: Building2,
        action: () => {
          onChangeViewMode(viewMode === 'immersion' ? 'community' : 'immersion');
          closePalette();
        },
      },
      {
        id: 'toggle-theme',
        label:
          theme === 'dark'
            ? 'Switch Theme: Editorial Daylight'
            : 'Switch Theme: Midnight Neon',
        description:
          theme === 'dark'
            ? 'Transition 3D stage & UI to warm editorial daylight mode'
            : 'Transition 3D stage & UI to deep midnight neon mode',
        category: 'System Controls',
        keywords: ['theme', 'dark', 'light', 'midnight', 'daylight', 'appearance'],
        accent: 'violet',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          playClick();
          toggleTheme();
          showToast({
            title:
              theme === 'dark'
                ? 'Switched to Editorial Daylight'
                : 'Switched to Midnight Neon',
            description: '3D lighting, fog & glass refraction updated live.',
          });
        },
      },
      {
        id: 'toggle-3d-quality',
        label:
          quality3D === 'ultra'
            ? '3D Performance Mode: Switch to Lite (Balanced FPS)'
            : '3D Performance Mode: Switch to Ultra (Full Bloom)',
        description:
          quality3D === 'ultra'
            ? 'Cap pixel ratio, disable bloom pass & scale GPU particles for max battery/FPS'
            : 'Enable full DPR, selective UnrealBloomPass & 100% GPU particle density',
        category: 'System Controls',
        keywords: [
          '3d',
          'quality',
          'performance',
          'ultra',
          'lite',
          'balanced',
          'fps',
          'gpu',
          'bloom',
        ],
        accent: 'cyan',
        icon: Cpu,
        action: () => {
          const nextMode = quality3D === 'ultra' ? 'lite' : 'ultra';
          toggleQuality3D();
          showToast({
            title: `3D Quality: ${nextMode === 'ultra' ? 'Ultra' : 'Lite (Balanced)'}`,
            description:
              nextMode === 'ultra'
                ? 'Full bloom post-processing & maximum GPU particle field active.'
                : 'Bloom bypassed, 1x DPR & streamlined particles for smooth FPS.',
          });
        },
      },
      {
        id: 'toggle-spatial-audio',
        label: audioEnabled
          ? 'Spatial Sound Effects: Turn OFF'
          : 'Spatial Sound Effects: Turn ON',
        description:
          'Procedural Web Audio glassy micro-clicks, rank-up harmonics & portal sweeps',
        category: 'System Controls',
        keywords: ['audio', 'sound', 'sfx', 'mute', 'unmute', 'sci-fi', 'synth'],
        accent: 'cyan',
        icon: audioEnabled ? Volume2 : VolumeX,
        action: () => {
          const willEnable = !audioEnabled;
          toggleAudio();
          showToast({
            title: willEnable ? 'Spatial Audio Enabled' : 'Spatial Audio Muted',
            description: willEnable
              ? 'Procedural Web Audio synth unlocked for tabs, rank-ups & portals.'
              : 'All UI sound synthesis muted.',
          });
        },
      },
      {
        id: 'toggle-xray-blueprint',
        label: xrayMode
          ? 'Holographic Blueprint / X-Ray Vision: Turn OFF'
          : 'Holographic Blueprint / X-Ray Vision: Turn ON',
        description:
          'Switch all 3D meshes into laser-cyan wireframes with live FPS, FOV & WebGL telemetry',
        category: 'System Controls',
        keywords: [
          'xray',
          'x-ray',
          'blueprint',
          'wireframe',
          'hologram',
          'telemetry',
          'fps',
          'fov',
          'webgl',
          'debug',
          'grid',
        ],
        shortcut: 'SHIFT+X',
        accent: 'cyan',
        icon: Scan,
        action: () => {
          const willEnable = !xrayMode;
          toggleXrayMode();
          showToast({
            title: willEnable
              ? 'Holographic X-Ray Vision Engaged'
              : 'Standard Cinematic View Restored',
            description: willEnable
              ? '3D wireframe projection, 24px blueprint grid & live telemetry active (Shift+X to exit).'
              : 'Full PBR materials & shaders restored cleanly.',
          });
          closePalette();
        },
      },
      {
        id: 'team-login',
        label: 'Team & Moderator Login',
        description: 'Sign in to the Core Committee & Campus Lead workspace',
        category: 'System Controls',
        keywords: ['login', 'admin', 'team', 'moderator', 'auth', 'portal'],
        accent: 'violet',
        icon: LogIn,
        action: () => {
          playClick();
          closePalette();
          onOpenTeamLogin();
        },
      },
    ],
    [
      audioEnabled,
      closePalette,
      onChangeViewMode,
      onEnterImmersion,
      onJumpToStudioTab,
      onNavigateSection,
      onOpenRegistration,
      onOpenTeamLogin,
      playClick,
      quality3D,
      showToast,
      theme,
      toggleAudio,
      toggleQuality3D,
      toggleTheme,
      toggleXrayMode,
      viewMode,
      xrayMode,
    ]
  );

  const filteredCommands = useMemo(() => {
    const q = query.trim();
    if (!q) return commands;

    return commands
      .map((cmd) => ({ cmd, score: computeCommandRelevance(q, cmd) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.cmd);
  }, [commands, query]);

  const safeActiveIndex =
    filteredCommands.length === 0
      ? 0
      : Math.min(activeIndex, filteredCommands.length - 1);

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const handleGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) {
          closePalette();
        } else {
          playClick();
          onOpenChange(true);
        }
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => window.removeEventListener('keydown', handleGlobalKey);
  }, [open, onOpenChange, closePalette, playClick]);

  // Body scroll lock & autofocus input while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 35);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  // Arrow key navigation + Enter execution + Escape close
  useEffect(() => {
    if (!open) return;
    const handleModalKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closePalette();
        return;
      }

      if (filteredCommands.length === 0) return;

      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((prev) => {
          const next = (prev + 1) % filteredCommands.length;
          const nextItem = filteredCommands[next];
          if (nextItem) {
            itemRefs.current[nextItem.id]?.scrollIntoView({
              block: 'nearest',
              behavior: 'smooth',
            });
          }
          return next;
        });
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((prev) => {
          const next =
            (prev - 1 + filteredCommands.length) % filteredCommands.length;
          const nextItem = filteredCommands[next];
          if (nextItem) {
            itemRefs.current[nextItem.id]?.scrollIntoView({
              block: 'nearest',
              behavior: 'smooth',
            });
          }
          return next;
        });
      } else if (event.key === 'Enter') {
        const target = filteredCommands[safeActiveIndex];
        if (target) {
          event.preventDefault();
          target.action();
        }
      }
    };

    window.addEventListener('keydown', handleModalKey);
    return () => window.removeEventListener('keydown', handleModalKey);
  }, [open, filteredCommands, safeActiveIndex, closePalette]);

  // Group when empty query; flat relevance-ranked list when actively fuzzy searching
  const groupedSections = useMemo(() => {
    if (query.trim().length > 0) {
      return [
        {
          title: `Best Matches (${filteredCommands.length})`,
          items: filteredCommands,
        },
      ];
    }

    const categories: CommandItem['category'][] = [
      'Mission Tools',
      'Community & Spaces',
      'System Controls',
    ];
    return categories
      .map((cat) => ({
        title: cat,
        items: filteredCommands.filter((item) => item.category === cat),
      }))
      .filter((section) => section.items.length > 0);
  }, [filteredCommands, query]);

  // Build flat index lookup so activeIndex aligns 1-to-1 with grouped visual rows
  const flatIndexById = useMemo(() => {
    const map = new Map<string, number>();
    filteredCommands.forEach((item, idx) => map.set(item.id, idx));
    return map;
  }, [filteredCommands]);

  const handleToggleAudioFromPill = () => {
    const willEnable = !audioEnabled;
    toggleAudio();
    showToast({
      title: willEnable ? 'Spatial Audio: ON' : 'Spatial Audio: OFF',
      description: willEnable
        ? 'Glassy clicks, rank-up harmonics & portal whoosh active.'
        : 'Procedural soundscape muted.',
    });
  };

  return (
    <>
      {/* Bottom-Right Floating Spatial Dock: Opt-in Spatial Audio Pill + Floating Glass Orb Trigger */}
      <div
        aria-label="Spatial Mission Controls"
        className="fixed bottom-4 right-4 z-[60] flex items-center gap-2.5 sm:bottom-5 sm:right-5"
      >
        {/* Opt-in Procedural Spatial Audio Pill (Default OFF) */}
        <button
          type="button"
          onClick={handleToggleAudioFromPill}
          aria-pressed={audioEnabled}
          aria-label={
            audioEnabled
              ? 'Turn Spatial Audio OFF'
              : 'Turn Spatial Audio ON (procedural Web Audio effects)'
          }
          className={`group relative inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold backdrop-blur-xl saturate-150 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
            audioEnabled
              ? 'border-cyan-500/45 bg-white/92 text-slate-900 shadow-[0_10px_28px_-10px_rgba(6,182,212,0.5),inset_0_1px_0_rgba(255,255,255,0.65)] dark:border-cyan-400/45 dark:bg-[#0D111C]/88 dark:text-white dark:shadow-[0_12px_30px_-10px_rgba(6,182,212,0.45),inset_0_1px_0_rgba(103,232,249,0.22)]'
              : 'border-slate-300/80 bg-white/85 text-slate-700 shadow-[0_10px_26px_-12px_rgba(15,23,42,0.28)] hover:border-[#6D28D9]/45 hover:text-slate-950 dark:border-white/12 dark:bg-[#111118]/82 dark:text-slate-300 dark:shadow-[0_12px_28px_-12px_rgba(0,0,0,0.65)] dark:hover:border-cyan-400/40 dark:hover:text-white'
          }`}
        >
          <span
            className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
              audioEnabled
                ? 'bg-cyan-500/18 text-[#0891B2] dark:bg-cyan-400/20 dark:text-[#67E8F9]'
                : 'bg-slate-200/80 text-slate-500 dark:bg-white/[0.07] dark:text-slate-400'
            }`}
          >
            {audioEnabled ? (
              <>
                <Volume2 className="h-3.5 w-3.5" />
                <span
                  aria-hidden="true"
                  className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-[#06B6D4] shadow-[0_0_8px_#06B6D4]"
                />
              </>
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
          </span>
          <span className="font-mono-tabular whitespace-nowrap text-[11px] tracking-tight">
            <span className="hidden sm:inline">Spatial Audio: </span>
            <span className="sm:hidden">Audio: </span>
            <strong
              className={
                audioEnabled
                  ? 'text-[#0891B2] dark:text-[#67E8F9]'
                  : 'text-slate-500 dark:text-slate-400'
              }
            >
              {audioEnabled ? 'ON' : 'OFF'}
            </strong>
          </span>
        </button>

        {/* Floating Glass Orb Trigger for Spatial Command Dock (Cmd/Ctrl + K) */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            playClick();
            onOpenChange(true);
          }}
          aria-label="Open Spatial Command Dock (Command or Control K)"
          title="Mission Control Command Dock (⌘K / Ctrl+K)"
          className="holo-glass-border group relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-violet-500/35 bg-white/88 text-[#0F172A] shadow-[0_14px_34px_-10px_rgba(109,40,217,0.45),inset_0_1px_1px_rgba(255,255,255,0.7)] backdrop-blur-2xl saturate-150 transition-shadow hover:shadow-[0_16px_40px_-8px_rgba(6,182,212,0.55),0_0_24px_-4px_rgba(139,92,246,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-cyan-400/35 dark:bg-[#10101C]/88 dark:text-white dark:shadow-[0_16px_36px_-10px_rgba(124,58,237,0.55),inset_0_1px_1px_rgba(255,255,255,0.2)] sm:h-[50px] sm:w-[50px]"
        >
          {/* Luminous inner orbital core */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1.5 rounded-full bg-[radial-gradient(circle_at_30%_25%,rgba(139,92,246,0.34),rgba(6,182,212,0.2)_58%,transparent_85%)] opacity-85 transition-opacity duration-200 group-hover:opacity-100"
          />
          <Command
            className="relative z-10 h-5 w-5 text-[#6D28D9] transition-transform duration-200 group-hover:rotate-12 dark:text-[#67E8F9]"
            strokeWidth={2}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1.5 -right-1 rounded-full border border-violet-500/35 bg-[#0B0B14] px-1.5 py-0.5 font-mono-tabular text-[9px] font-bold leading-none text-cyan-300 shadow-sm dark:border-cyan-400/40"
          >
            ⌘K
          </span>
        </motion.button>
      </div>

      {/* Mission Control Glassmorphic Spatial Command Dock Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="InteractUp Mission Control Command Dock"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={closePalette}
            className="fixed inset-0 z-[90] flex items-start justify-center bg-slate-950/65 px-3 pt-[6vh] backdrop-blur-md sm:px-6 sm:pt-[10vh]"
          >
            <motion.div
              {...modalGlassHandlers}
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="holo-glass-border glass-refraction group relative w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200/85 bg-white/92 shadow-[0_32px_90px_-16px_rgba(15,23,42,0.45)] backdrop-blur-2xl saturate-150 dark:border-white/[0.12] dark:bg-[#0B0B13]/90 dark:shadow-[0_34px_100px_-16px_rgba(0,0,0,0.85),0_0_60px_-20px_rgba(124,58,237,0.35)]"
            >
              <div aria-hidden="true" className="glass-refraction-sheen" />
              <SpatialCornerBrackets tone="violet" insetClass="inset-2" />

              {/* Subtle Top Specular Aura */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8B5CF6]/70 to-transparent dark:via-[#22D3EE]/70"
              />

              {/* Mission Control Telemetry Header & Fuzzy Search Header with 180px Cursor Holo-Grid */}
              <div className="relative overflow-hidden">
                <div aria-hidden="true" className="glass-header-holo-grid" />
                <div className="relative z-10 flex items-center justify-between gap-2 border-b border-slate-200/70 bg-slate-50/70 px-4 py-2 dark:border-white/[0.07] dark:bg-white/[0.025] sm:px-5">
                  <div className="flex items-center gap-2 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.16em] text-[#6D28D9] dark:text-[#67E8F9]">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#06B6D4] shadow-[0_0_8px_#06B6D4]" />
                    <ScrambleText
                      text="MISSION CONTROL // SPATIAL DOCK"
                      trigger="inView"
                    />
                  </div>
                  <div className="flex items-center gap-2 font-mono-tabular text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span className="hidden sm:inline">
                      3D: {quality3D === 'ultra' ? 'ULTRA' : 'LITE'}
                    </span>
                    <span aria-hidden="true" className="hidden opacity-40 sm:inline">
                      ·
                    </span>
                    <span className="hidden sm:inline">
                      SFX: {audioEnabled ? 'ON' : 'OFF'}
                    </span>
                    <span aria-hidden="true" className="hidden opacity-40 sm:inline">
                      ·
                    </span>
                    <span
                      className={
                        xrayMode
                          ? 'font-bold text-[#0E7490] dark:text-[#67E8F9]'
                          : 'hidden sm:inline'
                      }
                    >
                      X-RAY: {xrayMode ? 'ON' : 'OFF'}
                    </span>
                  </div>
                </div>

                {/* Fuzzy Search Bar */}
                <div className="relative z-10 flex items-center gap-3 border-b border-slate-200/80 px-4 py-3.5 dark:border-white/[0.08] sm:px-5">
                <Search className="h-4 w-4 shrink-0 text-[#6D28D9] dark:text-[#22D3EE]" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Fuzzy search: Speaker Booth, Streak, LinkedIn, Circle Quiz, Orbit, Immersion..."
                  aria-label="Fuzzy search InteractUp tools and controls"
                  className="w-full bg-transparent text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none dark:text-white dark:placeholder:text-slate-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setActiveIndex(0);
                      inputRef.current?.focus();
                    }}
                    className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-white"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={closePalette}
                  aria-label="Close Mission Control Command Dock"
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F172A] dark:border-white/10 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
                </div>
              </div>

              {/* Quick Visual Toggle Switchboard (Theme · 3D Quality · Spatial Audio · X-Ray · Immersion) */}
              <div className="border-b border-slate-200/75 bg-slate-50/55 px-3 py-3 dark:border-white/[0.07] dark:bg-white/[0.02] sm:px-4">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {/* 1. Theme Toggle */}
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      toggleTheme();
                    }}
                    className="flex min-h-[54px] flex-col justify-between rounded-xl border border-slate-200/85 bg-white/90 px-3 py-2 text-left transition-all hover:border-[#6D28D9]/45 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] dark:border-white/[0.09] dark:bg-white/[0.04] dark:hover:border-[#8B5CF6]/45 dark:hover:bg-white/[0.07]"
                  >
                    <span className="flex w-full items-center justify-between gap-1.5">
                      <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Theme
                      </span>
                      {theme === 'dark' ? (
                        <Moon className="h-3.5 w-3.5 text-[#A78BFA]" />
                      ) : (
                        <Sun className="h-3.5 w-3.5 text-amber-500" />
                      )}
                    </span>
                    <span className="mt-1 truncate text-xs font-bold text-[#0F172A] dark:text-white">
                      {theme === 'dark' ? 'Midnight Neon' : 'Daylight'}
                    </span>
                  </button>

                  {/* 2. 3D Performance Mode (Ultra / Lite) */}
                  <button
                    type="button"
                    onClick={() => {
                      const nextMode = quality3D === 'ultra' ? 'lite' : 'ultra';
                      toggleQuality3D();
                      showToast({
                        title: `3D Quality: ${
                          nextMode === 'ultra' ? 'Ultra' : 'Lite (Balanced)'
                        }`,
                        description:
                          nextMode === 'ultra'
                            ? 'Full UnrealBloomPass & 100% GPU particle field active.'
                            : 'Streamlined particles & bloom bypass active for high FPS.',
                      });
                    }}
                    className={`flex min-h-[54px] flex-col justify-between rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                      quality3D === 'ultra'
                        ? 'border-[#6D28D9]/35 bg-[#6D28D9]/[0.07] hover:border-[#6D28D9]/55 dark:border-[#8B5CF6]/40 dark:bg-[#7C3AED]/15 dark:hover:border-[#8B5CF6]/65'
                        : 'border-cyan-500/35 bg-cyan-500/[0.07] hover:border-cyan-500/55 dark:border-cyan-400/35 dark:bg-cyan-400/12 dark:hover:border-cyan-400/60'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-1.5">
                      <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        3D Quality
                      </span>
                      {quality3D === 'ultra' ? (
                        <Sparkles className="h-3.5 w-3.5 text-[#7C3AED] dark:text-[#C4B5FD]" />
                      ) : (
                        <Cpu className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#67E8F9]" />
                      )}
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-1 text-xs font-bold text-[#0F172A] dark:text-white">
                      <span>{quality3D === 'ultra' ? 'Ultra' : 'Lite'}</span>
                      <span className="font-mono-tabular text-[9px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {isAutoLite
                          ? 'Auto'
                          : quality3D === 'ultra'
                          ? 'Bloom'
                          : 'Balanced'}
                      </span>
                    </span>
                  </button>

                  {/* 3. Spatial Sound Effects (ON / OFF) */}
                  <button
                    type="button"
                    onClick={handleToggleAudioFromPill}
                    aria-pressed={audioEnabled}
                    className={`flex min-h-[54px] flex-col justify-between rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                      audioEnabled
                        ? 'border-cyan-500/45 bg-cyan-500/12 dark:border-cyan-400/45 dark:bg-cyan-400/15'
                        : 'border-slate-200/85 bg-white/90 hover:border-cyan-500/40 dark:border-white/[0.09] dark:bg-white/[0.04] dark:hover:border-cyan-400/40'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-1.5">
                      <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Spatial SFX
                      </span>
                      {audioEnabled ? (
                        <Volume2 className="h-3.5 w-3.5 text-[#0891B2] dark:text-[#67E8F9]" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5 text-slate-400" />
                      )}
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-1 text-xs font-bold text-[#0F172A] dark:text-white">
                      <span>{audioEnabled ? 'Active' : 'Muted'}</span>
                      <span
                        className={`font-mono-tabular text-[9px] font-bold uppercase ${
                          audioEnabled
                            ? 'text-[#0891B2] dark:text-[#67E8F9]'
                            : 'text-slate-400'
                        }`}
                      >
                        {audioEnabled ? 'ON' : 'OFF'}
                      </span>
                    </span>
                  </button>

                  {/* 4. Holographic Blueprint / X-Ray Vision */}
                  <button
                    type="button"
                    onClick={() => {
                      const willEnable = !xrayMode;
                      toggleXrayMode();
                      showToast({
                        title: willEnable
                          ? 'Holographic X-Ray Vision Engaged'
                          : 'Standard Cinematic View Restored',
                        description: willEnable
                          ? 'Laser-cyan 3D wireframes & live telemetry active (Shift+X).'
                          : 'Full PBR materials restored.',
                      });
                    }}
                    aria-pressed={xrayMode}
                    className={`flex min-h-[54px] flex-col justify-between rounded-xl border px-3 py-2 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#06B6D4] ${
                      xrayMode
                        ? 'border-cyan-500/60 bg-cyan-500/16 shadow-[0_0_20px_-8px_rgba(6,182,212,0.5)] dark:border-cyan-400/55 dark:bg-cyan-400/18'
                        : 'border-slate-200/85 bg-white/90 hover:border-cyan-500/45 dark:border-white/[0.09] dark:bg-white/[0.04] dark:hover:border-cyan-400/45'
                    }`}
                  >
                    <span className="flex w-full items-center justify-between gap-1.5">
                      <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        X-Ray
                      </span>
                      <Scan
                        className={`h-3.5 w-3.5 ${
                          xrayMode
                            ? 'text-[#0891B2] dark:text-[#67E8F9]'
                            : 'text-slate-400'
                        }`}
                      />
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-1 text-xs font-bold text-[#0F172A] dark:text-white">
                      <span>{xrayMode ? 'Blueprint' : 'Standard'}</span>
                      <span
                        className={`font-mono-tabular text-[9px] font-bold uppercase ${
                          xrayMode
                            ? 'text-[#0891B2] dark:text-[#67E8F9]'
                            : 'text-slate-400'
                        }`}
                      >
                        {xrayMode ? 'ON' : 'OFF'}
                      </span>
                    </span>
                  </button>

                  {/* 5. Jump to University Immersion / Student Community */}
                  <button
                    type="button"
                    onClick={() => {
                      onChangeViewMode(
                        viewMode === 'immersion' ? 'community' : 'immersion'
                      );
                      closePalette();
                    }}
                    className="col-span-2 flex min-h-[54px] flex-col justify-between rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-left transition-all hover:border-amber-500/60 hover:bg-amber-500/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 dark:border-amber-400/30 dark:bg-amber-400/10 dark:hover:border-amber-400/55 dark:hover:bg-amber-400/16 sm:col-span-1"
                  >
                    <span className="flex w-full items-center justify-between gap-1.5">
                      <span className="font-mono-tabular text-[10px] font-semibold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                        3D Portal
                      </span>
                      <Building2 className="h-3.5 w-3.5 text-amber-700 dark:text-amber-300" />
                    </span>
                    <span className="mt-1 truncate text-xs font-bold text-amber-950 dark:text-amber-200">
                      {viewMode === 'immersion'
                        ? 'Student Lounge'
                        : 'Immersion'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Scrollable Fuzzy Command List with Glowing Sliding Focus Beam */}
              <div
                ref={listRef}
                role="listbox"
                aria-label="Mission Control Commands"
                className="max-h-[46vh] overflow-y-auto p-2.5 sm:max-h-[50vh] sm:p-3"
              >
                {groupedSections.length === 0 ? (
                  <div className="px-4 py-10 text-center">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      No mission tools match &ldquo;{query}&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-[#A1A1AA]">
                      Try &ldquo;Speaker&rdquo;, &ldquo;Streak&rdquo;,
                      &ldquo;LinkedIn&rdquo;, &ldquo;Circle&rdquo;,
                      &ldquo;Orbit&rdquo;, or &ldquo;Immersion&rdquo;.
                    </p>
                  </div>
                ) : (
                  groupedSections.map((section, sIdx) => (
                    <div
                      key={section.title}
                      className={sIdx > 0 ? 'mt-3' : undefined}
                    >
                      <p className="px-3 pb-1.5 pt-1 font-mono-tabular text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
                        {section.title}
                      </p>
                      <div className="space-y-1">
                        {section.items.map((item) => {
                          const Icon = item.icon;
                          const flatIdx = flatIndexById.get(item.id) ?? 0;
                          const isSelected = flatIdx === safeActiveIndex;
                          const accentTone = item.accent ?? 'violet';

                          return (
                            <button
                              key={item.id}
                              ref={(el) => {
                                itemRefs.current[item.id] = el;
                              }}
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              onMouseEnter={() => setActiveIndex(flatIdx)}
                              onClick={item.action}
                              className="relative flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-none"
                            >
                              {/* Glowing Sliding Focus Beam */}
                              {isSelected && (
                                <motion.span
                                  layoutId="command-dock-focus-beam"
                                  transition={{
                                    type: 'spring',
                                    stiffness: 420,
                                    damping: 32,
                                  }}
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl border border-[#6D28D9]/35 bg-gradient-to-r from-[#6D28D9]/[0.11] via-[#06B6D4]/[0.07] to-transparent shadow-[0_0_24px_-8px_rgba(124,58,237,0.45)] dark:border-cyan-400/35 dark:from-[#7C3AED]/22 dark:via-[#06B6D4]/14 dark:to-transparent dark:shadow-[0_0_28px_-8px_rgba(34,211,238,0.45)]"
                                >
                                  <span className="absolute inset-y-1.5 left-0 w-1 rounded-r-full bg-gradient-to-b from-[#8B5CF6] via-[#22D3EE] to-[#06B6D4] shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
                                </motion.span>
                              )}

                              <span className="relative z-10 flex min-w-0 items-center gap-3">
                                <span
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-150 ${
                                    ACCENT_ICON_CLASSES[accentTone]
                                  } ${isSelected ? 'scale-105' : ''}`}
                                >
                                  <Icon className="h-4 w-4" />
                                </span>
                                <span className="min-w-0">
                                  <span
                                    className={`block truncate text-sm font-bold ${
                                      isSelected
                                        ? 'text-[#0F172A] dark:text-white'
                                        : 'text-slate-800 dark:text-slate-200'
                                    }`}
                                  >
                                    {item.label}
                                  </span>
                                  <span className="block truncate text-xs text-slate-500 dark:text-[#A1A1AA]">
                                    {item.description}
                                  </span>
                                </span>
                              </span>

                              <span className="relative z-10 flex shrink-0 items-center gap-2">
                                {item.shortcut && (
                                  <span className="hidden rounded-md border border-slate-200/80 bg-white/80 px-1.5 py-0.5 font-mono-tabular text-[10px] font-semibold text-slate-500 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-400 sm:inline-block">
                                    {item.shortcut}
                                  </span>
                                )}
                                <ArrowRight
                                  className={`h-4 w-4 transition-all duration-150 ${
                                    isSelected
                                      ? 'translate-x-0.5 text-[#6D28D9] opacity-100 dark:text-[#22D3EE]'
                                      : 'text-slate-400 opacity-35'
                                  }`}
                                />
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Footer Telemetry Hints */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 bg-slate-50/85 px-4 py-2.5 text-[11px] text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.025] dark:text-[#A1A1AA] sm:px-5">
                <div className="flex items-center gap-3 font-mono-tabular">
                  <span>
                    <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] font-semibold dark:border-white/15 dark:bg-white/10">
                      ↑↓
                    </kbd>{' '}
                    Glide Beam
                  </span>
                  <span>
                    <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] font-semibold dark:border-white/15 dark:bg-white/10">
                      ↵
                    </kbd>{' '}
                    Launch
                  </span>
                  <span className="hidden sm:inline">
                    <kbd className="rounded border border-slate-300 bg-white px-1 py-0.5 text-[10px] font-semibold dark:border-white/15 dark:bg-white/10">
                      ESC
                    </kbd>{' '}
                    Close
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] font-semibold text-[#6D28D9] dark:text-[#67E8F9]">
                  <Sparkles className="h-3 w-3" />
                  <span>InteractUp Spatial OS</span>
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
