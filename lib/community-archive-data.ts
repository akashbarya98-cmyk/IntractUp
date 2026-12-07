import { RegistrationTarget } from '@/lib/interactup-data';

// ============================================================================
// 1. FIND YOUR PERFECT CIRCLE (3-STEP MATCHER DATA)
// ============================================================================

export type ProfileId =
  | 'student'
  | 'mba-ca-finance'
  | 'founder'
  | 'corporate'
  | 'creative';

export type PriorityId =
  | 'impromptu-speaking'
  | 'personal-branding'
  | 'mental-wellness'
  | 'corporate-casing'
  | 'startup-pitching';

export type CommitmentId = 'weekly' | 'biweekly' | 'casual';

export interface MatcherOption<T extends string> {
  id: T;
  title: string;
  subtitle: string;
}

export interface TailoredInitiative {
  id: string;
  title: string;
  cadence: string;
  matchReason: string;
  format: string;
  target: RegistrationTarget;
}

export interface MatchedPeer {
  id: string;
  name: string;
  initials: string;
  communityRole: 'Community Chapter Lead' | 'Community Chapter Peer';
  roleTag: string;
  campusOrCity: string;
  interests: string[];
  profiles: ProfileId[];
  priorities: PriorityId[];
  whatsappIntro: string;
}

export const PROFILE_OPTIONS: MatcherOption<ProfileId>[] = [
  {
    id: 'student',
    title: 'College / University Student',
    subtitle: 'Undergrad or postgrad building real-world confidence & network',
  },
  {
    id: 'mba-ca-finance',
    title: 'MBA, CA, or Finance Professional',
    subtitle: 'Aspiring strategists, analysts, and charter candidates',
  },
  {
    id: 'founder',
    title: 'Early Stage Founder',
    subtitle: 'Building a campus venture, SaaS product, or social enterprise',
  },
  {
    id: 'corporate',
    title: 'Corporate Working Professional',
    subtitle: 'Sharpening executive presence, leadership & peer bonds after work',
  },
  {
    id: 'creative',
    title: 'Creative Writer, Actor, or Artist',
    subtitle: 'Storytellers, performers, designers, and expressive thinkers',
  },
];

export const PRIORITY_OPTIONS: MatcherOption<PriorityId>[] = [
  {
    id: 'impromptu-speaking',
    title: 'Impromptu Speaking & Stage Fear',
    subtitle: 'Think clearly on your feet and command any microphone',
  },
  {
    id: 'personal-branding',
    title: 'Personal Branding & LinkedIn',
    subtitle: 'Turn weekly learning reps into credible public proof',
  },
  {
    id: 'mental-wellness',
    title: 'Mental Wellness & True Friends',
    subtitle: 'Safe circles, honest conversations, and zero-ego belonging',
  },
  {
    id: 'corporate-casing',
    title: 'Corporate Casing & Valuation',
    subtitle: 'Solve live business briefs in cross-college teams of three',
  },
  {
    id: 'startup-pitching',
    title: 'Pitching Startups & Venture Funding',
    subtitle: 'Pressure-test your deck, narrative, and investor Q&A',
  },
];

export const COMMITMENT_OPTIONS: MatcherOption<CommitmentId>[] = [
  {
    id: 'weekly',
    title: 'Highly Consistent: Weekly meetings',
    subtitle: 'Structured weekly batches, streak climbing, and steady accountability',
  },
  {
    id: 'biweekly',
    title: 'Flexible: Bi-weekly workshops',
    subtitle: 'High-impact deep dives every two weeks around exams or sprints',
  },
  {
    id: 'casual',
    title: 'Casual: Weekend debates & open DMs',
    subtitle: 'Drop-in weekend clashes, relaxed mixers, and async WhatsApp chats',
  },
];

const INITIATIVE_CATALOG: Record<string, TailoredInitiative> = {
  'shweta-fluency': {
    id: 'shweta-fluency',
    title: "Mrs. Shweta Shukla's Small-Group Fluency Sessions",
    cadence: 'Weekly · Sat & Sun Cohorts',
    format: '12-Person Certified Circle',
    matchReason:
      'Small-group warm coaching engineered to replace stage hesitation with fluent, natural delivery.',
    target: {
      id: 'matcher-shweta-fluency',
      title: "Mrs. Shweta Shukla's Small-Group Fluency Session",
      category: 'fluency',
      subtitle: 'Matched via Find Your Perfect Circle · 100% Free Certified',
      defaultNote: 'Matched via Circle Wizard — Interested in Small-Group Fluency',
    },
  },
  'impromptu-debates': {
    id: 'impromptu-debates',
    title: 'Impromptu Debates & Turncoat Arena',
    cadence: 'Every Saturday · 7:00 PM IST',
    format: '2-Min Surprise Prompt · Ranked',
    matchReason:
      'Sharpens instant argument structure, rebuttal poise, and earns verifiable Streak Arena ranks.',
    target: {
      id: 'matcher-impromptu-debates',
      title: 'Impromptu Debates & Stage Presence',
      category: 'competition',
      subtitle: 'Matched via Find Your Perfect Circle · Solo Speaker',
      defaultNote: 'Matched via Circle Wizard — Ready for Saturday Impromptu Debate',
    },
  },
  'connect-wellness': {
    id: 'connect-wellness',
    title: 'Connect Circle Wellness Mixer',
    cadence: 'Every Sunday · 5:30 PM IST',
    format: 'Guided Peer Listening Circle',
    matchReason:
      'Zero-judgement bonding games and candid check-ins where campus strangers become lifelong friends.',
    target: {
      id: 'matcher-wellness',
      title: 'Connect Circle Wellness Mixer',
      category: 'competition',
      subtitle: 'Matched via Find Your Perfect Circle · Mental Wellness & Bonding',
      defaultNote: 'Matched via Circle Wizard — Joining Connect Circle Sunday Mixer',
    },
  },
  'soft-skills-casing': {
    id: 'soft-skills-casing',
    title: 'Collaborative Soft Skills Casing Challenge',
    cadence: 'Bi-Weekly Friday · 8:00 PM IST',
    format: 'Teams of 3 · Live Case Sprint',
    matchReason:
      'Crack real business, valuation, and market briefs alongside MBA, CA, and engineering peers.',
    target: {
      id: 'matcher-casing',
      title: 'Collaborative Soft Skills Casing Challenge',
      category: 'competition',
      subtitle: 'Matched via Find Your Perfect Circle · Groups of 3',
      defaultNote: 'Matched via Circle Wizard — Interested in Casing & Valuation Track',
    },
  },
  'startup-hub': {
    id: 'startup-hub',
    title: 'StartUp to ScaleUp Pitch Hub',
    cadence: 'Bi-Weekly Saturday · Founder Room',
    format: '3-Min Pitch + Investor Q&A',
    matchReason:
      'Refine your startup narrative, traction metrics, and storytelling with operators and founders.',
    target: {
      id: 'matcher-startup-hub',
      title: 'StartUp to ScaleUp Pitch Hub',
      category: 'community',
      subtitle: 'Matched via Find Your Perfect Circle · Founders & Builders',
      defaultNote: 'Matched via Circle Wizard — Looking to pitch & network at Startup Hub',
    },
  },
  'linkedin-branding-lab': {
    id: 'linkedin-branding-lab',
    title: 'Personal Branding & CV Review Sprint',
    cadence: 'Bi-Weekly Sunday · Live Workshop',
    format: 'Portfolio Critique + LinkedIn Lab',
    matchReason:
      'Transform your projects, debates, and verified credentials into standout recruiter visibility.',
    target: {
      id: 'matcher-branding-lab',
      title: 'CV Review & LinkedIn Personal Branding Lab',
      category: 'community',
      subtitle: 'Matched via Find Your Perfect Circle · Career & Branding',
      defaultNote: 'Matched via Circle Wizard — Joining Personal Branding & CV Sprint',
    },
  },
  'mock-press-jam': {
    id: 'mock-press-jam',
    title: 'JAM 2.0 & Mock Press Simulations',
    cadence: 'Weekend Drop-Ins · High Energy',
    format: 'Expressive Character & Press Rooms',
    matchReason:
      'Blend quick wit, character storytelling, and rapid-fire audience Q&A in an electrifying arena.',
    target: {
      id: 'matcher-mock-press',
      title: 'JAM 2.0 & Mock Press Simulation Arena',
      category: 'competition',
      subtitle: 'Matched via Find Your Perfect Circle · Expressive Speaking',
      defaultNote: 'Matched via Circle Wizard — Joining JAM 2.0 / Mock Press Room',
    },
  },
};

export const COMMUNITY_PEERS: MatchedPeer[] = [
  {
    id: 'peer-ananya',
    name: 'Ananya Verma',
    initials: 'AV',
    communityRole: 'Community Chapter Lead',
    roleTag: 'DU North Campus · Fluency Host',
    campusOrCity: 'New Delhi',
    interests: ['Impromptu Speaking', 'Fluency Batches', 'Turncoat Debates'],
    profiles: ['student', 'creative'],
    priorities: ['impromptu-speaking', 'personal-branding'],
    whatsappIntro: 'Hi Ananya! I matched with your Fluency & Speaking circle on InteractUp.',
  },
  {
    id: 'peer-rohan',
    name: 'Rohan Malhotra',
    initials: 'RM',
    communityRole: 'Community Chapter Lead',
    roleTag: 'CA Finalist & MBA Prep · Casing Lead',
    campusOrCity: 'Mumbai',
    interests: ['Corporate Casing', 'Valuation Briefs', 'Mock Interviews'],
    profiles: ['mba-ca-finance', 'corporate', 'student'],
    priorities: ['corporate-casing', 'personal-branding'],
    whatsappIntro: 'Hi Rohan! I matched with your Corporate Casing & Finance circle on InteractUp.',
  },
  {
    id: 'peer-kavya',
    name: 'Kavya Nair',
    initials: 'KN',
    communityRole: 'Community Chapter Peer',
    roleTag: 'Connect Circle Facilitator · Wellness',
    campusOrCity: 'Bengaluru',
    interests: ['Mental Wellness', 'Sunday Mixers', 'Authentic Storytelling'],
    profiles: ['student', 'corporate', 'creative'],
    priorities: ['mental-wellness', 'impromptu-speaking'],
    whatsappIntro: 'Hi Kavya! I matched with your Connect Circle Wellness community on InteractUp.',
  },
  {
    id: 'peer-siddharth',
    name: 'Siddharth Rao',
    initials: 'SR',
    communityRole: 'Community Chapter Lead',
    roleTag: 'Student Founder · Startup Hub Host',
    campusOrCity: 'Bengaluru',
    interests: ['Pitch Decks', 'Venture Q&A', 'Bangalore Meetups'],
    profiles: ['founder', 'corporate', 'student'],
    priorities: ['startup-pitching', 'corporate-casing'],
    whatsappIntro: 'Hi Siddharth! I matched with your StartUp to ScaleUp Hub circle on InteractUp.',
  },
  {
    id: 'peer-mehak',
    name: 'Mehak Kapoor',
    initials: 'MK',
    communityRole: 'Community Chapter Peer',
    roleTag: 'Theatre & Content Strategist',
    campusOrCity: 'Pune',
    interests: ['Mock Press', 'JAM 2.0', 'LinkedIn Storytelling'],
    profiles: ['creative', 'student', 'founder'],
    priorities: ['personal-branding', 'impromptu-speaking', 'mental-wellness'],
    whatsappIntro: 'Hi Mehak! I matched with your Creative Speaking & Branding circle on InteractUp.',
  },
  {
    id: 'peer-aditya',
    name: 'Aditya Deshmukh',
    initials: 'AD',
    communityRole: 'Community Chapter Peer',
    roleTag: 'Product Analyst · Weekend Debater',
    campusOrCity: 'Hyderabad',
    interests: ['Executive Presence', 'Weekend Battles', 'CV Reviews'],
    profiles: ['corporate', 'mba-ca-finance'],
    priorities: ['impromptu-speaking', 'corporate-casing', 'personal-branding'],
    whatsappIntro: 'Hi Aditya! I matched with your Working Professionals & Debate circle on InteractUp.',
  },
];

export function matchInitiativesAndPeers(
  profile: ProfileId,
  priority: PriorityId,
  commitment: CommitmentId
): {
  initiatives: TailoredInitiative[];
  peers: MatchedPeer[];
} {
  const pickedIds: string[] = [];
  const addUnique = (id: string) => {
    if (!pickedIds.includes(id) && INITIATIVE_CATALOG[id]) {
      pickedIds.push(id);
    }
  };

  // Primary pick driven by Highest Priority
  switch (priority) {
    case 'impromptu-speaking':
      addUnique('shweta-fluency');
      addUnique('impromptu-debates');
      break;
    case 'personal-branding':
      addUnique('linkedin-branding-lab');
      addUnique('impromptu-debates');
      break;
    case 'mental-wellness':
      addUnique('connect-wellness');
      addUnique('shweta-fluency');
      break;
    case 'corporate-casing':
      addUnique('soft-skills-casing');
      addUnique('linkedin-branding-lab');
      break;
    case 'startup-pitching':
      addUnique('startup-hub');
      addUnique('soft-skills-casing');
      break;
  }

  // Secondary flavor driven by Profile + Commitment
  if (profile === 'creative' || commitment === 'casual') {
    addUnique('mock-press-jam');
  }
  if (profile === 'founder') {
    addUnique('startup-hub');
  }
  if (profile === 'mba-ca-finance') {
    addUnique('soft-skills-casing');
  }
  if (commitment === 'weekly') {
    addUnique('shweta-fluency');
  } else if (commitment === 'biweekly') {
    addUnique('linkedin-branding-lab');
  } else {
    addUnique('connect-wellness');
  }

  // Ensure exactly 3 crisp recommendations
  const fallbackOrder = [
    'shweta-fluency',
    'impromptu-debates',
    'connect-wellness',
    'soft-skills-casing',
  ];
  for (const fb of fallbackOrder) {
    if (pickedIds.length >= 3) break;
    addUnique(fb);
  }

  const initiatives = pickedIds.slice(0, 3).map((id) => INITIATIVE_CATALOG[id]);

  // Rank peers by relevance to chosen profile & priority
  const scoredPeers = [...COMMUNITY_PEERS].sort((a, b) => {
    const scoreA =
      (a.priorities.includes(priority) ? 3 : 0) +
      (a.profiles.includes(profile) ? 2 : 0);
    const scoreB =
      (b.priorities.includes(priority) ? 3 : 0) +
      (b.profiles.includes(profile) ? 2 : 0);
    return scoreB - scoreA;
  });

  return {
    initiatives,
    peers: scoredPeers.slice(0, 4),
  };
}

// ============================================================================
// 2. THE LIVE EXPERIENCE GALLERY (19 AUTHENTIC INTERACTUP ARCHIVE ITEMS)
// ============================================================================

export type GalleryCategory =
  | 'All Archive'
  | 'Reels & Clips'
  | 'Leader Talks'
  | 'Debates & Battles'
  | 'Workshops & Meetups';

export type GalleryCoverPattern =
  | 'grid'
  | 'waves'
  | 'rings'
  | 'diagonal'
  | 'orbit';

export interface GalleryCoverDesign {
  mesh: string;
  accentHex: string;
  pattern: GalleryCoverPattern;
  formatTag: string;
  episodeCode: string;
}

export interface GalleryArchiveItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All Archive'>;
  subtitle: string;
  duration: string;
  format: string;
  locationOrCohort: string;
  featuredSpan?: 'wide' | 'tall' | 'standard';
  cover: GalleryCoverDesign;
  highlightQuote: string;
  takeaways: string[];
  chapters: { time: string; label: string }[];
  nextSessionTarget: RegistrationTarget;
}

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All Archive',
  'Reels & Clips',
  'Leader Talks',
  'Debates & Battles',
  'Workshops & Meetups',
];

export const GALLERY_ARCHIVE_ITEMS: GalleryArchiveItem[] = [
  // ---- REELS & CLIPS (4) ----
  {
    id: 'mock-press-samay',
    title: 'Mock Press: Samay Raina Simulation',
    category: 'Reels & Clips',
    subtitle: 'Rapid-fire comedy & crisis press room simulation',
    duration: '01:48',
    format: 'Highlight Reel',
    locationOrCohort: 'InteractUp Live Room · Clip #42',
    featuredSpan: 'wide',
    cover: {
      mesh: 'radial-gradient(ellipse 75% 70% at 15% 15%, rgba(124, 58, 237, 0.72), transparent 62%), radial-gradient(ellipse 65% 65% at 88% 22%, rgba(236, 72, 153, 0.52), transparent 60%), radial-gradient(ellipse 60% 60% at 55% 95%, rgba(6, 182, 212, 0.35), transparent 65%), linear-gradient(135deg, #0D091A 0%, #160D28 52%, #080E18 100%)',
      accentHex: '#F472B6',
      pattern: 'waves',
      formatTag: '01:48 · REEL',
      episodeCode: 'CLIP 42',
    },
    highlightQuote:
      'Staying razor-sharp under rapid media cross-questioning without losing timing or composure.',
    takeaways: [
      'How to pivot tough press questions using humor and calm framing',
      'Holding room energy during chaotic multi-mic interruptions',
      'Instant vocal timing drills practiced by InteractUp speakers',
    ],
    chapters: [
      { time: '00:00', label: 'Opening Statement' },
      { time: '00:42', label: 'Rapid-Fire Press Barrage' },
      { time: '01:18', label: 'Viral Punchline Recovery' },
    ],
    nextSessionTarget: {
      id: 'next-mock-press',
      title: 'InteractUp Mock Press Simulation Night',
      category: 'competition',
      subtitle: 'Step into the hot seat or join the student press panel',
      defaultNote: 'Inspired by Mock Press: Samay Raina Simulation clip',
    },
  },
  {
    id: 'mock-press-rahul',
    title: 'Mock Press: Rahul Gandhi Simulation',
    category: 'Reels & Clips',
    subtitle: 'High-stakes policy & political rebuttal simulation',
    duration: '02:14',
    format: 'Highlight Reel',
    locationOrCohort: 'Policy & Media Club · Clip #39',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 75% 65% at 82% 18%, rgba(56, 189, 248, 0.55), transparent 60%), radial-gradient(ellipse 70% 65% at 18% 82%, rgba(99, 102, 241, 0.55), transparent 60%), linear-gradient(145deg, #071120 0%, #101530 55%, #090C18 100%)',
      accentHex: '#38BDF8',
      pattern: 'grid',
      formatTag: '02:14 · REEL',
      episodeCode: 'CLIP 39',
    },
    highlightQuote:
      'Framing structured policy counter-arguments cleanly under live audience scrutiny.',
    takeaways: [
      'Bridging techniques to stay on-message under tough follow-ups',
      'Diplomatic body language and eye-contact discipline',
      'Fact-anchored persuasion in 45-second soundbites',
    ],
    chapters: [
      { time: '00:00', label: 'Policy Brief Intro' },
      { time: '00:54', label: 'Cross-Questioning Round' },
      { time: '01:40', label: 'Closing Summary' },
    ],
    nextSessionTarget: {
      id: 'next-mock-press-policy',
      title: 'InteractUp Mock Press & Policy Arena',
      category: 'competition',
      subtitle: 'Live press room simulation · 100% Free',
      defaultNote: 'Inspired by Mock Press: Rahul Gandhi Simulation',
    },
  },
  {
    id: 'reel-jam-2-1',
    title: 'Reel: JAM 2.0 Speaking Clash',
    category: 'Reels & Clips',
    subtitle: '60-second Just-A-Minute zero-hesitation clash',
    duration: '01:12',
    format: '60s Clash Clip',
    locationOrCohort: 'JAM 2.0 Finals · Round 1',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 70% at 22% 20%, rgba(6, 182, 212, 0.58), transparent 62%), radial-gradient(ellipse 65% 65% at 85% 80%, rgba(139, 92, 246, 0.6), transparent 60%), linear-gradient(135deg, #06141C 0%, #0E1024 55%, #120B22 100%)',
      accentHex: '#22D3EE',
      pattern: 'rings',
      formatTag: '01:12 · REEL',
      episodeCode: 'JAM R1',
    },
    highlightQuote:
      'No hesitation, no repetition, no deviation—pure mental agility on the mic.',
    takeaways: [
      'Eliminating filler words ("um", "uh", "like") under buzzer pressure',
      'Spotting semantic pivots to steal the floor fairly',
      'High-clarity enunciation at 150+ WPM',
    ],
    chapters: [
      { time: '00:00', label: 'Prompt Reveal' },
      { time: '00:26', label: 'Buzzer Interruption' },
      { time: '00:52', label: 'Final 10s Sprint' },
    ],
    nextSessionTarget: {
      id: 'next-jam-2',
      title: 'JAM 2.0 Speaking Clash',
      category: 'competition',
      subtitle: 'Just-A-Minute impromptu speaking sprint · Open Entry',
      defaultNote: 'Watched Reel: JAM 2.0 Speaking Clash — want to join next round',
    },
  },
  {
    id: 'reel-jam-2-2',
    title: 'Reel 2: JAM 2.0 Speaking Clash',
    category: 'Reels & Clips',
    subtitle: 'Tie-breaker lightning round & crowd verdict',
    duration: '01:28',
    format: '60s Clash Clip',
    locationOrCohort: 'JAM 2.0 Finals · Tie-Breaker',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 70% 65% at 82% 24%, rgba(245, 158, 11, 0.5), transparent 58%), radial-gradient(ellipse 75% 70% at 15% 78%, rgba(124, 58, 237, 0.65), transparent 62%), linear-gradient(140deg, #140B1D 0%, #161020 50%, #1B1209 100%)',
      accentHex: '#FBBF24',
      pattern: 'diagonal',
      formatTag: '01:28 · REEL',
      episodeCode: 'JAM FINALE',
    },
    highlightQuote:
      'When two finalists trade the mic four times in sixty seconds and the room erupts.',
    takeaways: [
      'Keeping calm breathing during back-to-back buzzer challenges',
      'Opening strong in the first 3 seconds of your turn',
      'Winning audience conviction with crisp vocal pauses',
    ],
    chapters: [
      { time: '00:00', label: 'Sudden-Death Rules' },
      { time: '00:35', label: 'Triple Mic Swap' },
      { time: '01:05', label: 'Judge Verdict' },
    ],
    nextSessionTarget: {
      id: 'next-jam-2-tiebreaker',
      title: 'JAM 2.0 Speaking Clash',
      category: 'competition',
      subtitle: 'Weekly impromptu speaking showdown',
      defaultNote: 'Inspired by Reel 2: JAM 2.0 Speaking Clash',
    },
  },

  // ---- LEADER TALKS (7) ----
  {
    id: 'talk-agam-agarwal',
    title: 'Agam Agarwal (Tech Lead)',
    category: 'Leader Talks',
    subtitle: 'Engineering leadership, system clarity & standing out early',
    duration: '42:15',
    format: 'Fireside Session',
    locationOrCohort: 'Tech Leadership Series',
    featuredSpan: 'wide',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 70% at 85% 20%, rgba(14, 165, 233, 0.56), transparent 60%), radial-gradient(ellipse 70% 65% at 16% 85%, rgba(79, 70, 229, 0.62), transparent 62%), linear-gradient(135deg, #070C1B 0%, #0E142E 52%, #071822 100%)',
      accentHex: '#38BDF8',
      pattern: 'grid',
      formatTag: '42:15 · FIRESIDE',
      episodeCode: 'TALK 01',
    },
    highlightQuote:
      'Great engineers write clean code; tech leads communicate trade-offs so entire teams move faster.',
    takeaways: [
      'How junior developers earn high-trust ownership in their first 90 days',
      'Communicating complex architecture clearly to non-technical stakeholders',
      'Building a real proof-of-work portfolio beyond college assignments',
    ],
    chapters: [
      { time: '00:00', label: 'Journey to Tech Lead' },
      { time: '16:20', label: 'Communication as a Code Multiplier' },
      { time: '31:45', label: 'Live Student Q&A' },
    ],
    nextSessionTarget: {
      id: 'next-leader-talk-tech',
      title: 'InteractUp Leader Talks Series',
      category: 'community',
      subtitle: 'Direct fireside Q&A with Tech Leads, VPs & Operators',
      defaultNote: 'Interested in upcoming Leader Talks after viewing Agam Agarwal session',
    },
  },
  {
    id: 'talk-rajeev-tiwari',
    title: 'Rajeev Tiwari (VP)',
    category: 'Leader Talks',
    subtitle: 'Scaling teams, executive presence & boardroom persuasion',
    duration: '48:30',
    format: 'Executive Keynote',
    locationOrCohort: 'Executive Leadership Circle',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 68% at 18% 18%, rgba(245, 158, 11, 0.48), transparent 60%), radial-gradient(ellipse 70% 68% at 85% 84%, rgba(79, 70, 229, 0.55), transparent 62%), linear-gradient(140deg, #12101F 0%, #171422 50%, #1C150A 100%)',
      accentHex: '#FBBF24',
      pattern: 'orbit',
      formatTag: '48:30 · KEYNOTE',
      episodeCode: 'TALK 02',
    },
    highlightQuote:
      'Executive presence is not about being the loudest voice—it is about bringing calm clarity to ambiguity.',
    takeaways: [
      'Decision frameworks VPs use when data is incomplete',
      'How young graduates earn seat-at-the-table trust early',
      'Structuring 3-minute updates that senior leadership remembers',
    ],
    chapters: [
      { time: '00:00', label: 'From Campus to VP' },
      { time: '19:10', label: 'Executive Presence Playbook' },
      { time: '36:00', label: 'Candid Career Q&A' },
    ],
    nextSessionTarget: {
      id: 'next-leader-talk-vp',
      title: 'InteractUp Executive Leader Talks',
      category: 'community',
      subtitle: 'Monthly live firesides with VPs & Industry Mentors',
      defaultNote: 'Inspired by Rajeev Tiwari (VP) session',
    },
  },
  {
    id: 'talk-ca-cfa-elite',
    title: 'CA & CFA Elite',
    category: 'Leader Talks',
    subtitle: 'Cracking elite finance charters, equity research & valuation',
    duration: '51:05',
    format: 'Panel Roundtable',
    locationOrCohort: 'Finance & Strategy Guild',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 65% at 80% 22%, rgba(16, 185, 129, 0.48), transparent 60%), radial-gradient(ellipse 70% 68% at 18% 82%, rgba(30, 64, 175, 0.55), transparent 62%), linear-gradient(135deg, #071716 0%, #0B1626 55%, #090F1A 100%)',
      accentHex: '#34D399',
      pattern: 'diagonal',
      formatTag: '51:05 · PANEL',
      episodeCode: 'TALK 03',
    },
    highlightQuote:
      'Technical mastery gets you shortlisted; articulating investment conviction gets you hired.',
    takeaways: [
      'Balancing articleship, CFA prep, and real-world financial modeling',
      'How to present a crisp 2-minute stock pitch in interviews',
      'Common soft-skill blind spots finance candidates must fix early',
    ],
    chapters: [
      { time: '00:00', label: 'Charter Roadmaps Compared' },
      { time: '22:40', label: 'Live Valuation Pitch Breakdown' },
      { time: '40:15', label: 'Panel Q&A' },
    ],
    nextSessionTarget: {
      id: 'next-finance-guild',
      title: 'CA, CFA & Corporate Casing Guild',
      category: 'community',
      subtitle: 'Live finance roundtables & valuation casing cohorts',
      defaultNote: 'Interested in Finance & Casing sessions (CA & CFA Elite)',
    },
  },
  {
    id: 'talk-hr-volvo',
    title: 'HR Lead Volvo India',
    category: 'Leader Talks',
    subtitle: 'Inside campus hiring rooms, cultural fit & authentic interviews',
    duration: '44:20',
    format: 'Hiring Fireside',
    locationOrCohort: 'Career Readiness Series',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 68% at 22% 20%, rgba(99, 102, 241, 0.58), transparent 60%), radial-gradient(ellipse 68% 64% at 84% 80%, rgba(14, 165, 233, 0.48), transparent 62%), linear-gradient(145deg, #090D1F 0%, #121531 52%, #071422 100%)',
      accentHex: '#818CF8',
      pattern: 'rings',
      formatTag: '44:20 · KEYNOTE',
      episodeCode: 'TALK 04',
    },
    highlightQuote:
      'Recruiters spot rehearsed scripts in ten seconds—structured authenticity wins every panel.',
    takeaways: [
      'What global MNC hiring panels actually score during group discussions',
      'Turning failure stories into credible behavioral interview answers',
      'How community leadership signals stand out on fresher resumes',
    ],
    chapters: [
      { time: '00:00', label: 'Inside MNC Hiring Rubrics' },
      { time: '18:05', label: 'STAR Storytelling Done Right' },
      { time: '34:50', label: 'Live Resume & Interview Q&A' },
    ],
    nextSessionTarget: {
      id: 'next-hr-fireside',
      title: 'InteractUp Career & HR Mentorship Session',
      category: 'community',
      subtitle: 'Direct hiring insights from corporate HR leaders',
      defaultNote: 'Inspired by HR Lead Volvo India session',
    },
  },
  {
    id: 'talk-vp-paytm',
    title: 'VP Paytm',
    category: 'Leader Talks',
    subtitle: 'Hyper-growth fintech, product velocity & owning big bets',
    duration: '46:40',
    format: 'Fintech Fireside',
    locationOrCohort: 'Product & Growth Series',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 70% 65% at 82% 18%, rgba(6, 182, 212, 0.62), transparent 58%), radial-gradient(ellipse 72% 68% at 20% 82%, rgba(37, 99, 235, 0.58), transparent 62%), linear-gradient(140deg, #061326 0%, #091B34 55%, #070E1A 100%)',
      accentHex: '#22D3EE',
      pattern: 'waves',
      formatTag: '46:40 · FIRESIDE',
      episodeCode: 'TALK 05',
    },
    highlightQuote:
      'In Indian fintech, shipping fast means listening closer to real merchants than to slide decks.',
    takeaways: [
      'How high-velocity product teams prioritize under extreme scale',
      'Breaking into product management straight out of college',
      'Why crisp storytelling matters as much as SQL and metrics',
    ],
    chapters: [
      { time: '00:00', label: 'Scaling Fintech at India Speed' },
      { time: '21:15', label: 'Product Sense Case Walkthrough' },
      { time: '37:30', label: 'Student Builder Q&A' },
    ],
    nextSessionTarget: {
      id: 'next-fintech-talk',
      title: 'InteractUp Product & Startup Leader Talks',
      category: 'community',
      subtitle: 'Live sessions with VPs & startup operators',
      defaultNote: 'Inspired by VP Paytm Leader Talk',
    },
  },
  {
    id: 'talk-darpan-vashishtha',
    title: 'Darpan Vashishtha',
    category: 'Leader Talks',
    subtitle: 'Personal growth, stage confidence & building resilient habits',
    duration: '39:50',
    format: 'Featured Spotlight',
    locationOrCohort: 'InteractUp Keynote Archive',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 68% at 20% 22%, rgba(168, 85, 247, 0.6), transparent 60%), radial-gradient(ellipse 68% 64% at 85% 78%, rgba(244, 114, 182, 0.45), transparent 62%), linear-gradient(145deg, #130920 0%, #1B102E 52%, #140B1A 100%)',
      accentHex: '#C084FC',
      pattern: 'orbit',
      formatTag: '39:50 · KEYNOTE',
      episodeCode: 'TALK 06',
    },
    highlightQuote:
      'Small promises kept to yourself every week build an unshakeable presence when the spotlight turns on.',
    takeaways: [
      'Replacing perfectionism with weekly public practice reps',
      'Building a personal board of peers who challenge your blind spots',
      'Practical mindset resets before high-stakes interviews or speeches',
    ],
    chapters: [
      { time: '00:00', label: 'Breaking Early Self-Doubt' },
      { time: '14:40', label: 'The Compounding Weekly Rep' },
      { time: '29:15', label: 'Community Reflections' },
    ],
    nextSessionTarget: {
      id: 'next-spotlight-talk',
      title: 'InteractUp Leader Talks & Growth Spotlights',
      category: 'community',
      subtitle: 'Join our next live interactive speaker spotlight',
      defaultNote: 'Inspired by Darpan Vashishtha Leader Talk',
    },
  },
  {
    id: 'talk-vp-bain',
    title: 'VP Bain & Company',
    category: 'Leader Talks',
    subtitle: 'MECE problem solving, consulting interviews & boardroom clarity',
    duration: '53:10',
    format: 'Consulting Masterclass',
    locationOrCohort: 'Strategy & Casing Series',
    featuredSpan: 'wide',
    cover: {
      mesh: 'radial-gradient(ellipse 75% 68% at 84% 20%, rgba(225, 29, 72, 0.5), transparent 60%), radial-gradient(ellipse 70% 68% at 18% 82%, rgba(245, 158, 11, 0.42), transparent 60%), linear-gradient(135deg, #180A12 0%, #1A1020 55%, #0F0D18 100%)',
      accentHex: '#FB7185',
      pattern: 'grid',
      formatTag: '53:10 · KEYNOTE',
      episodeCode: 'TALK 07',
    },
    highlightQuote:
      'Top-down communication—lead with the answer first, then prove it in three crisp pillars.',
    takeaways: [
      'Live breakdown of the Pyramid Principle for consulting & MBA cases',
      'How to stay composed when an interviewer challenges your math',
      'What separates top-1% casing candidates during campus recruitment',
    ],
    chapters: [
      { time: '00:00', label: 'Answer-First Communication' },
      { time: '20:30', label: 'Live Consulting Case Demo' },
      { time: '41:00', label: 'MBB Prep Q&A' },
    ],
    nextSessionTarget: {
      id: 'next-bain-casing',
      title: 'Collaborative Soft Skills Casing Challenge',
      category: 'competition',
      subtitle: 'Apply MECE & answer-first thinking in live teams of 3',
      defaultNote: 'Inspired by VP Bain & Company Masterclass',
    },
  },

  // ---- DEBATES & BATTLES (4) ----
  {
    id: 'debate-intense-battle',
    title: 'Intense Speaking Battle',
    category: 'Debates & Battles',
    subtitle: 'Head-to-head knockout rounds with live audience scoring',
    duration: '18:45',
    format: 'Knockout Arena',
    locationOrCohort: 'Saturday Arena · Season 4',
    featuredSpan: 'wide',
    cover: {
      mesh: 'radial-gradient(ellipse 75% 70% at 15% 20%, rgba(244, 63, 94, 0.58), transparent 60%), radial-gradient(ellipse 72% 68% at 86% 80%, rgba(124, 58, 237, 0.62), transparent 60%), linear-gradient(135deg, #1B0912 0%, #150C24 52%, #0B0A16 100%)',
      accentHex: '#FB7185',
      pattern: 'diagonal',
      formatTag: '18:45 · DEBATE',
      episodeCode: 'ARENA S4',
    },
    highlightQuote:
      'Two speakers, one controversial motion, sixty seconds to rebut without losing poise.',
    takeaways: [
      'Structuring counter-arguments in real time while your opponent speaks',
      'Using vocal contrast instead of shouting to win over a room',
      'Live peer & mentor feedback scorecard breakdown',
    ],
    chapters: [
      { time: '00:00', label: 'Motion Reveal & Toss' },
      { time: '06:20', label: 'Crossfire Rebuttals' },
      { time: '14:10', label: 'Final Verdicts & Badges' },
    ],
    nextSessionTarget: {
      id: 'next-intense-battle',
      title: 'Impromptu Debates & Stage Presence',
      category: 'competition',
      subtitle: 'Saturday 7:00 PM IST · Certified Winner Badge',
      defaultNote: 'Inspired by Intense Speaking Battle — ready to compete',
    },
  },
  {
    id: 'debate-weekly-shweta',
    title: 'Weekly Speaking Battle (Mrs. Shweta Shukla)',
    category: 'Debates & Battles',
    subtitle: 'Mentored small-group fluency clash with live coaching',
    duration: '26:10',
    format: 'Mentored Cohort',
    locationOrCohort: 'Fluency Chapter · Certified Batch',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 68% at 82% 20%, rgba(139, 92, 246, 0.62), transparent 60%), radial-gradient(ellipse 70% 65% at 18% 82%, rgba(20, 184, 166, 0.5), transparent 62%), linear-gradient(145deg, #100B22 0%, #0E1528 52%, #07191A 100%)',
      accentHex: '#A78BFA',
      pattern: 'waves',
      formatTag: '26:10 · DEBATE',
      episodeCode: 'FLUENCY',
    },
    highlightQuote:
      'Every participant speaks, receives warm surgical feedback, and immediately tries a sharper second take.',
    takeaways: [
      'Micro-corrections on pronunciation, pacing, and sentence transitions',
      'Turning first-time shyness into calm 2-minute storytelling',
      'Weekly streak progression toward verified InteractUp credentials',
    ],
    chapters: [
      { time: '00:00', label: 'Warm-Up Prompts' },
      { time: '11:05', label: 'Live Mentored Feedback' },
      { time: '21:30', label: 'Second-Take Breakthroughs' },
    ],
    nextSessionTarget: {
      id: 'next-shweta-battle',
      title: "Mrs. Shweta Shukla's Small-Group Fluency Session",
      category: 'fluency',
      subtitle: 'Weekly Certified Small-Group Batch · 100% Free',
      defaultNote: 'Watched Weekly Speaking Battle (Mrs. Shweta Shukla) archive',
    },
  },
  {
    id: 'debate-orators-arena',
    title: "The Orator's Arena Tournament",
    category: 'Debates & Battles',
    subtitle: 'Inter-college flagship speaking championship across 45+ campuses',
    duration: '34:20',
    format: 'Flagship Tournament',
    locationOrCohort: 'Pan-India Championship Finals',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 75% 70% at 50% 15%, rgba(251, 191, 36, 0.55), transparent 60%), radial-gradient(ellipse 70% 68% at 15% 85%, rgba(124, 58, 237, 0.58), transparent 62%), linear-gradient(140deg, #1A1308 0%, #171024 55%, #0C0A16 100%)',
      accentHex: '#FCD34D',
      pattern: 'rings',
      formatTag: '34:20 · FINALS',
      episodeCode: 'ORATOR',
    },
    highlightQuote:
      'Over 180 speakers entered; six finalists commanded the grand stage with unforgettable speeches.',
    takeaways: [
      'Opening hooks that silence a 300-person auditorium in five seconds',
      'Blending personal vulnerability with sharp analytical data',
      'How Streak Arena regulars dominate tournament finals',
    ],
    chapters: [
      { time: '00:00', label: 'Grand Finals Opening' },
      { time: '15:40', label: 'Top-3 Championship Speeches' },
      { time: '28:55', label: 'Laureate Crown Ceremony' },
    ],
    nextSessionTarget: {
      id: 'next-orators-arena',
      title: "The Orator's Arena Tournament Qualifiers",
      category: 'competition',
      subtitle: 'Inter-college speaking championship · Certified Badges',
      defaultNote: "Registering for next Orator's Arena Tournament qualifier",
    },
  },
  {
    id: 'debate-turncoat',
    title: 'Turncoat Debate Challenge',
    category: 'Debates & Battles',
    subtitle: 'Argue FOR and AGAINST the same motion on a live buzzer switch',
    duration: '15:30',
    format: 'Turncoat Format',
    locationOrCohort: 'Skill Studio · Cognitive Agility',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 68% 68% at 18% 25%, rgba(6, 182, 212, 0.58), transparent 58%), radial-gradient(ellipse 68% 68% at 84% 75%, rgba(249, 115, 22, 0.52), transparent 58%), linear-gradient(135deg, #071520 0%, #141022 50%, #1C100A 100%)',
      accentHex: '#FB923C',
      pattern: 'orbit',
      formatTag: '15:30 · DEBATE',
      episodeCode: 'TURNCOAT',
    },
    highlightQuote:
      'The ultimate test of intellectual empathy: defending a stance passionately, then dismantling it on the bell.',
    takeaways: [
      'Seamless verbal transitions when the moderator rings the switch bell',
      'Building steel-man arguments for both sides of any debate',
      'Mental flexibility that transfers directly to consulting & leadership',
    ],
    chapters: [
      { time: '00:00', label: 'Motion & For Stance' },
      { time: '05:15', label: 'First Bell: Instant Flip' },
      { time: '11:40', label: 'Double-Switch Finale' },
    ],
    nextSessionTarget: {
      id: 'next-turncoat',
      title: 'Turncoat Debate Challenge',
      category: 'competition',
      subtitle: 'Live buzzer-switch debate format · Free Entry',
      defaultNote: 'Joining the next Turncoat Debate Challenge',
    },
  },

  // ---- WORKSHOPS & MEETUPS (4) ----
  {
    id: 'workshop-hustle-market',
    title: 'Hustle & Market Masterclass',
    category: 'Workshops & Meetups',
    subtitle: 'Decoding market sizing, GTM strategy & practical consumer insight',
    duration: '47:10',
    format: 'Hands-On Workshop',
    locationOrCohort: 'Strategy & Growth Track',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 68% at 82% 20%, rgba(249, 115, 22, 0.52), transparent 60%), radial-gradient(ellipse 70% 68% at 16% 84%, rgba(99, 102, 241, 0.56), transparent 62%), linear-gradient(145deg, #17100B 0%, #131126 52%, #0B0D18 100%)',
      accentHex: '#FB923C',
      pattern: 'grid',
      formatTag: '47:10 · WORKSHOP',
      episodeCode: 'LAB 01',
    },
    highlightQuote:
      'Skip textbook jargon—learn how real Indian brands win their first 10,000 paying customers.',
    takeaways: [
      'Live teardown of 3 breakout D2C and SaaS distribution loops',
      'Quick back-of-the-envelope market sizing for casing interviews',
      'Interactive 20-minute breakout GTM sprint in trios',
    ],
    chapters: [
      { time: '00:00', label: 'Distribution Over Ideas' },
      { time: '19:25', label: 'Live Breakout Market Sprint' },
      { time: '38:10', label: 'Mentor Teardowns' },
    ],
    nextSessionTarget: {
      id: 'next-hustle-market',
      title: 'Hustle & Market Masterclass',
      category: 'community',
      subtitle: 'Practical GTM & strategy workshop · Free',
      defaultNote: 'Registering for upcoming Hustle & Market Masterclass',
    },
  },
  {
    id: 'workshop-cv-mock',
    title: 'CV Review & Mock Interviews',
    category: 'Workshops & Meetups',
    subtitle: 'Line-by-line resume surgery & live stress-tested mock panels',
    duration: '55:00',
    format: 'Career Clinic',
    locationOrCohort: 'Placement Readiness Cohort',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 74% 68% at 20% 22%, rgba(16, 185, 129, 0.54), transparent 60%), radial-gradient(ellipse 70% 68% at 85% 82%, rgba(6, 182, 212, 0.52), transparent 62%), linear-gradient(135deg, #071916 0%, #091822 52%, #0A0E18 100%)',
      accentHex: '#34D399',
      pattern: 'diagonal',
      formatTag: '55:00 · CLINIC',
      episodeCode: 'LAB 02',
    },
    highlightQuote:
      'Every bullet on your resume should answer one question: what actually changed because you were there?',
    takeaways: [
      'Quantifying college club, internship, and community impact bullets',
      'Live 1-on-1 mock interview hot seats with instant tone feedback',
      'Zero-fluff ATS formatting checklist shared with all attendees',
    ],
    chapters: [
      { time: '00:00', label: 'Before & After CV Teardowns' },
      { time: '24:00', label: 'Live Mock Interview Hot Seat' },
      { time: '45:20', label: 'Recruiter Red Flags Checklist' },
    ],
    nextSessionTarget: {
      id: 'next-cv-mock',
      title: 'CV Review & Mock Interview Clinic',
      category: 'community',
      subtitle: 'Free peer & mentor resume critique session',
      defaultNote: 'Joining the next CV Review & Mock Interviews clinic',
    },
  },
  {
    id: 'meetup-bangalore',
    title: 'Professional Meetup Bangalore',
    category: 'Workshops & Meetups',
    subtitle: 'Offline evening mixer for founders, analysts & student builders',
    duration: '03:18',
    format: 'Offline Aftermovie',
    locationOrCohort: 'Bengaluru Chapter · Indiranagar / UB City',
    featuredSpan: 'wide',
    cover: {
      mesh: 'radial-gradient(ellipse 74% 70% at 22% 20%, rgba(124, 58, 237, 0.64), transparent 60%), radial-gradient(ellipse 70% 68% at 82% 25%, rgba(6, 182, 212, 0.56), transparent 60%), radial-gradient(ellipse 65% 65% at 50% 95%, rgba(245, 158, 11, 0.36), transparent 62%), linear-gradient(135deg, #0E0B20 0%, #0B1526 52%, #141016 100%)',
      accentHex: '#67E8F9',
      pattern: 'orbit',
      formatTag: '03:18 · MEETUP',
      episodeCode: 'BLR CH01',
    },
    highlightQuote:
      'No awkward name tags or stiff elevator pitches—just 60 builders sharing honest stories over coffee.',
    takeaways: [
      'Curated small-group conversation prompts that dissolve networking awkwardness',
      'Cross-industry bonds spanning SaaS, consulting, finance, and design',
      'Monthly offline chapters expanding across Delhi NCR, Bangalore & Mumbai',
    ],
    chapters: [
      { time: '00:00', label: 'Doors Open in Bengaluru' },
      { time: '01:12', label: 'Curated Builder Circles' },
      { time: '02:28', label: 'Lightning Intros & Reflections' },
    ],
    nextSessionTarget: {
      id: 'next-city-meetup',
      title: 'InteractUp City Chapter Meetup (Bangalore / Delhi / Mumbai)',
      category: 'community',
      subtitle: 'Offline builder & student wellness mixer',
      defaultNote: 'Inspired by Professional Meetup Bangalore — RSVP for next city meetup',
    },
  },
  {
    id: 'workshop-satya-mehta',
    title: 'StartUp to ScaleUp: Satya Mehta',
    category: 'Workshops & Meetups',
    subtitle: 'Zero-to-one execution, founder resilience & scaling playbook',
    duration: '49:35',
    format: 'Founder Workshop',
    locationOrCohort: 'InteractUp Startup Hub',
    featuredSpan: 'standard',
    cover: {
      mesh: 'radial-gradient(ellipse 72% 68% at 82% 22%, rgba(168, 85, 247, 0.58), transparent 60%), radial-gradient(ellipse 70% 68% at 18% 80%, rgba(245, 158, 11, 0.48), transparent 62%), linear-gradient(145deg, #140D22 0%, #191120 55%, #16100A 100%)',
      accentHex: '#FBBF24',
      pattern: 'rings',
      formatTag: '49:35 · WORKSHOP',
      episodeCode: 'FOUNDER',
    },
    highlightQuote:
      'Scaling breaks everything that worked at five people—your clarity of mission is what survives.',
    takeaways: [
      'Validating customer pain points before writing a single line of code',
      'Hiring early generalists who care deeply about user outcomes',
      'Live pitch critique of 3 student startups from the InteractUp Hub',
    ],
    chapters: [
      { time: '00:00', label: 'Zero-to-One Realities' },
      { time: '22:15', label: 'The ScaleUp Inflection Point' },
      { time: '38:45', label: 'Live Student Pitch Teardowns' },
    ],
    nextSessionTarget: {
      id: 'next-startup-scaleup',
      title: 'StartUp to ScaleUp Founder Hub',
      category: 'community',
      subtitle: 'Pitch critiques & founder workshops · 100% Free',
      defaultNote: 'Inspired by StartUp to ScaleUp: Satya Mehta workshop',
    },
  },
];
