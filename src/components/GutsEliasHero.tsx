import Elias, { type EliasBook, type EliasLetter } from '@/components/ui/elias-author-hero';
import { CLUB_META } from '@/data/gutsData';

interface GutsEliasHeroProps {
  istTime: string;
  ready?: boolean;
  onOpenTrial: () => void;
  onNavigate: (selector: string) => void;
}

const FOUNDERS_DUO_PORTRAIT = {
  src: '/images/founders-hero-duo.webp',
  srcSet: '/images/founders-hero-duo-sm.webp 540w, /images/founders-hero-duo.webp 953w',
  sizes: '(max-width: 768px) 88vw, 480px',
  alt: 'Guts Fight Club co-founders Harsh Vardhan Kaushik in black boxing gloves and Chanderbhan Singh Kanwar in black 4oz MMA gloves standing together in guard',
  width: 953,
  height: 1100,
} as const;

const GUTS_MANUALS: EliasBook[] = [
  {
    label: 'Manual 01 · Pure Boxing',
    title: 'Sweet Science & Ring Craft',
    coverLines: ['PURE', 'BOXING', 'SAKET'],
    topics: ['Footwork', 'Jab', 'Ring IQ'],
    art: 'sunrise',
    colors: { cover: '#ebe6dc', type: '#141312', spine: '#b82929' },
    chapter: 'Round one',
    chapterTitle: 'Stance Before Speed',
    text: 'Boxing at Guts Fight Club Saket starts from the canvas up: balanced weight on the balls of the feet, chin tucked behind the lead shoulder, and a disciplined jab built inside our 16 ft competition ring.',
  },
  {
    label: 'Manual 02 · MMA',
    title: 'Mixed Martial Arts',
    coverLines: ['MIXED', 'MARTIAL', 'ARTS'],
    topics: ['Cage', 'Clinch', 'Grappling'],
    art: 'path',
    colors: { cover: '#211e1b', type: '#f4f1ea', spine: '#b82929' },
    chapter: 'Round two',
    chapterTitle: 'Control the Seams',
    text: 'South Delhi MMA training built around real fight transitions—striking into the collar tie, defending takedowns along the cage wall, and staying composed past 172 BPM.',
  },
  {
    label: 'Manual 03 · Muay Thai',
    title: 'Eight Limbs & Kickboxing',
    coverLines: ['MUAY', 'THAI', 'CLINCH'],
    topics: ['Teep', 'Kicks', 'Clinch'],
    art: 'lamp',
    colors: { cover: '#d8d3c8', type: '#141312', spine: '#c9a66b' },
    chapter: 'Round three',
    chapterTitle: 'Balance Is Power',
    text: 'Authentic Muay Thai and Dutch kickboxing in Saket: sharp lead teeps to control range, full hip-turn roundhouse kicks on heavy leather bags, and upright posture inside the Thai clinch.',
  },
  {
    label: 'Manual 04 · Fight Camp',
    title: '12-Week Fight Camp',
    coverLines: ['12-WEEK', 'FIGHT', 'CAMP'],
    topics: ['190 BPM', '1-on-1', 'Corner'],
    art: 'days',
    colors: { cover: '#e6dfd2', type: '#141312', spine: '#b82929' },
    chapter: 'Round four',
    chapterTitle: 'Earned on Canvas',
    text: 'Coached by undefeated IBC pro boxer Harsh Vardhan Kaushik (5-0-0). Structured 1-on-1 mitt rounds, fight conditioning, and competition prep six days a week in Champa Gali.',
  },
];

const CORNER_LETTER: EliasLetter = {
  eyebrow: 'Corner note · Champa Gali, Saket',
  greeting: 'Before the first bell,',
  stamp: 'No Guts',
  postmark: 'Saket',
  seal: 'G',
  sealing: 'Sealed for dawn bell',
  counter: 'Round',
  messages: [
    'Your first Boxing or MMA class at Guts Fight Club Saket is free—gloves and 180-inch cotton hand wraps are ready on the floor. Leave ego outside and learn clean mechanics from round one.',
    'Beginners never get thrown into hard sparring. We build calm footwork, chin discipline, and guard structure before live exchanges ever begin.',
    'Four minutes from Saket Metro Station at 276 Westend Marg, Champa Gali. Step under the ring light at 06:30, listen for the brass bell, and earn every round.',
  ],
};

export function GutsEliasHero({
  istTime,
  ready = true,
  onOpenTrial,
  onNavigate,
}: GutsEliasHeroProps) {
  return (
    <div className="relative">
      <Elias
        brand={{
          name: 'GUTS',
          href: '#hero',
          logoSrc: '/images/guts-logo.webp',
          wordmarkSrc: '/images/guts-wordmark.webp',
        }}
        navLinks={{
          left: [
            { label: 'Programs', href: '#disciplines', active: true },
            { label: 'Location', href: '#location-map' },
          ],
          right: [
            { label: 'Coaches', href: '#founder' },
            { label: 'FAQs', href: '#faq' },
          ],
        }}
        navStatus={{ label: 'Champa Gali', detail: `${istTime} IST` }}
        navCta={{ label: 'Round One Free', href: '#contact', onClick: onOpenTrial }}
        name={{ first: 'GUTS', last: 'BOXING' }}
        seoH1="Guts Fight Club — Boxing & MMA Gym in Champa Gali, Saket, New Delhi"
        intro={{
          roles: ['Boxing & MMA', 'Champa Gali'],
          headline: ['Combat,', 'stripped to', 'the bone.'],
          description:
            'Authentic Boxing, MMA, Muay Thai, and Wrestling in Champa Gali, Saket, South Delhi. Co-founded by Head Coach Harsh Kaushik (5-0-0 pro boxer) and Chanderbhan Singh. Round One Free—gloves and wraps provided.',
        }}
        portrait={FOUNDERS_DUO_PORTRAIT}
        books={GUTS_MANUALS}
        bookCard={{
          href: '#disciplines',
          open: 'Open manual',
          close: 'Close and show next manual',
          folio: '01',
        }}
        letter={CORNER_LETTER}
        socialLinks={[
          { label: CLUB_META.instagram, href: CLUB_META.instagramUrl },
          { label: CLUB_META.phone, href: CLUB_META.phoneHref },
        ]}
        disableSplash
        externalReady={ready}
        motion={{
          cursor: { dot: 10, ring: 44, disc: 72, readLabel: 'Open' },
        }}
        onNavigate={onNavigate}
      />

      {/* Quiet Editorial Co-Founders Stamp (merged Boxing & MMA in initial hero look) */}
      <div
        className="hidden sm:flex items-center gap-2.5 absolute bottom-3 left-4 lg:bottom-4 lg:left-10 z-30 px-3 py-1.5 border font-mono-tech"
        style={{
          borderColor: 'var(--line-strong)',
          backgroundColor: 'var(--hud-bg)',
          color: 'var(--muted)',
        }}
      >
        <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
        <span>
          CO-FOUNDERS · <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>HARSH KAUSHIK</strong> (BOXING) &amp;{' '}
          <strong style={{ color: 'var(--ink)', fontWeight: 500 }}>CHANDERBHAN SINGH</strong> (MMA)
        </span>
      </div>
    </div>
  );
}
