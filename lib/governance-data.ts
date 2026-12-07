import { RegistrationTarget } from '@/lib/interactup-data';

export interface MindNutrientItem {
  id: string;
  title: string;
  duration: string;
  cue: string;
  practice: string;
}

export interface CoreCommitteeMember {
  id: string;
  name: string;
  initials: string;
  role: 'President' | 'Core Member';
  tagline: string;
  traits: string[];
  pillar: string;
  bio: string;
  accent: 'violet' | 'cyan' | 'indigo' | 'amber';
}

export interface CharterBenefit {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  credentialTag: string;
}

export const STARTUP_LAUNCHPAD_PILLARS = [
  {
    title: 'MVP Testing Rooms',
    detail: 'Put raw prototypes in front of 40+ brutally honest student early adopters.',
  },
  {
    title: 'CA · MBA · Tech Matchmaking',
    detail: 'Pair builders with finance, product, and engineering co-founders across campuses.',
  },
  {
    title: 'Weekend Venture Pitching',
    detail: 'Live 3-minute deck critiques with angel operators and active founders.',
  },
];

export const MIND_NUTRIENTS: MindNutrientItem[] = [
  {
    id: 'box-reset',
    title: '60s Pre-Stage Breath Reset',
    duration: '1 min',
    cue: 'Before unmuting or walking up to the mic',
    practice:
      'Inhale 4s · Hold 4s · Exhale 6s for four cycles. Extending the exhale signals your nervous system to drop heart rate instantly.',
  },
  {
    id: 'reframe-nerves',
    title: 'Excitement Reframe Cue',
    duration: '30 sec',
    cue: 'When palms sweat before a debate or interview',
    practice:
      'Swap "I am nervous" for "My energy is priming me to care." Both share the exact same physiological arousal—language directs it.',
  },
  {
    id: 'sunday-checkin',
    title: 'Sunday Burnout Decompression',
    duration: '5 min',
    cue: 'End-of-week clarity ritual',
    practice:
      'Write down 1 honest win, 1 thing you are releasing from this week, and 1 peer you want to check in on tomorrow.',
  },
];

export const CORE_COMMITTEE_MEMBERS: CoreCommitteeMember[] = [
  {
    id: 'megha',
    name: 'Megha',
    initials: 'MG',
    role: 'President',
    tagline: 'Energetic | People-oriented | Cultivated mind',
    traits: ['Energetic', 'People-oriented', 'Cultivated mind'],
    pillar: 'National Strategy & Culture',
    bio: 'Leads national chapter alignment, mentor partnerships, and InteractUp’s zero-ego student leadership ethos across 45+ Indian institutions.',
    accent: 'amber',
  },
  {
    id: 'farahan',
    name: 'Farahan',
    initials: 'FR',
    role: 'Core Member',
    tagline: 'Curious Initiator | Vocal Visionary',
    traits: ['Curious Initiator', 'Vocal Visionary'],
    pillar: 'Debate & Speaking Initiatives',
    bio: 'Spearheads high-energy impromptu formats and turns bold student ideas into weekly live speaking arenas.',
    accent: 'violet',
  },
  {
    id: 'nishita',
    name: 'Nishita',
    initials: 'NS',
    role: 'Core Member',
    tagline: 'Driven Dreamer | Articulate Organizer',
    traits: ['Driven Dreamer', 'Articulate Organizer'],
    pillar: 'Program Architecture & Showcases',
    bio: 'Designs seamless cohort calendars, tournament operations, and structured learning journeys for new speakers.',
    accent: 'cyan',
  },
  {
    id: 'indhuja',
    name: 'Indhuja',
    initials: 'IN',
    role: 'Core Member',
    tagline: 'Dynamic Explorer | Tech Catalyst',
    traits: ['Dynamic Explorer', 'Tech Catalyst'],
    pillar: 'Digital Experience & Innovation',
    bio: 'Drives InteractUp’s digital skill tools, builder hackathons, and technical community experiments.',
    accent: 'cyan',
  },
  {
    id: 'deven',
    name: 'Deven',
    initials: 'DV',
    role: 'Core Member',
    tagline: 'Resourceful Strategist | Inspiring Collaborator',
    traits: ['Resourceful Strategist', 'Inspiring Collaborator'],
    pillar: 'Corporate Casing & Partnerships',
    bio: 'Curates real-world business casing challenges and bridges student squads with industry mentors.',
    accent: 'indigo',
  },
  {
    id: 'sai',
    name: 'Sai',
    initials: 'SA',
    role: 'Core Member',
    tagline: 'Meticulous Planner | Operational Anchor',
    traits: ['Meticulous Planner', 'Operational Anchor'],
    pillar: 'Operations & Credential Registry',
    bio: 'Oversees cohort logistics, verifiable certificate ID issuance, and execution reliability across national chapters.',
    accent: 'violet',
  },
  {
    id: 'ananya',
    name: 'Ananya',
    initials: 'AN',
    role: 'Core Member',
    tagline: 'Eloquent Communicator | Community Builder',
    traits: ['Eloquent Communicator', 'Community Builder'],
    pillar: 'Fluency Chapters & Campus Voice',
    bio: 'Champions welcoming onboarding experiences and hosts weekly public speaking rooms where first-timers find their voice.',
    accent: 'cyan',
  },
  {
    id: 'somyaditya',
    name: 'Somyaditya',
    initials: 'SM',
    role: 'Core Member',
    tagline: 'Proactive Networker | Growth Catalyst',
    traits: ['Proactive Networker', 'Growth Catalyst'],
    pillar: 'Pan-India Expansion & City Chapters',
    bio: 'Expands InteractUp’s campus footprint and orchestrates cross-city builder meetups in Delhi, Bangalore, and Mumbai.',
    accent: 'indigo',
  },
  {
    id: 'vedika',
    name: 'Vedika',
    initials: 'VD',
    role: 'Core Member',
    tagline: 'Empathetic Mentor | Creative Thinker',
    traits: ['Empathetic Mentor', 'Creative Thinker'],
    pillar: 'Connect Circle & Mental Wellness',
    bio: 'Stewards InteractUp’s safe wellness circles, creative storytelling mixers, and peer emotional support frameworks.',
    accent: 'violet',
  },
  {
    id: 'ankur',
    name: 'Ankur',
    initials: 'AK',
    role: 'Core Member',
    tagline: 'Dedicated Student Leader | Empowering Peers',
    traits: ['Dedicated Student Leader', 'Empowering Peers'],
    pillar: 'Student Leadership & Peer Mentorship',
    bio: 'Mentors rising campus leads and ensures every shy freshman receives personal guidance from day one.',
    accent: 'cyan',
  },
];

export const EXECUTIVE_CHARTER_BENEFITS: CharterBenefit[] = [
  {
    number: '01',
    title: 'Official Executive Offer Letter',
    subtitle: 'Formal National Induction Mandate',
    description:
      'Every inducted National Core Committee executive receives a countersigned appointment letter detailing their national mandate, chapter authority, and 2026–2027 governance tenure.',
    credentialTag: 'Issued on Induction',
  },
  {
    number: '02',
    title: 'Certificate of Tenure Completion (Verifiable Code)',
    subtitle: 'Indexed Credential · LinkedIn Registry',
    description:
      'Upon completing tenure milestones, executives receive a permanently verifiable certificate carrying a unique database ID (e.g. IU-2026-NCC-010) verifiable by recruiters and admissions committees.',
    credentialTag: 'Verifiable Database ID',
  },
  {
    number: '03',
    title: "Founder's Office Letter of Recommendation (LOR)",
    subtitle: 'Personalized Academic & Career Endorsement',
    description:
      'Direct, outcome-backed recommendation letters authored with the Founder’s Office highlighting concrete events scaled, teams led, and measurable student impact for MBA, MS, and flagship roles.',
    credentialTag: 'MBA / Global Admissions Ready',
  },
  {
    number: '04',
    title: 'Lifetime InteractUp Executive Alum Guild Access',
    subtitle: 'Permanent High-Trust Builder Network',
    description:
      'Lifelong entry into closed-door executive alumni dinners, investor introductions, co-founder circles, and priority speaking invitations across every future InteractUp city chapter.',
    credentialTag: 'Lifetime Membership',
  },
  {
    number: '05',
    title: '20-Year Sovereign Board Fund Endowment',
    subtitle: 'Long-Horizon Alumni Stewardship & Grants',
    description:
      'Participation in InteractUp’s 20-year governance vision—establishing an enduring alumni board endowment designed to back future student fellowships, grassroots campus chapters, and founder micro-grants.',
    credentialTag: '20-Year Governance Mandate',
  },
];

export const HUB_REGISTRATION_TARGETS: Record<string, RegistrationTarget> = {
  shuklaSlots: {
    id: 'hub-shukla-mon-wed',
    title: "Mrs. Shukla's Fluency Chapters (Mon/Wed 4-Person Room)",
    category: 'fluency',
    subtitle: 'Ultra-small 4-person slot allocation · Monday & Wednesday',
    defaultNote:
      'Requesting Mon/Wed Slot Allocation for Mrs. Shukla Fluency Chapter (4-person cap)',
  },
  bangaloreMeetup: {
    id: 'hub-bangalore-meetup',
    title: 'Connect Circle Bangalore Meetup (City Chapter)',
    category: 'community',
    subtitle: 'Curated offline mixer for CA, MBA & tech builders in Bengaluru',
    defaultNote:
      'Requesting Invite to Connect Circle Bangalore Meetup (CA / MBA / Tech Builders)',
  },
  startupLaunchpad: {
    id: 'hub-startup-launchpad',
    title: 'InteractUp Startup Launchpad',
    category: 'community',
    subtitle: 'MVP testing, CA/MBA/Tech co-founder matchmaking & weekend pitching',
    defaultNote:
      'Applying to Startup Launchpad (MVP Testing / Co-Founder Matchmaking / Weekend Pitch)',
  },
  charterInquiry: {
    id: 'ncc-tenure-inquiry',
    title: 'National Core Committee Leadership Inquiry',
    category: 'community',
    subtitle: 'Governance fellowships & upcoming chapter leadership nominations',
    defaultNote:
      'Interested in learning more about National Core Committee nominations & chapter leadership',
  },
};
