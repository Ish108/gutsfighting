import { useRef, useState } from 'react';
import { ArrowUpRight, RotateCw } from 'lucide-react';
import { haptics } from '../utils/haptics';
import {
  CLUB_META,
  CLUB_VOICES,
  COACHES_ROSTER,
  FOUNDERS_DATA,
  FOUNDERS_HEADLINE,
  type FounderProfile,
} from '../data/gutsData';

interface TaleStats {
  record: string;
  division: string;
  affiliation: string;
  focus: string;
  motto: string;
  metrics: { label: string; value: string }[];
  standards: string[];
}

const FOUNDER_TALE: Record<string, TaleStats> = {
  'harsh-kaushik': {
    record: '5-0-0 (IBC Pro · Undefeated)',
    division: 'Light Heavyweight · Pro Debut Nov 2023',
    affiliation: 'Guts Fight Club · Hind Fight Promotions',
    focus: 'Pure Boxing · Competition Prep · Mitt IQ',
    motto: '4× Delhi State Medalist & National Games Bronze Medalist fighting out of Westend Marg.',
    metrics: [
      { label: 'PRO RECORD', value: '5–0–0' },
      { label: 'STATE TITLES', value: '4× DELHI' },
      { label: 'NATIONALS', value: 'BRONZE' },
      { label: 'WEIGHT CLASS', value: '175 LBS' },
    ],
    standards: [
      'Leads technical boxing fundamentals, mitt mechanics & heavy-bag rounds',
      'Head Coach running daily Boxing, MMA & Fight Camp rounds on the Champa Gali floor',
      'Zero-ego coaching from first-time hand wraps to pro fight camp',
    ],
  },
  'chanderbhan-singh': {
    record: 'Co-Founder · Athlete & Model',
    division: 'Boxing & MMA Culture · South Delhi',
    affiliation: 'Guts Boxing & MMA · Hind Fight Promotions',
    focus: 'Fighter-First Environment · Zero-Ego Floor',
    motto: 'Built an athlete-first combat club stripped of mirrors, gimmicks, and shortcuts.',
    metrics: [
      { label: 'ROLE', value: 'CO-FOUNDER' },
      { label: 'PROMOTION', value: 'HFP DELHI' },
      { label: 'FLOOR', value: 'WESTEND' },
      { label: 'STANDARD', value: 'ZERO EGO' },
    ],
    standards: [
      'Co-director of Hind Fight Promotions supporting active Indian fighters',
      'Blends raw 1970s boxing purism with modern MMA discipline in Saket',
      'Built an honest training room where beginners & competitors share canvas',
    ],
  },
};

interface FlippableFounderCardProps {
  founder: FounderProfile;
  scrubY: number;
}

/**
 * Interactive 3D Tilt + Full-Surface Click-Anywhere Flippable Tale-of-the-Tape Fight Card.
 * Cursor tilt writes --tilt-x / --tilt-y directly on the DOM node (zero setState on mousemove).
 */
function FlippableFounderCard({ founder, scrubY }: FlippableFounderCardProps) {
  const [flipped, setFlipped] = useState(false);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const tale = FOUNDER_TALE[founder.id];

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--tilt-x', `${(-ny * 6.5).toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${(nx * 6.5).toFixed(2)}deg`);
  };

  const handleLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
  };

  const toggleFlip = () => {
    haptics.tap();
    setFlipped((prev) => !prev);
  };

  return (
    <article
      data-scrub-y={String(scrubY)}
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={toggleFlip}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleFlip();
        }
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      data-cursor={flipped ? 'FLIP TO PORTRAIT' : 'CLICK TO FLIP'}
      className="fight-card-3d cursor-pointer select-none will-change-transform focus-visible:outline-none"
    >
      <span className="sr-only">
        {`${founder.name} — click to ${flipped ? 'return to portrait' : 'flip for Tale of the Tape'}`}
      </span>
      <div ref={tiltRef} className="fight-card-tilt">
        <div className="fight-card-flip-stage" data-flipped={flipped}>
          {/* FRONT FACE: Editorial Portrait + Bio */}
          <div
            className="fight-card-face border flex flex-col justify-between"
            style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
          >
            <div>
              <div
                className="px-5 py-3 flex items-center justify-between font-mono-tech hairline-b"
                style={{ color: 'var(--muted)' }}
              >
                <span style={{ color: 'var(--accent-text)' }}>{founder.index}</span>
                <span
                  className="inline-flex items-center gap-1.5 font-mono-tech"
                  style={{ color: 'var(--ink)' }}
                >
                  <span className="hidden sm:inline">CLICK CARD TO FLIP</span>
                  <span className="sm:hidden">TAP CARD TO FLIP</span>
                  <RotateCw size={12} strokeWidth={1.8} />
                </span>
              </div>

              <div
                data-reveal="curtain"
                className="overflow-hidden photo-frame-zoom"
                style={{ backgroundColor: 'var(--bg)' }}
              >
                <img
                  src={founder.src}
                  alt={founder.alt}
                  width={800}
                  height={600}
                  loading="lazy"
                  className="w-full aspect-[4/3] object-cover object-top block"
                />
              </div>

              <div className="p-6 md:p-7 space-y-4">
                <div className="space-y-1">
                  <div className="font-mono-tech" style={{ color: 'var(--brass)' }}>
                    {founder.role}
                  </div>
                  <h3 className="font-display text-[clamp(1.85rem,3vw,2.45rem)] leading-[1.06] m-0">
                    {founder.name}
                  </h3>
                </div>

                <p
                  className="text-[15px] md:text-[15.5px] leading-[1.68] m-0"
                  style={{ color: 'var(--muted)' }}
                >
                  {founder.bio}
                </p>
              </div>
            </div>

            <div className="px-6 md:px-7 pb-6 pt-4 hairline-t flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {founder.credentials.slice(0, 2).map((cred) => (
                  <span
                    key={cred}
                    className="px-2.5 py-1 border font-mono-tech"
                    style={{
                      borderColor: 'var(--line-strong)',
                      backgroundColor: 'var(--bg)',
                      color: 'var(--ink)',
                    }}
                  >
                    {cred}
                  </span>
                ))}
              </div>
              <span
                className="inline-flex items-center gap-1.5 px-3 h-8 border font-mono-tech text-[10.5px]"
                style={{ borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
              >
                <span>Flip Stats</span>
                <RotateCw size={11} />
              </span>
            </div>
          </div>

          {/* BACK FACE: Full-Density Smoked Rafters Tale-of-the-Tape Fight Dossier (Zero Dead Space) */}
          <div
            className="fight-card-back border p-6 md:p-7 flex flex-col justify-between gap-5"
            style={{
              backgroundColor: '#13110F',
              borderColor: '#C9A66B',
              color: '#F4F1EA',
            }}
          >
            {/* Header Strip */}
            <div
              className="pb-3 border-b flex items-center justify-between font-mono-tech"
              style={{ borderColor: 'rgba(244, 241, 234, 0.14)' }}
            >
              <span className="inline-flex items-center gap-2" style={{ color: 'var(--accent-text)' }}>
                <img
                  src="/images/guts-logo.webp"
                  alt=""
                  width={20}
                  height={20}
                  className="w-5 h-5 rounded-full object-cover"
                />
                <span>TALE OF THE TAPE · {founder.index}</span>
              </span>
              <span
                className="inline-flex items-center gap-1.5 font-mono-tech"
                style={{ color: '#F4F1EA' }}
              >
                <span>CLICK TO RETURN</span>
                <RotateCw size={12} />
              </span>
            </div>

            {/* Name + 4-Cell Stat Matrix */}
            <div className="space-y-4">
              <div className="space-y-1">
                <div className="font-mono-tech" style={{ color: '#C9A66B' }}>
                  OFFICIAL CORNER DOSSIER · CHAMPA GALI
                </div>
                <h3 className="font-display text-[clamp(2rem,3.2vw,2.6rem)] leading-[1.02] m-0">
                  {founder.name}
                </h3>
              </div>

              {tale && (
                <div
                  className="grid grid-cols-2 sm:grid-cols-4 border-t border-l"
                  style={{ borderColor: 'rgba(244, 241, 234, 0.14)' }}
                >
                  {tale.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-3 border-r border-b"
                      style={{
                        borderColor: 'rgba(244, 241, 234, 0.14)',
                        backgroundColor: 'rgba(255, 255, 255, 0.025)',
                      }}
                    >
                      <div className="font-mono-tech text-[9.5px]" style={{ color: '#9A948C' }}>
                        {m.label}
                      </div>
                      <div
                        className="font-display text-[22px] leading-tight mt-0.5"
                        style={{ color: '#F4F1EA' }}
                      >
                        {m.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Official Records List */}
            {tale && (
              <dl
                className="m-0 divide-y border-t border-b text-[14px]"
                style={{ borderColor: 'rgba(244, 241, 234, 0.14)' }}
              >
                {[
                  { k: 'RECORD / STATUS', v: tale.record },
                  { k: 'DIVISION', v: tale.division },
                  { k: 'AFFILIATION', v: tale.affiliation },
                  { k: 'CORNER FOCUS', v: tale.focus },
                ].map((row) => (
                  <div
                    key={row.k}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-1"
                  >
                    <dt className="font-mono-tech" style={{ color: '#9A948C' }}>
                      {row.k}
                    </dt>
                    <dd className="m-0 font-medium" style={{ color: '#F4F1EA' }}>
                      {row.v}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {/* Corner Standards + Quote */}
            {tale && (
              <div className="space-y-3">
                <div className="font-mono-tech" style={{ color: '#C9A66B' }}>
                  FLOOR STANDARD &amp; CORNER NOTES
                </div>
                <ul className="m-0 p-0 list-none space-y-1.5 text-[13.5px] leading-[1.5]" style={{ color: '#D6D0C6' }}>
                  {tale.standards.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span className="font-mono-tech shrink-0" style={{ color: 'var(--accent-text)' }}>
                        /
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                <p
                  className="font-display italic text-[19px] leading-[1.28] m-0 pt-2 pl-3.5 border-l-2"
                  style={{ borderColor: '#B82929', color: '#F4F1EA' }}
                >
                  &ldquo;{tale.motto}&rdquo;
                </p>
              </div>
            )}

            {/* Bottom Verified Tags */}
            <div
              className="pt-3.5 border-t flex flex-wrap gap-1.5"
              style={{ borderColor: 'rgba(244, 241, 234, 0.14)' }}
            >
              {founder.credentials.map((cred) => (
                <span
                  key={cred}
                  className="px-2.5 py-1 border font-mono-tech text-[10px]"
                  style={{
                    borderColor: 'rgba(201, 166, 107, 0.45)',
                    color: '#C9A66B',
                  }}
                >
                  {cred}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function FounderSection() {
  const [activeCoachIdx, setActiveCoachIdx] = useState(0);
  const activeCoach = COACHES_ROSTER[activeCoachIdx];

  return (
    <section id="founder" className="py-20 md:py-28 hairline-b">
      <div className="guts-wrap space-y-16">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>08 / 10</span>
              <span>FOUNDERS &amp; COACHES</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              186 BPM · TILT &amp; FLIP FOR TALE OF THE TAPE
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* Section Lead */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 space-y-4">
            <div className="font-mono-tech" style={{ color: 'var(--brass)' }}>
              TWO CO-FOUNDERS · ONE FIGHT-FIRST FLOOR
            </div>
            <h2
              data-reveal="line"
              className="font-display text-[clamp(2.35rem,4.6vw,3.85rem)] leading-[1.02] m-0"
            >
              {FOUNDERS_HEADLINE}
            </h2>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <a
              href={CLUB_META.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono-tech no-underline hover:underline"
              style={{ color: 'var(--muted)' }}
            >
              <span>VERIFIED · GUTSFIGHTCLUB.COM</span>
              <ArrowUpRight size={13} strokeWidth={1.6} />
            </a>
          </div>
        </div>

        {/* Part 01: Interactive 3D Flippable Tale-of-the-Tape Co-Founder Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
          {FOUNDERS_DATA.map((founder, idx) => (
            <FlippableFounderCard
              key={founder.id}
              founder={founder}
              scrubY={idx === 0 ? 14 : -14}
            />
          ))}
        </div>

        {/* Part 02: Interactive Coaching Corner Roster */}
        <div className="pt-12 hairline-t space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <div className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
                COACHING ROSTER · WESTEND MARG
              </div>
              <h3 className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.05] m-0">
                Coaches who actually fight.
              </h3>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              SELECT CORNER TO INSPECT CREDENTIALS
            </div>
          </div>

          <div
            data-perspective-rise
            className="grid grid-cols-1 lg:grid-cols-12 border"
            style={{ borderColor: 'var(--line-strong)' }}
          >
            {/* Coach Selector Column */}
            <div
              className="lg:col-span-5 divide-y lg:border-r"
              style={{ borderColor: 'var(--line-strong)' }}
            >
              {COACHES_ROSTER.map((coach, idx) => {
                const selected = idx === activeCoachIdx;
                return (
                  <button
                    key={coach.id}
                    type="button"
                    onClick={() => setActiveCoachIdx(idx)}
                    aria-pressed={selected}
                    data-cursor="INSPECT COACH"
                    className="w-full text-left p-5 md:p-6 border-0 cursor-pointer transition-colors duration-150 flex flex-col gap-2"
                    style={{
                      backgroundColor: selected ? 'var(--ink)' : 'transparent',
                      color: selected ? 'var(--bg)' : 'var(--ink)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span
                        className="font-mono-tech"
                        style={{ color: selected ? 'var(--brass-on-light)' : 'var(--accent-text)' }}
                      >
                        {coach.index} · {coach.recordOrBadge}
                      </span>
                      <span className="font-mono-tech opacity-65">
                        {selected ? 'ACTIVE' : '→'}
                      </span>
                    </div>
                    <div className="font-display text-[26px] md:text-[29px] leading-[1.06]">
                      {coach.name}
                    </div>
                    <div
                      className="text-[13.5px]"
                      style={{
                        color: selected ? 'var(--bg)' : 'var(--muted)',
                        opacity: selected ? 0.75 : 1,
                      }}
                    >
                      {coach.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Coach Dossier */}
            <div
              className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-between gap-6"
              style={{ backgroundColor: 'var(--surface)' }}
            >
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 hairline-b">
                  <span className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
                    CORNER DOSSIER · {activeCoach.index}
                  </span>
                  <span className="font-mono-tech" style={{ color: 'var(--brass)' }}>
                    {activeCoach.recordOrBadge}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] leading-[1.05] m-0">
                    {activeCoach.name}
                  </h4>
                  <div className="text-[15px]" style={{ color: 'var(--muted)' }}>
                    {activeCoach.title}
                  </div>
                </div>

                <blockquote
                  className="m-0 pl-4 border-l-2 font-display italic text-[21px] md:text-[24px] leading-[1.3]"
                  style={{ borderColor: 'var(--accent)' }}
                >
                  &ldquo;{activeCoach.cornerPhilosophy}&rdquo;
                </blockquote>

                <div className="space-y-2.5 pt-2">
                  <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                    VERIFIED CREDENTIALS &amp; TRACK
                  </div>
                  <ul className="m-0 p-0 list-none space-y-2">
                    {activeCoach.credentials.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[14.5px] leading-[1.5]">
                        <span
                          className="font-mono-tech mt-0.5 shrink-0"
                          style={{ color: 'var(--accent-text)' }}
                        >
                          /
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 hairline-t flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {activeCoach.disciplines.map((disc) => (
                    <span
                      key={disc}
                      className="px-2.5 py-1 border font-mono-tech"
                      style={{
                        borderColor: 'var(--line-strong)',
                        backgroundColor: 'var(--bg)',
                      }}
                    >
                      {disc}
                    </span>
                  ))}
                </div>
                <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                  {activeCoach.sessions}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Part 03: Real 5.0★ Member Reviews from gutsfightclub.com */}
        <div className="pt-12 hairline-t space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                REAL MEMBERS · REAL WORDS (GUTSFIGHTCLUB.COM)
              </div>
              <h3 className="font-display text-[clamp(1.8rem,3.2vw,2.5rem)] leading-[1.06] m-0">
                What the mat says.
              </h3>
            </div>
            <div
              className="px-4 py-2 border flex items-center gap-3"
              style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
            >
              <span className="font-display text-[30px] leading-none">5.0</span>
              <div className="font-mono-tech leading-tight">
                <div style={{ color: 'var(--brass)' }}>★★★★★</div>
                <div style={{ color: 'var(--muted)' }}>RATED BY MEMBERS</div>
              </div>
            </div>
          </div>

          <div
            data-reveal="stagger-group"
            className="grid grid-cols-1 md:grid-cols-2 border-t border-l"
            style={{ borderColor: 'var(--line)' }}
          >
            {CLUB_VOICES.map((voice) => (
              <blockquote
                key={voice.author}
                data-reveal="stagger-item"
                className="m-0 p-6 md:p-7 border-r border-b flex flex-col justify-between gap-5"
                style={{ borderColor: 'var(--line)' }}
              >
                <p className="font-display italic text-[20px] md:text-[22px] leading-[1.3] m-0">
                  {voice.quote}
                </p>
                <footer className="flex flex-wrap items-center justify-between gap-2 font-mono-tech">
                  <span style={{ color: 'var(--ink)' }}>
                    {voice.author} · {voice.role}
                  </span>
                  <span style={{ color: 'var(--brass)' }}>{voice.rating}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
