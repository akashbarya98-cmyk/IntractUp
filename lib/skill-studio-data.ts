export interface ImpromptuTopic {
  id: string;
  category: string;
  prompt: string;
  keywords: string[];
  demoTranscript: string;
}

export interface SpeechDiagnosticReport {
  fluencyScore: number;
  topicRelevance: number;
  wpm: number;
  paceLabel: string;
  fillerCount: number;
  fillerBreakdown: { word: string; count: number }[];
  wordCount: number;
  durationSeconds: number;
  transcript: string;
  summaryTip: string;
}

export interface RankTier {
  level: number;
  name: string;
  shortLabel: string;
  code: string;
  title: string;
  accentHex: string;
  badgeStyle: string;
  isMax?: boolean;
}

export interface LinkedInAccomplishment {
  id: string;
  label: string;
  shortHook: string;
  defaultWin: string;
  hashtags: string[];
}

export type PostTone = 'Inspiring' | 'Analytical' | 'Storytelling';

export const FILLER_WORDS = [
  'um',
  'uh',
  'like',
  'actually',
  'basically',
  'literally',
  'you know',
];

export const IMPROMPTU_TOPICS: ImpromptuTopic[] = [
  {
    id: 'ai-originality',
    category: 'Tech & Creativity',
    prompt: 'Is AI killing originality or unlocking it?',
    keywords: [
      'ai',
      'originality',
      'creative',
      'creativity',
      'tool',
      'human',
      'ideas',
      'taste',
      'thinking',
      'unlock',
      'voice',
    ],
    demoTranscript:
      'Honestly, AI is not killing originality, it is raising the floor and testing our taste. When anyone can generate an average draft in seconds, true originality comes from lived experience, sharp questions, and the courage to take a real point of view. Like any powerful creative tool, AI unlocks bold ideas when humans stay in the driver seat and bring authentic emotion to the final voice.',
  },
  {
    id: 'grades-leadership',
    category: 'Campus & Career',
    prompt: "Why college grades don't measure leadership",
    keywords: [
      'college',
      'grades',
      'leadership',
      'exams',
      'team',
      'communication',
      'empathy',
      'action',
      'real',
      'people',
      'ownership',
    ],
    demoTranscript:
      'College grades measure how well you remember yesterday’s syllabus under quiet exam conditions, not how you rally a team when plans fall apart. Real leadership shows up in empathy, clear communication, and taking ownership when nobody is handing out extra marks. Some of the strongest student builders I have met never topped a mark sheet, yet they move rooms because people trust their action.',
  },
  {
    id: 'hustle-culture',
    category: 'Gen-Z & Wellness',
    prompt: 'Unpopular opinion about hustle culture',
    keywords: [
      'hustle',
      'culture',
      'burnout',
      'rest',
      'focus',
      'sleep',
      'sustainable',
      'ambition',
      'health',
      'energy',
      'pace',
    ],
    demoTranscript:
      'My unpopular opinion about hustle culture is that exhaustion is not proof of ambition. Glorifying sleepless nights often hides poor focus and leads straight to burnout before graduation. Sustainable ambition respects rest, protects mental health, and treats energy as an asset so you can actually show up sharp when the biggest opportunities arrive.',
  },
  {
    id: 'stage-fear',
    category: 'Public Speaking',
    prompt: 'Why the most nervous person in the room often becomes the best speaker',
    keywords: [
      'nervous',
      'speaker',
      'stage',
      'fear',
      'care',
      'audience',
      'authentic',
      'practice',
      'confidence',
      'honest',
    ],
    demoTranscript:
      'Nervousness on stage is usually just proof that you genuinely care about the audience in front of you. Once you stop trying to sound robotic and start speaking honestly, that nervous energy transforms into authentic presence. With steady practice, the speaker who once feared the microphone often connects deeper than anyone else in the room.',
  },
  {
    id: 'remote-vs-campus',
    category: 'Future of Work',
    prompt: 'Should your first job out of college be remote or in-office?',
    keywords: [
      'remote',
      'office',
      'job',
      'mentorship',
      'learning',
      'culture',
      'network',
      'hybrid',
      'career',
      'growth',
    ],
    demoTranscript:
      'For a first job right out of college, being in-office or hybrid gives you accidental mentorship that Zoom calls rarely replicate. Overhearing how senior teammates solve problems and grabbing coffee after a tough pitch accelerates early career learning. Remote flexibility is amazing later, yet early proximity builds relationships and confidence fast.',
  },
  {
    id: 'social-media-comparison',
    category: 'Mental Clarity',
    prompt: 'How LinkedIn and Instagram quietly distort student self-worth',
    keywords: [
      'linkedin',
      'instagram',
      'comparison',
      'worth',
      'students',
      'highlight',
      'journey',
      'real',
      'pressure',
      'growth',
    ],
    demoTranscript:
      'Scrolling through internships on LinkedIn and highlight reels on Instagram makes every student feel behind schedule by age twenty. We compare our messy rough drafts against everyone else’s edited announcements. Protecting your self-worth means zooming back into your own weekly growth and surrounding yourself with real peers who talk honestly about failures too.',
  },
  {
    id: 'startup-vs-corporate',
    category: 'Entrepreneurship',
    prompt: 'Joining a 10-person startup vs. a Fortune 500 at age 21',
    keywords: [
      'startup',
      'corporate',
      'learning',
      'ownership',
      'risk',
      'brand',
      'skills',
      'builder',
      'growth',
      'career',
    ],
    demoTranscript:
      'At twenty-one, your biggest advantage is how fast you can absorb high-ownership problems. A ten-person startup throws you into product, users, and sales within week one, whereas a large corporate teaches structured scale and process. If you crave steep builder skills early, taking the startup leap teaches you more in twelve months than most classrooms ever could.',
  },
  {
    id: 'listening-superpower',
    category: 'Soft Skills',
    prompt: 'Why active listening beats having the loudest voice in a group discussion',
    keywords: [
      'listening',
      'voice',
      'group',
      'discussion',
      'respect',
      'clarity',
      'question',
      'lead',
      'synthesis',
      'team',
    ],
    demoTranscript:
      'In most college group discussions, people confuse volume with influence. Yet the person who listens actively, remembers what two teammates just said, and synthesizes the room with one clear question instantly earns leadership respect. Listening is not passive—it is the sharpest communication superpower in any crowded debate.',
  },
  {
    id: 'failure-resume',
    category: 'Personal Growth',
    prompt: 'Every student should maintain a Failure Resume alongside their CV',
    keywords: [
      'failure',
      'resume',
      'cv',
      'rejection',
      'resilience',
      'learn',
      'experiment',
      'courage',
      'growth',
      'attempts',
    ],
    demoTranscript:
      'A standard resume only shows the doors that opened, hiding the twenty rejections that built your resilience. Keeping a personal failure resume reminds you that every awkward pitch, lost debate, or declined application was actually evidence of courage. When you track your attempts honestly, rejection loses its sting and becomes fuel for your next experiment.',
  },
  {
    id: 'attention-span',
    category: 'Digital Culture',
    prompt: 'Are 30-second Reels ruining our ability to hold deep conversations?',
    keywords: [
      'reels',
      'attention',
      'deep',
      'conversations',
      'focus',
      'scroll',
      'presence',
      'listening',
      'patience',
      'friends',
    ],
    demoTranscript:
      'Thirty-second Reels train our brains to swipe away the moment anything feels slow or nuanced. That habit quietly leaks into real friendships when we reach for our phones mid-sentence instead of staying present. Reclaiming deep conversation starts with deliberate patience—putting the screen face down and giving another human your undivided attention.',
  },
  {
    id: 'networking-authenticity',
    category: 'Community',
    prompt: 'Stop "networking"—start building genuine friendships instead',
    keywords: [
      'networking',
      'friendships',
      'genuine',
      'curiosity',
      'transactional',
      'community',
      'help',
      'trust',
      'people',
      'real',
    ],
    demoTranscript:
      'Traditional networking feels transactional because both people are silently asking what they can extract. Genuine friendships flip that script by leading with curiosity, shared struggles, and offering help with zero strings attached. Inside real student communities, trust compounds naturally and opens doors that cold transactional messages never reach.',
  },
  {
    id: 'curiosity-over-credentials',
    category: 'Future Skills',
    prompt: 'In 2026, curiosity compounds faster than any college degree',
    keywords: [
      'curiosity',
      'degree',
      'skills',
      'learn',
      'adapt',
      'change',
      'questions',
      'build',
      'future',
      'self',
    ],
    demoTranscript:
      'A college degree gives you a solid starting map, yet industries shift faster than any university curriculum can update. Curiosity is what pushes you to ask sharp questions, pick up new tools over a weekend, and adapt without waiting for permission. In 2026, the students who stay relentlessly curious compound their skills far beyond any static syllabus.',
  },
  {
    id: 'perfect-moment-myth',
    category: 'Action & Mindset',
    prompt: 'Why waiting to feel "ready" is the most expensive procrastination trap',
    keywords: [
      'ready',
      'start',
      'procrastination',
      'action',
      'confidence',
      'momentum',
      'fear',
      'imperfect',
      'begin',
      'learn',
    ],
    demoTranscript:
      'Most of us wait for confidence to magically appear before we raise our hand, apply for a competition, or launch an idea. In reality, confidence is the reward you earn after taking imperfect action, not the prerequisite before you begin. Starting before you feel ready breaks procrastination and lets momentum teach you the rest.',
  },
  {
    id: 'empathy-in-tech',
    category: 'Leadership',
    prompt: 'The rarest skill in an AI-driven world is human empathy',
    keywords: [
      'empathy',
      'human',
      'ai',
      'trust',
      'understand',
      'people',
      'teams',
      'emotion',
      'leadership',
      'connection',
    ],
    demoTranscript:
      'As algorithms automate code, slides, and spreadsheets, the rarest edge left on the table is genuine human empathy. Understanding unspoken hesitation in a teammate, reading a room during a tough pitch, and building real trust cannot be outsourced to a prompt. Empathy is no longer a soft extra—it is the core foundation of modern leadership.',
  },
];

export function analyzeTranscript(
  rawTranscript: string,
  topic: ImpromptuTopic,
  durationSeconds: number
): SpeechDiagnosticReport {
  const cleaned = rawTranscript.trim();
  const safeDuration = Math.max(durationSeconds, 1);

  if (!cleaned) {
    return {
      fluencyScore: 0,
      topicRelevance: 0,
      wpm: 0,
      paceLabel: 'No Speech Captured',
      fillerCount: 0,
      fillerBreakdown: [],
      wordCount: 0,
      durationSeconds: safeDuration,
      transcript: '',
      summaryTip:
        'Try speaking aloud clearly or launch Demo Simulation Mode to inspect a complete live speech analysis.',
    };
  }

  const words = cleaned
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const wordCount = words.length;
  const wpm = Math.round((wordCount / safeDuration) * 60);

  // Detect filler words (single & multi-word)
  const lowerNormalized = ` ${cleaned
    .toLowerCase()
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')} `;

  const fillerBreakdown: { word: string; count: number }[] = [];
  let fillerCount = 0;

  for (const filler of FILLER_WORDS) {
    const regex = new RegExp(`\\b${filler.replace(/\s+/g, '\\s+')}\\b`, 'gi');
    const matches = lowerNormalized.match(regex);
    if (matches && matches.length > 0) {
      fillerBreakdown.push({ word: filler, count: matches.length });
      fillerCount += matches.length;
    }
  }

  // Topic relevance: match topic keywords + prompt content words
  const promptWords = topic.prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3);

  const keywordPool = Array.from(new Set([...topic.keywords, ...promptWords]));
  let matchedKeywords = 0;
  for (const kw of keywordPool) {
    if (
      words.some(
        (spoken) =>
          spoken === kw ||
          (kw.length >= 4 && spoken.startsWith(kw.slice(0, 4)))
      )
    ) {
      matchedKeywords += 1;
    }
  }

  const targetMatches = Math.min(6, Math.max(3, Math.ceil(keywordPool.length * 0.35)));
  const rawRelevance = Math.min(100, Math.round((matchedKeywords / targetMatches) * 100));
  const topicRelevance =
    wordCount >= 12 ? Math.max(32, rawRelevance) : Math.max(15, rawRelevance);

  // Pace assessment
  let paceLabel = 'Ideal Delivery';
  let pacePenalty = 0;
  if (wpm < 85) {
    paceLabel = 'Slow & Deliberate';
    pacePenalty = Math.min(18, Math.round((85 - wpm) * 0.35));
  } else if (wpm < 110) {
    paceLabel = 'Calm & Measured';
    pacePenalty = 4;
  } else if (wpm <= 165) {
    paceLabel = 'Ideal Delivery';
    pacePenalty = 0;
  } else if (wpm <= 190) {
    paceLabel = 'Energetic / Fast';
    pacePenalty = 7;
  } else {
    paceLabel = 'Rushed Pace';
    pacePenalty = Math.min(20, Math.round((wpm - 185) * 0.35));
  }

  // Fluency score (0 - 100)
  const fillerRatio = fillerCount / Math.max(wordCount, 1);
  const fillerPenalty = Math.min(28, Math.round(fillerRatio * 220 + fillerCount * 2.5));
  const volumeBonus = Math.min(18, Math.round((Math.min(wordCount, 55) / 55) * 18));
  const relevanceContribution = Math.round(topicRelevance * 0.22);

  const fluencyScore = Math.max(
    18,
    Math.min(99, Math.round(62 + volumeBonus + relevanceContribution - pacePenalty - fillerPenalty))
  );

  let summaryTip =
    'Strong structure and poised delivery! Keep anchoring your closing sentence with a crisp takeaway.';
  if (fillerCount >= 3) {
    summaryTip =
      'Replace filler words ("um", "like", "actually") with a confident 1-second silent pause—it projects immediate authority.';
  } else if (wpm > 175) {
    summaryTip =
      'Great momentum! Slow down by 10–15% on key arguments so your audience can absorb your sharpest points.';
  } else if (wordCount < 25) {
    summaryTip =
      'Try expanding with one concrete personal or campus example to fill the 30-second arc with memorable depth.';
  }

  return {
    fluencyScore,
    topicRelevance,
    wpm,
    paceLabel,
    fillerCount,
    fillerBreakdown,
    wordCount,
    durationSeconds: safeDuration,
    transcript: cleaned,
    summaryTip,
  };
}

export const RANK_TIERS: RankTier[] = [
  {
    level: 0,
    name: 'Newcomer',
    shortLabel: 'Newcomer',
    code: 'NWC',
    title: 'Community Initiator',
    accentHex: '#94A3B8',
    badgeStyle: 'from-slate-500 to-slate-400',
  },
  {
    level: 1,
    name: 'Bronze 2',
    shortLabel: 'Bronze 2',
    code: 'BR2',
    title: 'Rising Debater',
    accentHex: '#CD7F32',
    badgeStyle: 'from-amber-700 to-orange-500',
  },
  {
    level: 2,
    name: 'Bronze 1',
    shortLabel: 'Bronze 1',
    code: 'BR1',
    title: 'Verified Speaker',
    accentHex: '#D97706',
    badgeStyle: 'from-amber-600 to-amber-400',
  },
  {
    level: 3,
    name: 'Silver 2',
    shortLabel: 'Silver 2',
    code: 'SL2',
    title: 'Impromptu Strategist',
    accentHex: '#38BDF8',
    badgeStyle: 'from-slate-400 to-cyan-300',
  },
  {
    level: 4,
    name: 'Silver 1',
    shortLabel: 'Silver 1',
    code: 'SL1',
    title: 'Stage Commander',
    accentHex: '#06B6D4',
    badgeStyle: 'from-cyan-400 to-sky-300',
  },
  {
    level: 5,
    name: 'Gold 2',
    shortLabel: 'Gold 2',
    code: 'GD2',
    title: 'Distinguished Orator',
    accentHex: '#A78BFA',
    badgeStyle: 'from-violet-500 to-amber-300',
  },
  {
    level: 6,
    name: 'Gold 1 (Max)',
    shortLabel: 'Gold 1',
    code: 'GLD',
    title: 'InteractUp Orator Laureate',
    accentHex: '#FACC15',
    badgeStyle: 'from-amber-400 via-yellow-300 to-violet-500',
    isMax: true,
  },
];

export function generateVerificationId(tier: RankTier, totalWins: number): string {
  const numericSeed = 8400 + tier.level * 13 + totalWins * 7;
  const suffix = String(numericSeed % 10000).padStart(4, '0');
  return `IU-2026-${tier.code}-${suffix}`;
}

export const LINKEDIN_ACCOMPLISHMENTS: LinkedInAccomplishment[] = [
  {
    id: 'fluency-debate',
    label: 'Completed weekly Fluency Debate Session',
    shortHook: 'Two minutes on the clock, a surprise topic, and zero safety net.',
    defaultWin:
      'Spoke for 2 full minutes on an impromptu leadership topic without freezing up once.',
    hashtags: [
      '#InteractUp',
      '#PublicSpeaking',
      '#StudentLeadership',
      '#ImpromptuDebate',
      '#CommunicationSkills',
    ],
  },
  {
    id: 'streak-certificate',
    label: 'Unlocked verified Streak Rewards Certificate',
    shortHook: 'Consistency beats one-off bursts of motivation every single time.',
    defaultWin:
      'Crossed Silver 1 rank in the InteractUp Streak Arena with a verifiable LinkedIn credential ID.',
    hashtags: [
      '#InteractUp',
      '#VerifiedCredential',
      '#SoftSkills',
      '#PersonalGrowth',
      '#FutureLeaders',
    ],
  },
  {
    id: 'casing-challenge',
    label: 'Solved a corporate case study casing challenge',
    shortHook: '45 minutes, 3 students from different colleges, and one real-world market brief.',
    defaultWin:
      'Structured a go-to-market turnaround strategy with two teammates I had just met an hour earlier.',
    hashtags: [
      '#InteractUp',
      '#CaseStudy',
      '#BusinessStrategy',
      '#Teamwork',
      '#MBAPrep',
    ],
  },
  {
    id: 'wellness-milestone',
    label: 'Shared a wellness milestone in Connect Circle',
    shortHook: 'Ambition hits different when you do not have to carry campus stress alone.',
    defaultWin:
      'Opened up about exam burnout in Connect Circle and walked away with genuine friends and clarity.',
    hashtags: [
      '#InteractUp',
      '#MentalWellness',
      '#StudentCommunity',
      '#AuthenticBonds',
      '#CampusLife',
    ],
  },
  {
    id: 'startup-pitch',
    label: 'Pitched a co-created startup idea at Hub',
    shortHook: 'From a rough notebook sketch to a live 3-minute founder pitch.',
    defaultWin:
      'Pitched our campus micro-logistics prototype and received actionable feedback from student builders.',
    hashtags: [
      '#InteractUp',
      '#StudentFounders',
      '#StartupIndia',
      '#PitchDeck',
      '#BuildInPublic',
    ],
  },
];

export const LINKEDIN_TONES: PostTone[] = [
  'Inspiring',
  'Analytical',
  'Storytelling',
];

export function generateLinkedInPost(
  accomplishmentId: string,
  customWin: string,
  tone: PostTone
): string {
  const item =
    LINKEDIN_ACCOMPLISHMENTS.find((a) => a.id === accomplishmentId) ??
    LINKEDIN_ACCOMPLISHMENTS[0];

  const winLine = (customWin.trim() || item.defaultWin).replace(/\.$/, '');

  if (tone === 'Analytical') {
    return [
      `${item.shortHook}`,
      ``,
      `This week I hit a measurable milestone with InteractUp: ${item.label}.`,
      ``,
      `Key result: ${winLine}.`,
      ``,
      `3 structured takeaways from the session:`,
      `• Deliberate repetition under time constraints sharpens clarity far faster than passive reading.`,
      `• Peer scorecards expose blind spots—like speaking pace and filler words—that you rarely notice alone.`,
      `• High-trust, zero-ego student ecosystems accelerate real-world soft skills without paywalls.`,
      ``,
      `Grateful to the InteractUp mentors and peers across 45+ colleges pushing the bar every week. Onward to the next sprint.`,
      ``,
      item.hashtags.join(' '),
    ].join('\n');
  }

  if (tone === 'Storytelling') {
    return [
      `Six months ago, I would have muted my mic and stayed quiet in the back row.`,
      ``,
      `This week? I just ${item.label.charAt(0).toLowerCase() + item.label.slice(1)} with InteractUp.`,
      ``,
      `The moment that shifted everything for me: ${winLine}.`,
      ``,
      `What made the difference wasn't waiting to feel "100% ready"—it was walking into a room full of strangers who cheered for honest attempts over perfection:`,
      `• I stopped overthinking every sentence and focused on connecting with people.`,
      `• I turned nervous energy into clear, structured delivery.`,
      `• I realized you don't have to be great to start—you just have to start.`,
      ``,
      `Huge gratitude to the InteractUp community for keeping growth 100% free, warm, and real. If you've been waiting for a sign to jump into your next room, this is it.`,
      ``,
      item.hashtags.join(' '),
    ].join('\n');
  }

  // Default: Inspiring
  return [
    `You don't have to be great to start, but you have to start to be great.`,
    ``,
    `Proud to share a fresh milestone with InteractUp: ${item.label}!`,
    ``,
    `My biggest win from the room: ${winLine}.`,
    ``,
    `What I'm carrying forward into next week:`,
    `• Confidence is built in live rooms, not in comfort zones.`,
    `• Surrounding yourself with zero-ego student builders multiplies how fast you grow.`,
    `• Every small weekly rep compounds into lifelong leadership presence.`,
    ``,
    `Excited to keep sharpening my voice alongside 5,000+ student builders at InteractUp. What's one skill you're intentionally practicing this month?`,
    ``,
    item.hashtags.join(' '),
  ].join('\n');
}

export function playCopyChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [880, 1318.51]; // Soft A5 -> E6 harmonic fifth
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.085);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.075, now + idx * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.085);
      osc.stop(now + idx * 0.085 + 0.3);
    });

    setTimeout(() => {
      ctx.close().catch(() => {});
    }, 550);
  } catch {
    // Gracefully ignore if browser audio is blocked
  }
}
