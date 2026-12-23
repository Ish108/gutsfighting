export interface HeroFrame {
  id: string;
  stamp: string;
  src: string;
  alt: string;
  label: string;
}

export interface EffortTier {
  bpm: number;
  zone: string;
  label: string;
  mechanics: string;
  roundNote: string;
  intensityPct: number;
}

export interface MethodLayer {
  code: string;
  stamp: string;
  title: string;
  description: string;
  cue: string;
  src: string;
  alt: string;
}

export interface LocationMetric {
  minutes: number;
  suffix: string;
  landmark: string;
  detail: string;
}

export interface DisciplineProgram {
  id: string;
  index: string;
  name: string;
  subtitle: string;
  roundFormat: string;
  focusSummary: string;
  stamp: string;
  src: string;
  alt: string;
  coachNote: string;
  equipment: string[];
  curriculum: {
    phase: string;
    detail: string;
  }[];
  scheduleSlots: string[];
}

export interface DaySlot {
  time: string;
  bpm: number;
  title: string;
  focus: string;
  floorNote: string;
  stamp: string;
  src: string;
  alt: string;
}

export interface ProgressionStep {
  num: string;
  title: string;
  summary: string;
  benchmark: string;
}

export interface ClubVoice {
  quote: string;
  author: string;
  role: string;
  rating: string;
}

export interface FounderProfile {
  id: string;
  index: string;
  name: string;
  role: string;
  stamp: string;
  src: string;
  alt: string;
  credentials: string[];
  bio: string;
}

export interface CoachProfile {
  id: string;
  index: string;
  name: string;
  title: string;
  disciplines: string[];
  recordOrBadge: string;
  credentials: string[];
  cornerPhilosophy: string;
  sessions: string;
}

export interface ClubNumber {
  target: number;
  padZero: boolean;
  unit?: string;
  label: string;
  sublabel: string;
}

export interface ClubFaqItem {
  num: string;
  tag: string;
  question: string;
  answer: string;
}

export interface ChapterMeta {
  id: string;
  code: string;
  label: string;
  bpm: number;
}

export const CLUB_META = {
  wordmark: 'GUTS',
  tagline: 'Boxing & MMA · Champa Gali, Saket',
  addressShort: 'Champa Gali · Saket, New Delhi',
  addressFull: 'Sultan Sadan, 276, Westend Marg, Champa Gali, Saidulajab, New Delhi 110030',
  mapsUrl:
    'https://maps.google.com/?q=Guts+Boxing+%26+MMA,+Sultan+Sadan,+276,+Westend+Marg,+Saidulajab,+Champa+Gali,+New+Delhi+110030',
  coordinates: '28.5186° N, 77.2006° E',
  phone: '+91 99585 79939',
  phoneHref: 'tel:+919958579939',
  whatsappUrl: 'https://wa.me/919958579939',
  websiteUrl: 'https://gutsfightclub.com',
  ringSpec: '16 ft Competition Ring',
  instagram: '@gutsfightclub',
  instagramUrl: 'https://www.instagram.com/gutsfightclub',
  hours: 'Mon – Sat · 06:30 to 21:30 IST',
  copyright: '© 2026 Guts Fight Club · Guts Boxing & MMA',
} as const;

export const CHAPTERS: ChapterMeta[] = [
  { id: 'hero', code: '00 / 10', label: 'Resting', bpm: 64 },
  { id: 'manifesto', code: '01 / 10', label: 'Manifesto', bpm: 88 },
  { id: 'measured', code: '02 / 10', label: 'Measured', bpm: 112 },
  { id: 'method', code: '03 / 10', label: 'Method', bpm: 134 },
  { id: 'location', code: '04 / 10', label: 'Location', bpm: 148 },
  { id: 'location-map', code: '04B / 10', label: '3D Map', bpm: 152 },
  { id: 'disciplines', code: '05 / 10', label: 'Disciplines', bpm: 160 },
  { id: 'schedule', code: '06 / 10', label: 'A Day at Guts', bpm: 172 },
  { id: 'progression', code: '07 / 10', label: 'Progression', bpm: 180 },
  { id: 'founder', code: '08 / 10', label: 'Founders & Coaches', bpm: 186 },
  { id: 'numbers', code: '09 / 10', label: 'Club in Numbers', bpm: 190 },
  { id: 'faq', code: '09B / 10', label: 'FAQs', bpm: 190 },
  { id: 'contact', code: '10 / 10', label: 'Bell Rung', bpm: 190 },
];

export const MENU_CHAPTERS = [
  { num: '01', label: 'Disciplines', bpm: '160 BPM', href: '#disciplines' },
  { num: '02', label: 'Method', bpm: '134 BPM', href: '#method' },
  { num: '03', label: 'Location', bpm: '148 BPM', href: '#location-map' },
  { num: '04', label: 'Schedule', bpm: '172 BPM', href: '#schedule' },
  { num: '05', label: 'FAQs', bpm: '190 BPM', href: '#faq' },
  { num: '06', label: 'Book Trial', bpm: 'ROUND 01', href: '#trial' },
] as const;

export const HERO_FRAMES: HeroFrame[] = [
  {
    id: 'ring-dawn',
    stamp: 'RING_DAWN.JPG',
    src: '/images/ring-dawn.webp',
    alt: 'Overhead circular ring light illuminating worn unbleached boxing canvas and hanging leather bags at dawn',
    label: '16 ft Ring · Dawn Light',
  },
  {
    id: 'bag-line',
    stamp: 'BAG_LINE.JPG',
    src: '/images/bag-line.webp',
    alt: 'Row of stitched oxblood leather heavy punching bags suspended on iron chains from dark rafters',
    label: '12 Leather Bags · Saket Floor',
  },
  {
    id: 'hand-wraps',
    stamp: 'HAND_WRAPS.JPG',
    src: '/images/hand-wraps.webp',
    alt: 'Close-up of weathered hands tightly wrapped in unbleached cotton hand wraps dusted with chalk',
    label: '180-Inch Cotton Wraps',
  },
];

export const EFFORT_TIERS: EffortTier[] = [
  {
    bpm: 65,
    zone: 'ZONE 01 · BASELINE',
    label: 'Resting composure & mental readiness',
    mechanics:
      'Tape goes on cleanly. Breathing drops into the diaphragm. Quiet feet before the first bell rings.',
    roundNote: 'Pre-session · Hand wrapping & breath calibration',
    intensityPct: 18,
  },
  {
    bpm: 115,
    zone: 'ZONE 02 · CALIBRATION',
    label: 'Shadowboxing, stance mechanics & footwork drills',
    mechanics:
      'Weight transfer across the balls of the feet, pivot angles, and disciplined chin alignment with zero wasted movement.',
    roundNote: 'Rounds 01–03 · 3 min work / 60 sec active recovery',
    intensityPct: 40,
  },
  {
    bpm: 145,
    zone: 'ZONE 03 · OUTPUT',
    label: 'Technical mitt work & heavy bag power rounds',
    mechanics:
      'Snapping the jab through range, rotating hips into leather, and returning immediately to a tight defensive shell.',
    roundNote: 'Rounds 04–07 · Crisp volume & defensive exits',
    intensityPct: 64,
  },
  {
    bpm: 172,
    zone: 'ZONE 04 · PRESSURE',
    label: 'Live controlled sparring & cage wall-work',
    mechanics:
      'Reading feints under fatigue, managing ring geometry, and digging underhooks along the cage wall without panic.',
    roundNote: 'Rounds 08–10 · Supervised technical rounds',
    intensityPct: 84,
  },
  {
    bpm: 190,
    zone: 'ZONE 05 · CHAMPIONSHIP',
    label: 'Championship round conditioning (Earned on the canvas)',
    mechanics:
      'When lungs burn and arms turn heavy, posture stays tall and fundamentals hold. Nothing left in the corner.',
    roundNote: 'Final Rounds · Earned strictly through consistency',
    intensityPct: 100,
  },
];

export const METHOD_LAYERS: MethodLayer[] = [
  {
    code: '01',
    stamp: '01STANCE.JPG',
    title: 'Stance & Balance',
    description:
      'Every Saket beginner starts with grounded footwork, balanced weight transfer, and distance control before throwing a single punch.',
    cue: 'Base before speed',
    src: '/images/method-pic-1.webp',
    alt: 'Two boxers squaring up in balanced orthodox stances inside the Saket ring beneath the circular overhead lamp at Guts Fight Club',
  },
  {
    code: '02',
    stamp: '02GUARD.JPG',
    title: 'Defense & Guard',
    description:
      'Tight high-shell guard, clean slips, parries, and calm eyes inside the pocket—so you stay protected before trading combinations.',
    cue: 'Calm under fire',
    src: '/images/method-pic-2.webp',
    alt: 'Monochrome close-up of a Guts Fight Club boxer holding a tight high guard and counter posture in front of the vintage fight poster wall',
  },
  {
    code: '03',
    stamp: '03STRIKE.JPG',
    title: 'Precision Striking',
    description:
      'Crisp boxing combinations, straight body counters, Muay Thai kicks, and knees drilled on focus mitts and heavy leather for clean timing.',
    cue: 'Timing beats force',
    src: '/images/asset-12.webp',
    alt: 'Technical sparring exchange at Guts Fight Club Saket showing a boxer in black headgear landing a crisp straight body punch past an oxblood high guard',
  },
  {
    code: '04',
    stamp: '04CLINCH.JPG',
    title: 'Clinch & Ground',
    description:
      'Takedown defense, Greco-Roman and cage wall-wrestling underhooks, escapes, and high-percentage MMA submission fundamentals.',
    cue: 'Control every range',
    src: '/images/clinch.webp',
    alt: 'Two fighters drilling controlled cage-wall clinch frames with taped wrists under warm overhead lighting',
  },
];

export const LOCATION_METRICS: LocationMetric[] = [
  {
    minutes: 4,
    suffix: 'MIN',
    landmark: 'From Saket Metro Station',
    detail: 'Yellow Line · Gate 2 into Westend Marg & Champa Gali',
  },
  {
    minutes: 8,
    suffix: 'MIN',
    landmark: 'From Select CITYWALK & District Centre',
    detail: 'Direct access off Press Enclave & Westend Marg',
  },
  {
    minutes: 12,
    suffix: 'MIN',
    landmark: 'From Hauz Khas & Malviya Nagar',
    detail: 'Morning & evening commute friendly · Saidulajab',
  },
  {
    minutes: 15,
    suffix: 'MIN',
    landmark: 'From Greater Kailash & Panchsheel',
    detail: 'Sultan Sadan · 276 Westend Marg parking nearby',
  },
];

export const DISCIPLINES: DisciplineProgram[] = [
  {
    id: 'boxing',
    index: '01',
    name: 'Pure Boxing',
    subtitle: 'The Sweet Science',
    roundFormat: '3 Min Rounds · 1 Min Rest',
    focusSummary: 'Jab mechanics, footwork, head movement, ring IQ',
    stamp: 'DISC_01.JPG',
    src: '/images/asset-13.webp',
    alt: 'Monochrome ringside shot of a boxer in black headgear and Guts Fight Club leather gloves slipping an incoming punch inside the Saket ring',
    coachNote:
      'Coached by undefeated IBC pro boxer Harsh Vardhan Kaushik inside our 16 ft Saket ring. Clean footwork, a sharp jab, and disciplined defense solve half of combat before the exchange begins.',
    equipment: ['180" cotton hand wraps', '14oz–16oz leather gloves', 'Mouthguard (sparring track)', 'Flat-sole boxing boots'],
    curriculum: [
      { phase: 'Rounds 01–02', detail: 'Jump rope rhythm, stance balance, and shadowboxing mechanics' },
      { phase: 'Rounds 03–05', detail: 'Technical partner drills: jab-parry, slip-counter, and ring cutting' },
      { phase: 'Rounds 06–08', detail: 'Heavy leather bag structure and coach mitt combinations' },
      { phase: 'Rounds 09–10', detail: 'Neck, core armor, and breath recovery protocols' },
    ],
    scheduleSlots: ['Mon–Sat · 06:30', 'Mon–Sat · 09:30', 'Mon–Fri · 18:30'],
  },
  {
    id: 'mma',
    index: '02',
    name: 'Mixed Martial Arts',
    subtitle: 'Complete Range Integration',
    roundFormat: '5 Min Rounds · Striking & Grappling',
    focusSummary: 'Level changes, cage wrestling, ground-and-pound, submissions',
    stamp: 'DISC_02.JPG',
    src: '/images/disc-mma.webp',
    alt: 'Pair of matte black 4oz leather MMA gloves resting on charcoal grappling mat beside dark cage mesh',
    coachNote:
      'MMA is not three separate sports bolted together. We drill the seams—striking into the collar tie, defending shots against the wall, and standing back up cleanly.',
    equipment: ['Hand wraps & 7oz MMA sparring gloves', 'Shin guards', 'Fitted rashguard & fight shorts', 'Mouthguard'],
    curriculum: [
      { phase: 'Block 01', detail: 'Stance blending, feints, and level-change entries' },
      { phase: 'Block 02', detail: 'Cage wall-wrestling: underhooks, head position, and sprawls' },
      { phase: 'Block 03', detail: 'Top pressure, escapes, and high-percentage submission chains' },
      { phase: 'Block 04', detail: 'Situational 5-minute positional rounds under supervision' },
    ],
    scheduleSlots: ['Mon / Wed / Fri · 18:30', 'Tue / Thu / Sat · 07:30', 'Sat · 17:00 Open Mat'],
  },
  {
    id: 'muay-thai',
    index: '03',
    name: 'Muay Thai & Kickboxing',
    subtitle: '8-Limb Striking',
    roundFormat: '3 Min Rounds · 8-Limb Mechanics',
    focusSummary: 'Teep control, roundhouse mechanics, Thai clinch',
    stamp: 'DISC_03.JPG',
    src: '/images/disc-muaythai.webp',
    alt: 'Fighter driving a clean heavy roundhouse kick into a weathered leather banana bag hanging on iron chains',
    coachNote:
      'Balance on the standing foot decides every kick. We build composed rhythm, sharp teeps to dictate range, and disciplined elbow/knee frames in the clinch.',
    equipment: ['Hand wraps & 14oz gloves', 'Leather shin guards', 'Ankle supports (optional)', 'Mouthguard'],
    curriculum: [
      { phase: 'Block 01', detail: 'March rhythm, lead teep timing, and check-return balance' },
      { phase: 'Block 02', detail: 'Hip-turn roundhouse mechanics on Thai pads and banana bags' },
      { phase: 'Block 03', detail: 'Plum clinch posture, off-balancing sweeps, and knee entries' },
      { phase: 'Block 04', detail: 'Controlled Dutch & Thai technical exchange rounds' },
    ],
    scheduleSlots: ['Tue / Thu / Sat · 09:30', 'Mon–Fri · 19:30'],
  },
  {
    id: 'conditioning',
    index: '04',
    name: 'Fighter Conditioning & 1-on-1',
    subtitle: 'Private & Camp Track',
    roundFormat: 'Private & 12-Week Fight Camp',
    focusSummary: '12-week fight prep, neck/core armor, metabolic conditioning',
    stamp: 'DISC_04.JPG',
    src: '/images/asset-11.webp',
    alt: 'Monochrome portrait of a focused boxer holding a tight shell guard along the black-and-white ring ropes at Guts Fight Club Saket',
    coachNote:
      'Dedicated 1-on-1 personal boxing coaching and 12-week fight camps in South Delhi—combining structured pad rounds, film feedback, neck armor, and heart-rate threshold conditioning.',
    equipment: ['Personal wraps & gloves', 'Heart-rate strap (optional)', 'Training logbook provided at Guts'],
    curriculum: [
      { phase: 'Assessment', detail: 'Movement screen, aerobic base check, and stance audit' },
      { phase: 'Pad & Film', detail: 'Dedicated 1-on-1 technical mitt rounds with immediate cueing' },
      { phase: 'Armor Work', detail: 'Rotational power, isometric neck durability, and grip strength' },
      { phase: 'Energy Systems', detail: 'Alactic repeat power + 3/5-minute fight-specific threshold blocks' },
    ],
    scheduleSlots: ['By appointment · 07:30–16:00', 'Private evening blocks available'],
  },
];

export const DAY_SLOTS: DaySlot[] = [
  {
    time: '06:30',
    bpm: 138,
    title: 'Dawn Roadwork & Heavy Bag',
    focus: 'Morning conditioning, skipping & 12-bag boxing rounds for South Delhi professionals',
    floorNote: 'Quiet floor · First brass bell rings at 06:30 IST in Champa Gali',
    stamp: 'BAG_LINE.JPG',
    src: '/images/asset-1.webp',
    alt: 'Close-up of two boxers in blue and black headgear working tight inside-guard drills inside the Guts Fight Club Saket ring',
  },
  {
    time: '09:30',
    bpm: 146,
    title: 'Technical Boxing & Mitts',
    focus: 'Small-group Pure Boxing stance, focus mitts & counter-punching mechanics',
    floorNote: 'Coach-led technical rounds · Ideal for beginners & intermediate boxers',
    stamp: '03STRIKE.JPG',
    src: '/images/asset-9.webp',
    alt: 'Boxer wearing red Guts Fight Club gloves firing a crisp straight punch during technical ring work in Saket',
  },
  {
    time: '16:30',
    bpm: 164,
    title: 'Amateur & Youth Fundamentals',
    focus: 'Structured Boxing & self-defense fundamentals for youth, students & amateurs',
    floorNote: 'Disciplined footwork, ring etiquette & safe coached fundamentals',
    stamp: '01STANCE.JPG',
    src: '/images/asset-10.webp',
    alt: 'Monochrome view of Guts Fight Club members watching live technical ring rounds from ringside in Saket, New Delhi',
  },
  {
    time: '18:30',
    bpm: 184,
    title: 'Evening MMA & Controlled Sparring',
    focus: 'Peak South Delhi MMA integration, cage wrestling & supervised technical sparring',
    floorNote: 'Coach-cleared rounds · Strict safety, headgear & zero-ego partners',
    stamp: '04CLINCH.JPG',
    src: '/images/clinch.webp',
    alt: 'Evening MMA clinch work and sparring drills beneath warm overhead lights',
  },
  {
    time: '20:30',
    bpm: 174,
    title: 'Late-Shift Conditioning & Open Mat',
    focus: 'After-work heavy bag rounds, Muay Thai conditioning & open mat grappling',
    floorNote: 'Final bell at 21:30 IST · 4 minutes from Saket Metro Gate 2',
    stamp: 'RING_DAWN.JPG',
    src: '/images/asset-7.webp',
    alt: 'Close-up of red Guts Fight Club gloves and blue sparring gloves exchanging inside the boxing ring in Saket',
  },
];

export const PROGRESSION_STEPS: ProgressionStep[] = [
  {
    num: '01',
    title: 'Hand Wrapping & Assessment',
    summary: 'Learn proper 180-inch knuckle and wrist protection while coaches assess posture, reach, and base mobility.',
    benchmark: 'Week 01',
  },
  {
    num: '02',
    title: 'Stance & Footwork',
    summary: 'Build calm weight distribution, pivots, and distance control before layering speed or power.',
    benchmark: 'Weeks 02–04',
  },
  {
    num: '03',
    title: 'Bag & Pad Conditioning',
    summary: 'Translate mechanics onto heavy leather and coach mitts across disciplined 3- and 5-minute rounds.',
    benchmark: 'Months 02–03',
  },
  {
    num: '04',
    title: 'Technical Sparring',
    summary: 'Controlled, ego-free live exchanges focused on composure, defense, and clean ring IQ.',
    benchmark: 'Coach Cleared',
  },
  {
    num: '05',
    title: 'Fight Readiness',
    summary: 'Structured fight camp conditioning, weight-class preparation, and corner support for amateur or pro bouts.',
    benchmark: 'Camp Track',
  },
];

export const FOUNDERS_HEADLINE =
  'Built by fighters who actually step into the ring—and respect the craft around it.';

export const FOUNDERS_DATA: FounderProfile[] = [
  {
    id: 'harsh-kaushik',
    index: 'CO-FOUNDER 01',
    name: 'Harsh Vardhan Kaushik',
    role: 'Co-Founder · Head Coach & Undefeated Pro Boxer',
    stamp: 'COFOUNDER_HK.JPG',
    src: '/images/founder-harsh-studio.webp',
    alt: 'Studio portrait of co-founder Harsh Vardhan Kaushik in black leather boxing gloves',
    credentials: [
      'IBC Pro Light Heavyweight',
      'Undefeated Pro Record (5-0-0)',
      '4× Delhi State Medalist',
      'National Games Bronze Medalist',
    ],
    bio: 'Competing professionally out of Guts Fight Club and promoted by Hind Fight Promotions, Harsh opened the Westend Marg floor so Delhi had a real combat room—zero treadmills, zero ego, and authentic coaching across boxing, MMA, Muay Thai, and wrestling.',
  },
  {
    id: 'chanderbhan-singh',
    index: 'CO-FOUNDER 02',
    name: 'Chanderbhan Singh Kanwar',
    role: 'Co-Founder · Fighter & Editorial Model',
    stamp: 'COFOUNDER_CS.JPG',
    src: '/images/founder-chanderbhan-studio.webp',
    alt: 'Studio portrait of co-founder Chanderbhan Singh Kanwar in black 4oz MMA gloves',
    credentials: [
      'Co-Founder · Guts Boxing & MMA',
      'Co-Director · Hind Fight Promotions',
      'Fighter & Editorial Culture',
      'South Delhi Combat Collective',
    ],
    bio: 'Standing at the intersection of serious ring craft and sharp editorial culture, Chanderbhan co-founded Guts and Hind Fight Promotions to build an athlete-first home where fighters are protected, beginners are respected, and fundamentals come first.',
  },
];

export const COACHES_ROSTER: CoachProfile[] = [
  {
    id: 'harsh-kaushik-coach',
    index: '01',
    name: 'Harsh Vardhan Kaushik',
    title: 'Head Coach & Co-Founder · Boxing & MMA',
    disciplines: ['Pure Boxing', 'MMA & Fight Camp', 'Mitt & Bag Mechanics'],
    recordOrBadge: 'HEAD COACH · PRO BOXER 5-0-0 IBC',
    credentials: [
      'Head Coach & Co-Founder at Guts Fight Club (Westend Marg, Saket)',
      'Undefeated Indian Pro Light Heavyweight (5-0-0 · Pro Debut Nov 2023)',
      '4× Delhi State Boxing Medalist & National Games Bronze Medalist',
      'Co-Founder · Guts Fight Club & Hind Fight Promotions',
    ],
    cornerPhilosophy:
      'Power without balance wastes rounds. We drill jab timing, hip rotation, and disciplined defensive exits until fundamentals hold cleanly even in deep fatigue.',
    sessions: 'Daily Fight Camp · Morning & Evening Boxing, MMA & Controlled Sparring',
  },
  {
    id: 'guts-floor-corner',
    index: '02',
    name: 'Guts Floor Corner Team',
    title: 'MMA, Muay Thai, Wrestling & Gymnastics',
    disciplines: ['Muay Thai', 'Wrestling & Cage', 'Gymnastics & Conditioning'],
    recordOrBadge: 'COACHED EVERY CLASS · ZERO EGO',
    credentials: [
      'Live coach on the floor in every single scheduled session',
      'Dedicated 1-on-1 first-timer hand-wrapping & stance onboarding',
      'Multi-discipline mat team: Boxing, MMA, Muay Thai, Wrestling & Gymnastics',
      'Gloves & cotton wraps provided for Round One Free',
    ],
    cornerPhilosophy:
      'Everyone in the room started at zero—including the coaches. Drills scale to your level with zero ego, strict sparring safety, and real training partners who push you.',
    sessions: 'Mon – Sat · 06:30 – 21:30 IST · Round One Free',
  },
];

export const CLUB_VOICES: ClubVoice[] = [
  {
    quote:
      '“Joining this academy has been the best decision I ever made. The coaches are highly skilled, push you beyond your limits, and at the same time make sure you grow with proper technique and discipline. Truly feels like a second home.”',
    author: 'Mohak Kashyap',
    role: 'Member · Verified 5.0 Review',
    rating: '5.0 ★',
  },
  {
    quote:
      '“The gym is very well built, top facilities and best training is given for several combat sports like boxing, MMA, muay thai, wrestling and gymnastics. All thanks to Harsh bhaiya for opening such a wonderful gym.”',
    author: 'Rudra Mishra',
    role: 'Member · Verified 5.0 Review',
    rating: '5.0 ★',
  },
  {
    quote:
      '“Best academy to build strength, discipline, and real fighting skills. Feels like family here. Perfect place for beginners to pros — technique, fitness, and mindset all covered.”',
    author: 'Krishna Mishra',
    role: 'Member · Verified 5.0 Review',
    rating: '5.0 ★',
  },
  {
    quote:
      '“Best place for boxing. They have best coaches and workout environment.”',
    author: 'Pooja Dutt',
    role: 'Member · Verified 5.0 Review',
    rating: '5.0 ★',
  },
];

export const CLUB_NUMBERS: ClubNumber[] = [
  { target: 16, padZero: false, unit: 'FT', label: 'Competition Boxing Ring', sublabel: 'Raised canvas · four-rope spec' },
  { target: 12, padZero: true, label: 'Heavy Leather Bags', sublabel: 'Stitched oxblood & Thai banana bags' },
  { target: 6, padZero: true, label: 'Training Days a Week', sublabel: 'Monday through Saturday · 06:30–21:30' },
  { target: 0, padZero: true, label: 'Shortcuts Taken', sublabel: 'Fundamentals before everything else' },
];

export const TRIAL_DISCIPLINES = ['Boxing', 'MMA', 'Muay Thai', '1-on-1 Coaching'] as const;

export const EXPERIENCE_LEVELS = [
  { code: '01', label: 'First-Timer', bpm: '115 BPM', note: 'Never wrapped hands before. Full stance & wrapping onboarding.' },
  { code: '02', label: 'Recreational', bpm: '140 BPM', note: 'Some bag or fitness boxing background. Ready to clean up mechanics.' },
  { code: '03', label: 'Intermediate', bpm: '168 BPM', note: 'Comfortable on pads and drills. Ready for structured technical rounds.' },
  { code: '04', label: 'Active Fighter', bpm: '190 BPM', note: 'Live sparring experience or upcoming amateur/pro bout preparation.' },
] as const;

export const TRIAL_BATCHES = [
  { id: 'morning', label: 'Morning', hours: '06:30 – 10:30 IST' },
  { id: 'evening', label: 'Evening', hours: '16:30 – 21:30 IST' },
] as const;

export const CLUB_FAQS: ClubFaqItem[] = [
  {
    num: '01',
    tag: 'SAFETY',
    question: 'Do beginners get hit or have to spar in their first boxing or MMA class at Guts Fight Club?',
    answer:
      'No—beginners never get hit on day one. Your first classes at Guts Boxing & MMA in Saket focus on 180-inch hand wrapping, stance mechanics, focus mitts, and heavy leather bag rounds. Controlled technical sparring is always optional, coach-cleared, and protected with headgear and supervision.',
  },
  {
    num: '02',
    tag: 'BEGINNERS',
    question: 'I have never trained combat sports before—is Guts Fight Club Saket beginner-friendly?',
    answer:
      'Yes. Everyone on our Champa Gali floor started at zero, including Head Coach Harsh Vardhan Kaushik. We enforce a strict zero-ego policy where beginners get patient, step-by-step stance and guard coaching—so you build clean boxing and striking combinations by your third class.',
  },
  {
    num: '03',
    tag: 'FITNESS',
    question: 'Do I need to be fit before joining Guts Boxing & MMA in South Delhi?',
    answer:
      'No—you build conditioning on the mat, not before you arrive. Every Boxing, MMA, Muay Thai, and Wrestling session scales across five heart-rate zones (65 to 190 BPM), and coaches adjust round output to your starting pace so you only compete against yesterday’s version of yourself.',
  },
  {
    num: '04',
    tag: 'WOMEN & YOUTH',
    question: 'Is Guts Fight Club suitable for women, teens, and kids in South Delhi?',
    answer:
      'Yes. Women, teens, and youth train daily on our Saket floor across Pure Boxing, MMA, Muay Thai, and practical self-defense. Sessions are coached, structured, and strictly supervised—trusted by South Delhi families and working professionals who want real fighting skill rather than choreographed cardio.',
  },
  {
    num: '05',
    tag: 'FREE TRIAL & GEAR',
    question: 'What should I bring to the Round One Free trial class, and are gloves provided?',
    answer:
      'Bring athletic workout clothes and a water bottle, and arrive 10 minutes before the bell. Your introductory class (Round One) is free, and both introductory boxing gloves and 180-inch cotton hand wraps are provided on the floor at 276 Westend Marg.',
  },
  {
    num: '06',
    tag: 'LOCATION & METRO',
    question: 'Where is Guts Fight Club located in Saket, and how far is it from Saket Metro?',
    answer:
      'Guts Fight Club (Guts Boxing & MMA) is at Sultan Sadan, 276, Westend Marg, Champa Gali, Saidulajab, New Delhi 110030—4 minutes from Saket Metro Station (Yellow Line, Gate 2), 8 minutes from Select CITYWALK, and 12 to 15 minutes from Hauz Khas, Malviya Nagar, Greater Kailash, and Sainik Farm.',
  },
  {
    num: '07',
    tag: 'TIMINGS & DISCIPLINES',
    question: 'What disciplines are coached and what are the class timings at Guts Saket?',
    answer:
      'We coach Pure Boxing (16 ft competition ring), Mixed Martial Arts (MMA), Muay Thai & Kickboxing, Wrestling, and 1-on-1 Fight Camp conditioning. Floor hours run Monday through Saturday from 06:30 to 21:30 IST across dawn 06:30 bags, 09:30 technical boxing, 16:30 youth & amateurs, 18:30 evening MMA, and 20:30 late-shift conditioning.',
  },
  {
    num: '08',
    tag: 'FEES & ZERO PRESSURE',
    question: 'What are the fees, and what happens after the free trial class?',
    answer:
      'Nothing is auto-billed and there is zero follow-up spam. After your free trial round, our Champa Gali floor desk walks you through current monthly, quarterly, or 1-on-1 personal coaching plans—or message us directly on WhatsApp at +91 99585 79939 for live membership quotes.',
  },
];

