import type { StudioTabId } from '@/components/skill-studio/SkillStudioSection';

export type NeuralIntentId = 'orator' | 'builder' | 'wellness' | 'dean';

export interface NeuralIntentJumpTarget {
  type: 'studio' | 'section' | 'immersion';
  sectionId: string;
  studioTab?: StudioTabId;
}

export interface NeuralIntentConfig {
  id: NeuralIntentId;
  code: string;
  label: string;
  shortSubtitle: string;
  lightingSummary: string;
  spotlightModules: string[];
  recommendedActionLabel: string;
  recommendedTarget: NeuralIntentJumpTarget;
  hexPrimary: string;
  hexSecondary: string;
  hexGlowRgba: string;
  /** Tailwind classes for active mode pill */
  pillActiveClass: string;
  /** Tailwind classes for HUD accent dot & text */
  hudDotClass: string;
  hudLineClass: string;
  hudTextActiveClass: string;
  /** Tailwind classes for module spotlight ring & kicker */
  spotlightRingClass: string;
  spotlightBadgeClass: string;
  progressBarClass: string;
}

export const NEURAL_INTENT_ORDER: NeuralIntentId[] = [
  'orator',
  'builder',
  'wellness',
  'dean',
];

export const NEURAL_INTENTS: Record<NeuralIntentId, NeuralIntentConfig> = {
  orator: {
    id: 'orator',
    code: 'ORATOR',
    label: 'Orator',
    shortSubtitle: 'Stage Fear & Speaking',
    lightingSummary: 'Electric Cyan Acoustic Spectrum',
    spotlightModules: [
      '30s Speaker Booth',
      "Mrs. Shukla's Fluency Chapters",
      'Impromptu Debates',
    ],
    recommendedActionLabel: 'Launch 30s Speaker Booth',
    recommendedTarget: {
      type: 'studio',
      sectionId: 'skill-studio',
      studioTab: 'speaker-booth',
    },
    hexPrimary: '#06B6D4',
    hexSecondary: '#38BDF8',
    hexGlowRgba: 'rgba(6, 182, 212, 0.42)',
    pillActiveClass:
      'bg-gradient-to-r from-[#0891B2] to-[#06B6D4] text-white shadow-[0_8px_22px_-6px_rgba(6,182,212,0.65)]',
    hudDotClass:
      'bg-[#0891B2] shadow-[0_0_8px_rgba(6,182,212,0.9)] dark:bg-[#22D3EE]',
    hudLineClass:
      'bg-gradient-to-b from-[#0891B2] via-[#06B6D4] to-[#67E8F9] shadow-[0_0_10px_rgba(34,211,238,0.85)]',
    hudTextActiveClass: 'font-bold text-[#0E7490] dark:text-[#67E8F9]',
    spotlightRingClass:
      'ring-2 ring-[#06B6D4]/70 border-[#06B6D4]/55 shadow-[0_0_36px_-10px_rgba(6,182,212,0.48)] dark:ring-[#22D3EE]/65 dark:border-[#22D3EE]/50 dark:shadow-[0_0_42px_-10px_rgba(34,211,238,0.45)]',
    spotlightBadgeClass:
      'border-[#06B6D4]/35 bg-[#06B6D4]/12 text-[#0E7490] dark:border-[#22D3EE]/40 dark:bg-[#06B6D4]/18 dark:text-[#67E8F9]',
    progressBarClass:
      'bg-gradient-to-r from-[#0891B2] via-[#06B6D4] to-[#67E8F9] shadow-[0_0_12px_rgba(6,182,212,0.8)]',
  },
  builder: {
    id: 'builder',
    code: 'BUILDER',
    label: 'Builder',
    shortSubtitle: 'Startups & Casing',
    lightingSummary: 'Electric Violet / Indigo Spectrum',
    spotlightModules: [
      'Startup Launchpad',
      'Casing Challenges',
      'Viral LinkedIn Builder',
    ],
    recommendedActionLabel: 'Open LinkedIn Builder',
    recommendedTarget: {
      type: 'studio',
      sectionId: 'skill-studio',
      studioTab: 'linkedin-builder',
    },
    hexPrimary: '#8B5CF6',
    hexSecondary: '#6366F1',
    hexGlowRgba: 'rgba(139, 92, 246, 0.44)',
    pillActiveClass:
      'bg-gradient-to-r from-[#6D28D9] to-[#6366F1] text-white shadow-[0_8px_22px_-6px_rgba(124,58,237,0.65)]',
    hudDotClass:
      'bg-[#6D28D9] shadow-[0_0_8px_rgba(139,92,246,0.9)] dark:bg-[#A78BFA]',
    hudLineClass:
      'bg-gradient-to-b from-[#7C3AED] via-[#8B5CF6] to-[#818CF8] shadow-[0_0_10px_rgba(139,92,246,0.85)]',
    hudTextActiveClass: 'font-bold text-[#5B21B6] dark:text-[#C4B5FD]',
    spotlightRingClass:
      'ring-2 ring-[#7C3AED]/70 border-[#7C3AED]/55 shadow-[0_0_36px_-10px_rgba(124,58,237,0.46)] dark:ring-[#A78BFA]/65 dark:border-[#8B5CF6]/55 dark:shadow-[0_0_42px_-10px_rgba(139,92,246,0.48)]',
    spotlightBadgeClass:
      'border-[#7C3AED]/35 bg-[#7C3AED]/12 text-[#5B21B6] dark:border-[#A78BFA]/40 dark:bg-[#7C3AED]/20 dark:text-[#DDD6FE]',
    progressBarClass:
      'bg-gradient-to-r from-[#6D28D9] via-[#8B5CF6] to-[#6366F1] shadow-[0_0_12px_rgba(139,92,246,0.8)]',
  },
  wellness: {
    id: 'wellness',
    code: 'WELLNESS',
    label: 'Wellness',
    shortSubtitle: 'Circles & Bonds',
    lightingSummary: 'Bioluminescent Emerald / Teal Spectrum',
    spotlightModules: [
      'Connect Circle Mixers',
      'Find Your Perfect Circle Quiz',
      'Mind Nutrients',
    ],
    recommendedActionLabel: 'Find Your Perfect Circle',
    recommendedTarget: {
      type: 'section',
      sectionId: 'find-your-circle',
    },
    hexPrimary: '#10B981',
    hexSecondary: '#14B8A6',
    hexGlowRgba: 'rgba(16, 185, 129, 0.42)',
    pillActiveClass:
      'bg-gradient-to-r from-[#059669] to-[#0D9488] text-white shadow-[0_8px_22px_-6px_rgba(16,185,129,0.62)]',
    hudDotClass:
      'bg-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.9)] dark:bg-emerald-400',
    hudLineClass:
      'bg-gradient-to-b from-emerald-500 via-teal-400 to-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.85)]',
    hudTextActiveClass: 'font-bold text-emerald-800 dark:text-emerald-300',
    spotlightRingClass:
      'ring-2 ring-emerald-500/70 border-emerald-500/55 shadow-[0_0_36px_-10px_rgba(16,185,129,0.45)] dark:ring-emerald-400/65 dark:border-emerald-400/50 dark:shadow-[0_0_42px_-10px_rgba(52,211,153,0.42)]',
    spotlightBadgeClass:
      'border-emerald-500/35 bg-emerald-500/12 text-emerald-800 dark:border-emerald-400/40 dark:bg-emerald-500/18 dark:text-emerald-300',
    progressBarClass:
      'bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.8)]',
  },
  dean: {
    id: 'dean',
    code: 'DEAN / B2B',
    label: 'Dean / B2B',
    shortSubtitle: 'University Immersion',
    lightingSummary: 'Institutional Gold / Amber Warp Portal',
    spotlightModules: [
      'New Delhi 3D Topography',
      'Budget Estimator (₹3,000/day)',
      'Faculty IQAC Dossier',
    ],
    recommendedActionLabel: 'Open Budget Estimator',
    recommendedTarget: {
      type: 'immersion',
      sectionId: 'immersion-budget-estimator',
    },
    hexPrimary: '#F59E0B',
    hexSecondary: '#FBBF24',
    hexGlowRgba: 'rgba(245, 158, 11, 0.44)',
    pillActiveClass:
      'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-[0_8px_22px_-6px_rgba(245,158,11,0.65)]',
    hudDotClass:
      'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.9)] dark:bg-amber-400',
    hudLineClass:
      'bg-gradient-to-b from-amber-500 via-amber-400 to-yellow-300 shadow-[0_0_10px_rgba(245,158,11,0.85)]',
    hudTextActiveClass: 'font-bold text-amber-800 dark:text-amber-300',
    spotlightRingClass:
      'ring-2 ring-amber-500/70 border-amber-500/55 shadow-[0_0_36px_-10px_rgba(245,158,11,0.46)] dark:ring-amber-400/65 dark:border-amber-400/50 dark:shadow-[0_0_42px_-10px_rgba(251,191,36,0.42)]',
    spotlightBadgeClass:
      'border-amber-500/35 bg-amber-500/12 text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/18 dark:text-amber-300',
    progressBarClass:
      'bg-gradient-to-r from-indigo-500 via-amber-400 to-yellow-300 shadow-[0_0_12px_rgba(245,158,11,0.8)]',
  },
};

export interface CoreTerminalProtocol {
  id: string;
  chipLabel: string;
  command: string;
  intentToActivate: NeuralIntentId;
  jumpLabel: string;
  jumpTarget: NeuralIntentJumpTarget;
  secondaryJumpLabel?: string;
  secondaryTarget?: NeuralIntentJumpTarget;
  lines: string[];
}

export const CORE_TERMINAL_PROTOCOLS: CoreTerminalProtocol[] = [
  {
    id: 'stage-fear-30s',
    chipLabel: 'Conquer stage fear in 30s',
    command: 'core.route --module=speaker-booth --persona=ORATOR',
    intentToActivate: 'orator',
    jumpLabel: 'Jump to 30s Speaker Booth',
    jumpTarget: {
      type: 'studio',
      sectionId: 'skill-studio',
      studioTab: 'speaker-booth',
    },
    secondaryJumpLabel: "View Mrs. Shukla's Chapters",
    secondaryTarget: {
      type: 'section',
      sectionId: 'live-hub',
    },
    lines: [
      'PROTOCOL: STAGE ANXIETY ANNIHILATOR [ZERO SIGNUP]',
      '01. Tap Start in the 30s Speaker Booth to unlock a surprise prompt & real-time Web Audio acoustic visualizer.',
      '02. Keep pace steady for 30 seconds — bass, mid & treble bands map vocal presence live onto the 3D liquid orb.',
      '03. Ready for live human coaching? Reserve a free 4-seat or 12-seat table in Mrs. Shweta Shukla’s Fluency Chapters.',
    ],
  },
  {
    id: 'immersion-cost',
    chipLabel: 'Calculate college immersion cost',
    command: 'core.warp --portal=university-immersion --tool=estimator',
    intentToActivate: 'dean',
    jumpLabel: 'Warp to Budget Estimator',
    jumpTarget: {
      type: 'immersion',
      sectionId: 'immersion-budget-estimator',
    },
    lines: [
      'PROTOCOL: NEW DELHI UNIVERSITY IMMERSION [ALL-INCLUSIVE]',
      '01. Transparent institutional rate: ₹3,000 / student / day (flexible 2–7 days · cohorts of 20+ students).',
      '02. Covers executive New Delhi hotel stay, AC coaches, all 10 Strategic Mind Games, Delhi Market Challenge & gala dinner.',
      '03. Includes verifiable student LinkedIn IDs plus a NAAC/IQAC-ready 360° Faculty Insights Behavioral Dossier.',
    ],
  },
  {
    id: 'pause-on-loss',
    chipLabel: 'Explain Pause-on-Loss streaks',
    command: 'core.inspect --module=streak-arena --mechanic=pause-on-loss',
    intentToActivate: 'builder',
    jumpLabel: 'Inspect 3D Rank Medallion',
    jumpTarget: {
      type: 'studio',
      sectionId: 'skill-studio',
      studioTab: 'streak-arena',
    },
    lines: [
      'PROTOCOL: PAUSE-ON-LOSS RANK PROTECTION ARCHITECTURE',
      '01. Every live speaking or casing victory advances your minted 3D medallion across Bronze, Silver, and 24k Gold tiers.',
      '02. If you lose a round, Pause-on-Loss engages an amber shield: your current earned rank is locked and NEVER drops to zero.',
      '03. Every promoted tier mints a verifiable InteractUp Certificate ID ready to publish directly onto LinkedIn.',
    ],
  },
  {
    id: 'find-peer-circle',
    chipLabel: 'Find my peer circle',
    command: 'core.match --module=circle-finder --persona=WELLNESS',
    intentToActivate: 'wellness',
    jumpLabel: 'Launch Perfect Circle Quiz',
    jumpTarget: {
      type: 'section',
      sectionId: 'find-your-circle',
    },
    secondaryJumpLabel: 'Explore Wellness Mixers',
    secondaryTarget: {
      type: 'section',
      sectionId: 'competitions',
    },
    lines: [
      'PROTOCOL: 3-STEP PEER & INITIATIVE MATCHING ENGINE',
      '01. Select your academic/career profile, #1 upskilling goal, and comfortable weekly rhythm (zero mandatory quotas).',
      '02. Instantly unlock 3 tailored 100% free circles — from Connect Circle Wellness Mixers to CA/MBA Casing Squads.',
      '03. Say hello to verified Community Chapter Leads across 45+ pan-India campuses with 1-tap WhatsApp intros.',
    ],
  },
];
