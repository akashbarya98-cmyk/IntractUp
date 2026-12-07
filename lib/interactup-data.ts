export interface FluencyCohort {
  id: string;
  label: string;
  schedule: string;
  seatsLeft: number;
  totalSeats: number;
  format: string;
}

export interface ImpactMetric {
  id: string;
  value: number;
  suffix: string;
  label: string;
  detail: string;
}

export interface CompetitionItem {
  id: string;
  title: string;
  kicker: string;
  statusLabel: string;
  schedule: string;
  format: string;
  teamSize: string;
  summary: string;
  highlights: string[];
  accent: 'violet' | 'cyan' | 'indigo';
  whatsappTag: string;
}

export interface RegistrationTarget {
  id: string;
  title: string;
  category: 'competition' | 'fluency' | 'community' | 'immersion';
  subtitle: string;
  defaultNote?: string;
}

export interface CircleRecommendation {
  id: string;
  name: string;
  tagline: string;
  description: string;
  nextSession: string;
  target: RegistrationTarget;
}

export const INTERACTUP_WHATSAPP_NUMBER = '919999999999';

export const FLUENCY_COHORTS: FluencyCohort[] = [
  {
    id: 'sat-eve',
    label: 'Saturday Evening',
    schedule: 'Sat · 6:30 PM – 8:00 PM IST',
    seatsLeft: 3,
    totalSeats: 12,
    format: 'Live Small-Group · Certified',
  },
  {
    id: 'sun-morn',
    label: 'Sunday Morning',
    schedule: 'Sun · 11:00 AM – 12:30 PM IST',
    seatsLeft: 5,
    totalSeats: 12,
    format: 'Live Small-Group · Certified',
  },
];

export const IMPACT_METRICS: ImpactMetric[] = [
  {
    id: 'students',
    value: 5000,
    suffix: '+',
    label: 'Students Empowered',
    detail: 'Active speakers, builders, and peers across India',
  },
  {
    id: 'colleges',
    value: 45,
    suffix: '+',
    label: 'Premier Colleges',
    detail: 'DU, IITs, IIMs, SRCC, Christ, NMIMS & more',
  },
  {
    id: 'showcases',
    value: 120,
    suffix: '+',
    label: 'Public Speaking & Debate Showcases',
    detail: 'Moderated live rounds with mentor feedback',
  },
  {
    id: 'free',
    value: 100,
    suffix: '%',
    label: 'Free Forever',
    detail: 'Zero paywalls, zero gatekeeping, zero ego',
  },
];

export const ACTIVE_COMPETITIONS: CompetitionItem[] = [
  {
    id: 'impromptu-debates',
    title: 'Impromptu Debates & Stage Presence',
    kicker: 'Speaking Arena',
    statusLabel: 'Accepting Registrations',
    schedule: 'Every Saturday · 7:00 PM IST',
    format: '2-Min Surprise Topic',
    teamSize: 'Solo Speaker',
    summary:
      'Step up to a surprise prompt, structure sharp arguments in 60 seconds, and deliver under live peer and mentor evaluation.',
    highlights: [
      '2-minute surprise topic with structured rebuttal round',
      'Live voice modulation & posture scorecard from mentors',
      'Certified Winner & Best Speaker digital badge',
    ],
    accent: 'violet',
    whatsappTag: 'Impromptu Debates & Stage Presence',
  },
  {
    id: 'wellness-mixer',
    title: 'Connect Circle Wellness Mixer',
    kicker: 'Mental Wellness & Bonding',
    statusLabel: 'Slots Open This Week',
    schedule: 'Every Sunday · 5:30 PM IST',
    format: 'Interactive Circle',
    teamSize: 'Open Cohort (18 Max)',
    summary:
      'Unwind from academic pressure through guided bonding games, candid mental health conversations, and empathetic listening exercises.',
    highlights: [
      'Structured ice-breakers & zero-judgement conversation prompts',
      'Practical stress management & emotional resilience takeaways',
      'Peer accountability buddies matched across colleges',
    ],
    accent: 'cyan',
    whatsappTag: 'Connect Circle Wellness Mixer',
  },
  {
    id: 'casing-challenge',
    title: 'Collaborative Soft Skills Casing Challenge',
    kicker: 'Strategy & Teamwork',
    statusLabel: 'Cohort #18 Live',
    schedule: 'Bi-Weekly Friday · 8:00 PM IST',
    format: 'Live Case Sprint',
    teamSize: 'Groups of 3',
    summary:
      'Team up in trios to crack real-world startup, campus, and social-impact briefs—pitched live to student founders and MBA mentors.',
    highlights: [
      'Cross-college teams of 3 (apply solo or with friends)',
      'Practical business & social problem solving in 45 minutes',
      'Pitch deck critique & merit certificate for top trios',
    ],
    accent: 'indigo',
    whatsappTag: 'Collaborative Soft Skills Casing Challenge',
  },
];

export const CIRCLE_QUIZ_QUESTIONS = [
  {
    id: 'goal',
    prompt: 'What is your biggest priority this semester?',
    options: [
      { id: 'fluency', label: 'Conquer stage fear & speak fluently in English' },
      { id: 'debate', label: 'Sharpen impromptu thinking & stage presence' },
      { id: 'wellness', label: 'Find genuine friends & a safe wellness space' },
      { id: 'casing', label: 'Solve real startup & business cases in teams' },
    ],
  },
  {
    id: 'comfort',
    prompt: 'How do you feel right before speaking in front of a room?',
    options: [
      { id: 'fluency', label: 'Nervous — I want a small, supportive 12-person group' },
      { id: 'debate', label: 'Ready to push myself with live timed prompts' },
      { id: 'wellness', label: 'I prefer relaxed, unscripted peer conversations first' },
      { id: 'casing', label: 'Most energized when brainstorming with teammates' },
    ],
  },
] as const;

export const CIRCLE_RECOMMENDATIONS: Record<string, CircleRecommendation> = {
  fluency: {
    id: 'fluency',
    name: "Mrs. Shweta Shukla's Fluency Circle",
    tagline: 'Intimate 12-student cohorts for calm, confident articulation',
    description:
      'Build effortless spoken fluency with warm, personalized guidance, weekly practice prompts, and zero judgement.',
    nextSession: 'Saturday · 6:30 PM IST (3 seats left)',
    target: {
      id: 'shweta-fluency',
      title: "Mrs. Shweta Shukla's Small-Group Fluency Session",
      category: 'fluency',
      subtitle: '100% Free Certified Small-Group Cohort',
      defaultNote: 'Matched via Find Your Circle — Preferred Batch: Saturday Evening',
    },
  },
  debate: {
    id: 'debate',
    name: 'Impromptu Debate & Stage Presence Arena',
    tagline: '2-minute surprise prompts, crisp persuasion, certified badges',
    description:
      'Train your executive presence and quick-thinking muscles alongside speakers from 45+ colleges.',
    nextSession: 'Saturday · 7:00 PM IST',
    target: {
      id: 'impromptu-debates',
      title: 'Impromptu Debates & Stage Presence',
      category: 'competition',
      subtitle: '2-Minute Surprise Topic · Certified Winner Badge',
      defaultNote: 'Matched via Find Your Circle — Solo Speaker Entry',
    },
  },
  wellness: {
    id: 'wellness',
    name: 'Connect Circle Wellness Mixer',
    tagline: 'Where campus strangers turn into lifelong friends',
    description:
      'Experience curated bonding games, candid mental wellness reflections, and authentic human connection.',
    nextSession: 'Sunday · 5:30 PM IST',
    target: {
      id: 'wellness-mixer',
      title: 'Connect Circle Wellness Mixer',
      category: 'competition',
      subtitle: 'Bonding Games · Mental Health & Soft Skills',
      defaultNote: 'Matched via Find Your Circle — Excited for Sunday Mixer',
    },
  },
  casing: {
    id: 'casing',
    name: 'Soft Skills Casing Squad',
    tagline: 'Groups of 3 cracking live business & social challenges',
    description:
      'Collaborate across engineering, MBA, CA, and design backgrounds to pitch structured solutions.',
    nextSession: 'Friday · 8:00 PM IST',
    target: {
      id: 'casing-challenge',
      title: 'Collaborative Soft Skills Casing Challenge',
      category: 'competition',
      subtitle: 'Groups of 3 · Practical Business & Social Problems',
      defaultNote: 'Matched via Find Your Circle — Open to team matching',
    },
  },
};

export function formatWhatsAppRegistrationMessage(params: {
  eventTitle: string;
  name: string;
  college: string;
  streamAndYear: string;
  phone: string;
  note?: string;
}): string {
  const lines = [
    `Hello InteractUp Team!`,
    ``,
    `*Registration Request:* ${params.eventTitle}`,
    `*Full Name:* ${params.name.trim()}`,
    `*College / Organization:* ${params.college.trim()}`,
    `*Course & Year:* ${params.streamAndYear.trim()}`,
    `*WhatsApp Contact:* ${params.phone.trim()}`,
  ];

  if (params.note && params.note.trim()) {
    lines.push(`*Notes / Batch Preference:* ${params.note.trim()}`);
  }

  lines.push(``, `Looking forward to joining the next session!`);
  return lines.join('\n');
}

export function buildWhatsAppHref(message: string): string {
  return `https://wa.me/${INTERACTUP_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
