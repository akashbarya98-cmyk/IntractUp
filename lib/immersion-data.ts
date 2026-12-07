export interface PedagogyStage {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverable: string;
  iqacAlignment: string;
}

export interface WorkshopArenaItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  description: string;
  outcomes: string[];
}

export interface CreditRuleItem {
  id: string;
  mode: 'earn' | 'deploy' | 'audit';
  label: string;
  points: string;
  description: string;
  behavioralSignal: string;
}

export type MindGameCategory =
  | 'All (10)'
  | 'Strategy & Logic'
  | 'Technical & Market'
  | 'Leadership & Ethics';

export interface StrategicMindGame {
  id: string;
  number: string;
  title: string;
  category: Exclude<MindGameCategory, 'All (10)'>;
  duration: string;
  summary: string;
  skillTested: string;
}

export type LandmarkCategory =
  | 'UNESCO Heritage'
  | 'Civic Monument'
  | 'Commercial Hub'
  | 'Intellectual Hub'
  | 'Cultural Bazaar'
  | 'Wellness & Reflection';

export type LandmarkMotif =
  | 'arch'
  | 'minaret'
  | 'dome'
  | 'lotus'
  | 'colonnade'
  | 'citadel';

export interface DelhiLandmark {
  id: string;
  name: string;
  zone: string;
  category: LandmarkCategory;
  motif: LandmarkMotif;
  gradient: string;
  lens: string;
  description: string;
  immersivePrompt: string;
}

export type ScheduleDayId = 'day-1' | 'day-2' | 'day-3' | 'days-3-7';

export interface ScheduleBlock {
  time: string;
  title: string;
  detail: string;
  tag: string;
}

export interface ScheduleDay {
  id: ScheduleDayId;
  label: string;
  subtitle: string;
  blocks: ScheduleBlock[];
}

export const RATE_PER_STUDENT_PER_DAY = 3000;

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export const EXECUTIVE_QUICK_SPECS = [
  { label: 'Duration', value: '2–7 Days Flexible' },
  { label: 'Cohort Size', value: '20+ Students' },
  { label: 'Location', value: 'New Delhi' },
  { label: 'Starting From', value: '₹3,000 / student / day' },
];

export const PEDAGOGY_STAGES: PedagogyStage[] = [
  {
    number: '01',
    title: 'Applied Simulation',
    subtitle: 'High-Pressure Real-World Execution',
    description:
      'Students step out of passive lecture halls into timed boardroom crises, live New Delhi field markets, and cross-functional team negotiations where every decision carries visible consequences.',
    deliverable: 'Live decision artifacts, field revenue sheets & pitch recordings',
    iqacAlignment: 'Experiential Learning & Outcome-Based Education (OBE)',
  },
  {
    number: '02',
    title: 'Facilitated Debrief',
    subtitle: 'Structured Reflection & Mental Models',
    description:
      'Immediately following each simulation, trained facilitators and industry mentors unpack decision trade-offs, communication friction, and strategic blind spots while emotional recall is sharpest.',
    deliverable: 'Structured cohort reflection matrices & mental-model takeaways',
    iqacAlignment: 'Critical Reflection & Metacognitive Skill Mapping',
  },
  {
    number: '03',
    title: '360° Observation',
    subtitle: 'Behavioral Telemetry & InteractUp Credits',
    description:
      'Facilitators, peer captains, and jury panelists track micro-behaviors across all 12 core competencies using the InteractUp Credits ledger—measuring initiative, collaboration, and ethical clarity.',
    deliverable: 'Individual competency rubric & team behavioral credit balance',
    iqacAlignment: 'Continuous Comprehensive Behavioral Assessment',
  },
  {
    number: '04',
    title: 'Faculty Insights',
    subtitle: 'Dean, IQAC & Placement Cell Dossier',
    description:
      'Partner institutions receive a clean post-immersion executive report documenting cohort participation, standout leadership talent, placement-readiness gaps, and verifiable student credentials.',
    deliverable: 'Institutional Executive Summary + NAAC/IQAC Documentation Pack',
    iqacAlignment: 'NAAC Criterion II & V Institutional Proof Pack',
  },
];

export const CORE_COMPETENCIES: string[] = [
  'Leadership',
  'Teamwork',
  'Critical Thinking',
  'Communication',
  'Creativity',
  'Adaptability',
  'Entrepreneurial Initiative',
  'Analytical Reasoning',
  'Digital Fluency',
  'Ethical Judgement',
  'Executive Stage Presence',
  'Crisis Management',
];

export const WORKSHOPS_AND_ARENAS: WorkshopArenaItem[] = [
  {
    id: 'personality-leadership',
    title: 'Personality & Leadership Workshops',
    category: 'Executive Grooming',
    duration: 'Half-Day Intensive',
    description:
      'Interactive masterclasses covering executive posture, persuasive vocal cadence, conflict mediation, and authentic campus-to-corporate transition skills.',
    outcomes: [
      'Body language & boardroom presence calibration',
      'Active listening & structured group discussion mastery',
      'Personal leadership positioning statement',
    ],
  },
  {
    id: 'admack',
    title: 'AdMack',
    category: 'Brand & Persuasion Lab',
    duration: '90-Min Creative Sprint',
    description:
      'Teams conceptualize, script, and perform a high-recall ad campaign for an unexpected everyday product under severe time and InteractUp Credit budget limits.',
    outcomes: [
      'Consumer psychology & sharp value-proposition hooks',
      'Rapid cross-role delegation under clock pressure',
      'Live jury Q&A defending positioning choices',
    ],
  },
  {
    id: 'business-pitch',
    title: 'Business Pitch',
    category: 'Venture & Strategy Room',
    duration: '2-Hour Shark-Style Panel',
    description:
      'Squads pitch financially grounded ventures or corporate turnaround models to seasoned founders, consultants, and finance mentors with live stress-test questioning.',
    outcomes: [
      'Unit economics, GTM clarity & competitive moat defense',
      'Answer-first executive deck storytelling',
      'Actionable investor-grade critique per squad',
    ],
  },
  {
    id: 'spotlight-arena',
    title: 'Spotlight Arena & Creative Showdown',
    category: 'Stage Command',
    duration: 'Evening Showcase',
    description:
      'An electrifying open-stage arena combining impromptu speeches, mock press hot seats, dramatic storytelling, and spontaneous creative battles.',
    outcomes: [
      'Dissolving stage hesitation in front of 100+ peers',
      'Spontaneous wit & emotional audience connection',
      'Top performers fast-tracked to Winners’ Arena',
    ],
  },
];

export const INTERACTUP_CREDIT_MECHANICS: CreditRuleItem[] = [
  {
    id: 'earn-initiative',
    mode: 'earn',
    label: 'Initiative & Problem-Solving Bounties',
    points: '+150 to +500 IU',
    description:
      'Squads earn InteractUp Credits for decisive leadership in mind games, verified field sales during the Delhi Market Challenge, and crisp debrief synthesis.',
    behavioralSignal: 'Tracks entrepreneurial drive & clarity under ambiguity',
  },
  {
    id: 'deploy-leverage',
    mode: 'deploy',
    label: 'Strategic Bidding & Mentor Lifelines',
    points: '-100 to -300 IU',
    description:
      'Teams allocate their fictional currency to bid for premium case briefs, unlock 5-minute corporate mentor consultations, or purchase raw prototyping clues.',
    behavioralSignal: 'Tracks capital allocation discipline & risk calibration',
  },
  {
    id: 'audit-ethics',
    mode: 'audit',
    label: 'Integrity Audits & Peer Endorsements',
    points: '±200 IU Multiplier',
    description:
      'Ethical shortcuts trigger immediate audit penalties, while verified peer-assist nominations award generosity multipliers—proving how teams behave when no one is watching.',
    behavioralSignal: 'Feeds directly into the 360° Faculty Insights Dossier',
  },
];

export const MIND_GAME_CATEGORIES: MindGameCategory[] = [
  'All (10)',
  'Strategy & Logic',
  'Technical & Market',
  'Leadership & Ethics',
];

export const STRATEGIC_MIND_GAMES: StrategicMindGame[] = [
  {
    id: 'sealed-brief',
    number: '01',
    title: 'The Sealed Brief',
    category: 'Strategy & Logic',
    duration: '45 mins',
    summary:
      'Squads open a wax-sealed corporate dilemma with contradictory memos and must isolate root causes before delivering a 3-minute executive verdict.',
    skillTested: 'Analytical Reasoning · Signal vs. Noise',
  },
  {
    id: 'blind-commander',
    number: '02',
    title: 'Blind Commander',
    category: 'Leadership & Ethics',
    duration: '35 mins',
    summary:
      'A leader positioned away from the floor must guide blindfolded teammates through a precision spatial objective using pure verbal instruction alone.',
    skillTested: 'Precision Communication · Trust',
  },
  {
    id: 'survival-simulation',
    number: '03',
    title: 'Survival Simulation',
    category: 'Strategy & Logic',
    duration: '40 mins',
    summary:
      'Under cascading resource scarcity, teams rank survival priorities individually and then forge group consensus against shifting environmental shocks.',
    skillTested: 'Consensus Building · Prioritization',
  },
  {
    id: 'build-under-pressure',
    number: '04',
    title: 'Build Under Pressure',
    category: 'Technical & Market',
    duration: '45 mins',
    summary:
      'Teams engineer a load-bearing structural prototype with scarce InteractUp Credit supplies while surprise specification changes arrive mid-build.',
    skillTested: 'Adaptability · Rapid Prototyping',
  },
  {
    id: 'great-negotiation',
    number: '05',
    title: 'The Great Negotiation',
    category: 'Strategy & Logic',
    duration: '50 mins',
    summary:
      'Multi-party supply-chain negotiation where teams hold asymmetric information and must strike win-win alliances without leaking reserve margins.',
    skillTested: 'Game Theory · Diplomatic Persuasion',
  },
  {
    id: 'final-code',
    number: '06',
    title: 'The Final Code',
    category: 'Technical & Market',
    duration: '45 mins',
    summary:
      'A high-velocity deductive puzzle combining financial ratios, cipher clues, and cross-team data trading to unlock the vault before the clock expires.',
    skillTested: 'Logical Deduction · Data Synthesis',
  },
  {
    id: 'market-pulse',
    number: '07',
    title: 'The Market Pulse',
    category: 'Technical & Market',
    duration: '55 mins',
    summary:
      'Live simulated capital & commodity trading floor where news flashes move prices every 4 minutes—testing composure, hedging, and team coordination.',
    skillTested: 'Market Intuition · Emotional Control',
  },
  {
    id: 'digital-tech-sprint',
    number: '08',
    title: 'Digital & Tech Sprint',
    category: 'Technical & Market',
    duration: '60 mins',
    summary:
      'Squads convert an abstract urban problem into a clickable no-code/AI workflow wireframe and defend feasibility in front of product leads.',
    skillTested: 'Digital Fluency · Product Architecture',
  },
  {
    id: 'crisis-room',
    number: '09',
    title: 'Crisis Room Simulation',
    category: 'Leadership & Ethics',
    duration: '50 mins',
    summary:
      'A sudden PR meltdown hits a flagship brand; squads face live hostile mock reporters, angry stakeholders, and a 15-minute press statement deadline.',
    skillTested: 'Crisis Management · Executive Poise',
  },
  {
    id: 'boardroom-ethics',
    number: '10',
    title: 'Boardroom Ethics Dilemma',
    category: 'Leadership & Ethics',
    duration: '45 mins',
    summary:
      'Faced with a profitable shortcut versus long-term stakeholder safety, executive boards debate and publicly vote on their governance stance.',
    skillTested: 'Ethical Judgement · Moral Courage',
  },
];

export const DELHI_LANDMARKS: DelhiLandmark[] = [
  {
    id: 'india-gate',
    name: 'India Gate',
    zone: 'Kartavya Path · Central Delhi',
    category: 'Civic Monument',
    motif: 'arch',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(245, 158, 11, 0.34), transparent 62%), linear-gradient(135deg, #161224 0%, #1C1610 100%)',
    lens: 'Civic Leadership & Heritage Walk',
    description:
      'Iconic national memorial anchoring our evening civic reflection walk along Lutyens’ New Delhi ceremonial boulevard.',
    immersivePrompt: 'Evening circle on public service & generational responsibility',
  },
  {
    id: 'qutub-minar',
    name: 'Qutub Minar',
    zone: 'Mehrauli · South Delhi',
    category: 'UNESCO Heritage',
    motif: 'minaret',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(217, 119, 6, 0.38), transparent 62%), linear-gradient(135deg, #1E1310 0%, #14111E 100%)',
    lens: 'Architectural Longevity & Craft',
    description:
      'UNESCO World Heritage sandstone minaret complex illustrating centuries of engineering endurance and Indo-Islamic design mastery.',
    immersivePrompt: 'Visual storytelling challenge on building institutions that last',
  },
  {
    id: 'humayuns-tomb',
    name: "Humayun's Tomb",
    zone: 'Nizamuddin East',
    category: 'UNESCO Heritage',
    motif: 'dome',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(225, 29, 72, 0.3), transparent 62%), radial-gradient(ellipse 60% 60% at 15% 85%, rgba(245, 158, 11, 0.25), transparent 60%), linear-gradient(135deg, #1B1016 0%, #151220 100%)',
    lens: 'Symmetry & Design Systems',
    description:
      'Mughal garden-tomb masterpiece showcasing geometric proportion, charbagh landscape planning, and serene heritage conservation.',
    immersivePrompt: 'Design-thinking sketch & group photography critique',
  },
  {
    id: 'lotus-temple',
    name: 'Lotus Temple',
    zone: 'Kalkaji · South Delhi',
    category: 'Wellness & Reflection',
    motif: 'lotus',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(56, 189, 248, 0.32), transparent 62%), linear-gradient(135deg, #0D1624 0%, #151326 100%)',
    lens: 'Mindfulness & Inclusive Silence',
    description:
      'Globally celebrated Baháʼí House of Worship renowned for its 27 marble petals and peaceful interfaith quietude.',
    immersivePrompt: 'Guided silence & Mind Nutrients decompression pause',
  },
  {
    id: 'red-fort',
    name: 'Red Fort',
    zone: 'Old Delhi · Chandni Chowk',
    category: 'UNESCO Heritage',
    motif: 'citadel',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(234, 88, 12, 0.36), transparent 62%), linear-gradient(135deg, #1F1110 0%, #15101D 100%)',
    lens: 'Governance History & Commerce',
    description:
      'Historic seat of imperial power and modern Independence Day addresses, connecting historical governance to India’s vibrant trading heart.',
    immersivePrompt: 'Leadership briefing on institutional resilience across eras',
  },
  {
    id: 'connaught-place',
    name: 'Connaught Place',
    zone: 'Central Business District',
    category: 'Commercial Hub',
    motif: 'colonnade',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(99, 102, 241, 0.36), transparent 62%), radial-gradient(ellipse 60% 60% at 15% 85%, rgba(245, 158, 11, 0.25), transparent 60%), linear-gradient(135deg, #101228 0%, #17141A 100%)',
    lens: 'Flagship Delhi Market Challenge Zone',
    description:
      'New Delhi’s iconic Georgian-colonnaded commercial hub where student squads observe retail pricing, consumer psychology, and street-level persuasion.',
    immersivePrompt: 'Live customer-discovery & negotiation field assignment',
  },
  {
    id: 'janpath-market',
    name: 'Janpath Market',
    zone: 'Central Delhi',
    category: 'Commercial Hub',
    motif: 'colonnade',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(251, 191, 36, 0.34), transparent 62%), linear-gradient(135deg, #191410 0%, #141226 100%)',
    lens: 'Micro-Economics & Bargaining Lab',
    description:
      'Bustling artisan and fashion marketplace serving as an authentic arena for real-world negotiation, inventory sourcing, and buyer empathy.',
    immersivePrompt: 'Seed-capital conversion sprint in teams of four',
  },
  {
    id: 'pm-sangrahalaya',
    name: 'Pradhanmantri Sangrahalaya',
    zone: 'Teen Murti Bhavan',
    category: 'Intellectual Hub',
    motif: 'arch',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(79, 70, 229, 0.4), transparent 62%), linear-gradient(135deg, #0E1128 0%, #131624 100%)',
    lens: 'National Policy & Decision Making',
    description:
      'Interactive modern museum chronicling every Prime Minister’s policy decisions, economic inflection points, and nation-building challenges.',
    immersivePrompt: 'Policy case synthesis debrief back at Leadership Hall',
  },
  {
    id: 'national-museum',
    name: 'National Museum',
    zone: 'Janpath · Lutyens’ Delhi',
    category: 'Intellectual Hub',
    motif: 'dome',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(129, 140, 248, 0.34), transparent 62%), linear-gradient(135deg, #11132A 0%, #191512 100%)',
    lens: 'Civilizational Context & Curation',
    description:
      'Five millennia of Indian art, trade artifacts, and manuscripts giving students deep cultural fluency beyond textbook history.',
    immersivePrompt: 'Curator’s perspective: communicating complex narratives simply',
  },
  {
    id: 'dilli-haat',
    name: 'Dilli Haat',
    zone: 'INA · South Delhi',
    category: 'Cultural Bazaar',
    motif: 'citadel',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(249, 115, 22, 0.34), transparent 62%), linear-gradient(135deg, #1D1210 0%, #141222 100%)',
    lens: 'Regional Crafts & Culinary Bonds',
    description:
      'Open-air pan-Indian craft bazaar and regional food plaza where cohorts interview rural artisans and share multi-state cuisine together.',
    immersivePrompt: 'Artisan business-model interview & cohort dinner mixer',
  },
  {
    id: 'lodhi-garden',
    name: 'Lodhi Garden',
    zone: 'Lodhi Road · Central Delhi',
    category: 'Wellness & Reflection',
    motif: 'dome',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(16, 185, 129, 0.32), transparent 62%), linear-gradient(135deg, #0C1A16 0%, #131522 100%)',
    lens: 'Morning Wellness & Peer Circles',
    description:
      'Lush 90-acre heritage park dotted with 15th-century tombs, ideal for sunrise Connect Circle dialogues and mindful walking debriefs.',
    immersivePrompt: 'Sunrise peer check-in & impromptu outdoor debate circle',
  },
  {
    id: 'purana-qila-rajghat',
    name: 'Purana Qila & Rajghat',
    zone: 'Yamuna Bank · Central Delhi',
    category: 'Civic Monument',
    motif: 'citadel',
    gradient:
      'radial-gradient(ellipse 80% 75% at 85% 20%, rgba(245, 158, 11, 0.3), transparent 62%), radial-gradient(ellipse 60% 60% at 15% 85%, rgba(16, 185, 129, 0.22), transparent 60%), linear-gradient(135deg, #141614 0%, #171322 100%)',
    lens: 'Ethical Leadership & Reflection',
    description:
      'Pairing Delhi’s ancient Indraprastha citadel with Mahatma Gandhi’s serene memorial at Rajghat to anchor conversations on ethical leadership.',
    immersivePrompt: 'Closing reflection on values-driven career ambition',
  },
];

export const MODULAR_SCHEDULE_DAYS: ScheduleDay[] = [
  {
    id: 'day-1',
    label: 'Day 1',
    subtitle: 'Induction, Competency Baseline & Arena Launch',
    blocks: [
      {
        time: '09:00 – 10:30',
        title: 'Cohort Check-In, Welcome Kits & Squad Formation',
        detail:
          'Cross-functional squad allocation, InteractUp Credits wallet initialization, and executive orientation with faculty coordinators.',
        tag: 'Onboarding',
      },
      {
        time: '11:00 – 13:00',
        title: 'Personality & Leadership Workshop + Blind Commander',
        detail:
          'Baseline executive stage diagnostic followed by high-energy verbal precision simulation and facilitated debrief.',
        tag: 'Workshop & Game',
      },
      {
        time: '14:30 – 17:00',
        title: 'Strategic Mind Games Block (The Sealed Brief & Crisis Room)',
        detail:
          'Timed boardroom diagnostics and live mock-press crisis rebuttal rounds scored on the 360° observation ledger.',
        tag: 'Simulation',
      },
      {
        time: '18:00 – 20:30',
        title: 'India Gate Twilight Heritage Walk & Connect Circle Mixer',
        detail:
          'Guided Kartavya Path civic reflection walk followed by curated peer bonding dinner.',
        tag: 'Cultural Exposure',
      },
    ],
  },
  {
    id: 'day-2',
    label: 'Day 2',
    subtitle: 'Flagship Delhi Market Challenge, Pitching & Grand Finale',
    blocks: [
      {
        time: '09:00 – 12:30',
        title: 'Flagship Field Simulation: The Real Delhi Market Challenge',
        detail:
          'Supervised live field execution across Connaught Place & Janpath Market—customer discovery, ethical negotiation, and value creation.',
        tag: 'Field Challenge',
      },
      {
        time: '14:00 – 16:00',
        title: 'AdMack Sprint & Business Pitch Jury Panels',
        detail:
          'Squads translate field insights into persuasive ad campaigns and financially grounded pitches evaluated by industry mentors.',
        tag: 'Performance Arena',
      },
      {
        time: '16:30 – 18:30',
        title: 'Pradhanmantri Sangrahalaya / Cultural Heritage Circuit',
        detail:
          'Curated institutional visit paired with facilitated debrief connecting policy choices to modern leadership.',
        tag: 'Sightseeing',
      },
      {
        time: '19:30 – 22:00',
        title: 'Spotlight Arena, Live Singer, Jamming & Grand Awards Night',
        detail:
          'Creative showdown, live acoustic music evening, InteractUp Credits finale standings, and verifiable certificate ceremony.',
        tag: 'Grand Finale',
      },
    ],
  },
  {
    id: 'day-3',
    label: 'Day 3 Check-Out',
    subtitle: 'Sunrise Reflection, Faculty Debrief & Pathways',
    blocks: [
      {
        time: '07:30 – 09:00',
        title: 'Lodhi Garden / Rajghat Sunrise Leadership Reflection',
        detail:
          'Calm Mind Nutrients decompression session and personal 90-day post-immersion action commitment.',
        tag: 'Wellness & Ethics',
      },
      {
        time: '09:30 – 11:00',
        title: '360° Cohort Synthesis & Faculty Insights Handover',
        detail:
          'Executive debrief with accompanying professors, top-performer nominations for Winners’ Arena, and photo archive release.',
        tag: 'IQAC Handover',
      },
      {
        time: '11:30 – 12:30',
        title: 'Formal Check-Out & Airport / Station Transfers',
        detail:
          'Assisted departure logistics with ongoing access to InteractUp’s pan-India digital Skill Studio and December Youth Summit invite.',
        tag: 'Departure',
      },
    ],
  },
  {
    id: 'days-3-7',
    label: 'Extendable Days 3–7+',
    subtitle: 'Deep Industry Visits, Corporate Casing & Full Delhi Circuit',
    blocks: [
      {
        time: 'Day 3–4 Module',
        title: 'Corporate HQ / Startup Hub Immersion & Digital Tech Sprint',
        detail:
          'On-site visits to Delhi NCR tech companies, startup incubators, and live product architecture sprints with practicing VPs.',
        tag: 'Industry Immersion',
      },
      {
        time: 'Day 5 Module',
        title: 'The Market Pulse Trading Floor & Boardroom Ethics Conclave',
        detail:
          'Full-day advanced simulation block covering live trading dynamics, M&A negotiation, and C-suite governance dilemmas.',
        tag: 'Advanced Games',
      },
      {
        time: 'Day 6–7 Module',
        title: 'Extended Heritage Circuit (Qutub Minar, Red Fort, Dilli Haat)',
        detail:
          'Deep cultural exploration across all 12 New Delhi landmarks culminating in an inter-squad Capstone Consulting Defence.',
        tag: 'Capstone & Culture',
      },
    ],
  },
];

export const ALL_INCLUSIVE_COVERAGE: string[] = [
  'Curated twin/triple executive hotel accommodation in New Delhi',
  'All academic workshops, simulation kits & InteractUp Credits ledger',
  'Supervised AC coach transfers for field challenges & sightseeing circuit',
  'Nutritious breakfast, working lunches & Grand Finale gala dinner',
  'Industry mentor jury panels, facilitators & 24×7 student safety leads',
  'Verifiable individual certificates (LinkedIn ID) & awards trophies',
  'Post-immersion Dean / IQAC Faculty Insights & Behavioral Dossier',
];

export const INSTITUTIONAL_LEARNING_OUTCOMES: string[] = [
  'Measurable jump in impromptu speaking poise and interview articulation',
  'Applied understanding of market economics, pricing, and live negotiation',
  'Cross-functional teamwork under tight deadlines and shifting briefs',
  'Structured critical thinking and answer-first executive presentation skills',
  'Authentic crisis management and composure under public scrutiny',
  'Elevated ethical judgement and accountability in competitive scenarios',
  'Exposure to New Delhi’s civic, policy, heritage, and startup ecosystems',
  'Verifiable co-curricular credentials aligned with NAAC / IQAC outcomes',
];

export function formatInstitutionalProposalWhatsApp(params: {
  universityName: string;
  facultyCoordinator: string;
  officialEmail: string;
  whatsappNumber: string;
  cohortSize: number;
  durationDays: number;
  preferredMonth: string;
}): string {
  const perStudent = params.durationDays * RATE_PER_STUDENT_PER_DAY;
  const totalBudget = perStudent * params.cohortSize;

  return [
    `Hello InteractUp Institutional Partnerships Team,`,
    ``,
    `*University Immersion Proposal Request (New Delhi Edition)*`,
    `*University / Institution:* ${params.universityName.trim()}`,
    `*Faculty Coordinator / Dean:* ${params.facultyCoordinator.trim()}`,
    `*Official Email:* ${params.officialEmail.trim()}`,
    `*WhatsApp Contact:* ${params.whatsappNumber.trim()}`,
    `*Estimated Cohort Size:* ${params.cohortSize} Students`,
    `*Preferred Duration:* ${params.durationDays} Days`,
    `*Preferred Month:* ${params.preferredMonth.trim()}`,
    `*Indicative Estimate:* ${formatINR(totalBudget)} (${formatINR(perStudent)} / student)`,
    ``,
    `Please share a tailored curriculum dossier, IQAC alignment pack, and available New Delhi dates.`,
  ].join('\n');
}
