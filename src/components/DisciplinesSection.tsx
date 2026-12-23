import { useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DISCIPLINES, type DisciplineProgram } from '../data/gutsData';
import { haptics } from '../utils/haptics';

interface DisciplinesSectionProps {
  onSelectDiscipline: (discipline: DisciplineProgram) => void;
}

interface StackedDisciplineCardProps {
  program: DisciplineProgram;
  idx: number;
  active: boolean;
  passed: boolean;
  cardRef: RefObject<HTMLElement | null>;
  onSelectDiscipline: (discipline: DisciplineProgram) => void;
}

const CIRCLE_CIRCUMFERENCE = 2 * Math.PI * 30;

function StackedDisciplineCard({
  program,
  idx,
  active,
  passed,
  cardRef,
  onSelectDiscipline,
}: StackedDisciplineCardProps) {
  const fillScale = passed ? 1 : active ? 0.65 : 0.08;

  return (
    <article
      ref={cardRef}
      id={`discipline-card-${program.id}`}
      data-card-index={idx}
      className="sticky border overflow-hidden top-[var(--stack-top-sm)] lg:top-[var(--stack-top-lg)]"
      style={
        {
          '--stack-top-sm': `${126 + idx * 14}px`,
          '--stack-top-lg': `${158 + idx * 20}px`,
          zIndex: idx + 1,
          borderColor: active ? 'var(--accent)' : 'var(--line-strong)',
          backgroundColor: idx % 2 === 1 ? 'var(--surface)' : 'var(--bg)',
          boxShadow: '0 22px 48px -28px rgba(0, 0, 0, 0.72)',
          transition: 'border-color 240ms ease',
        } as CSSProperties
      }
    >
      {/* Top Razor-Thin Horizontal Progress Bar (pure GPU transform, zero forced reflow) */}
      <div
        className="h-[2.5px] w-full overflow-hidden"
        style={{ backgroundColor: 'var(--line)' }}
      >
        <div
          aria-hidden="true"
          className="h-full w-full origin-left transition-transform duration-500 ease-out"
          style={{
            backgroundColor: 'var(--accent)',
            transform: `scaleX(${fillScale})`,
          }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left Editorial Spec Pane */}
        <div className="lg:col-span-7 p-6 sm:p-8 md:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 hairline-b font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>
                TRACK {program.index} / 04 · {program.subtitle}
              </span>
              <span style={{ color: 'var(--muted)' }}>{program.stamp}</span>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-[0.98] m-0">
                {program.name}
              </h3>
              <p
                className="text-[15.5px] md:text-[16.5px] leading-[1.62] m-0 max-w-[46ch]"
                style={{ color: 'var(--muted)' }}
              >
                {program.coachNote}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div className="p-3.5 border" style={{ borderColor: 'var(--line)' }}>
                <div className="font-mono-tech" style={{ color: 'var(--brass)' }}>
                  ROUND FORMAT
                </div>
                <div className="text-[14.5px] mt-1 font-medium">{program.roundFormat}</div>
              </div>
              <div className="p-3.5 border" style={{ borderColor: 'var(--line)' }}>
                <div className="font-mono-tech" style={{ color: 'var(--brass)' }}>
                  CORE FOCUS
                </div>
                <div className="text-[14px] mt-1" style={{ color: 'var(--muted)' }}>
                  {program.focusSummary}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 hairline-t">
            <div className="flex items-center gap-3">
              <span className="font-mono-tech text-[10px]" style={{ color: 'var(--muted)' }}>
                TRACK {program.index}
              </span>
              <div
                className="flex-1 h-[2px] overflow-hidden"
                style={{ backgroundColor: 'var(--line)' }}
              >
                <div
                  aria-hidden="true"
                  className="h-full w-full origin-left transition-transform duration-500 ease-out"
                  style={{
                    backgroundColor: 'var(--accent)',
                    transform: `scaleX(${fillScale})`,
                  }}
                />
              </div>
              <span
                className="font-mono-tech text-[10px]"
                style={{ color: active || passed ? 'var(--accent-text)' : 'var(--muted)' }}
              >
                {passed ? '100%' : active ? 'ACTIVE' : 'QUEUED'}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                {program.scheduleSlots[0]}
              </div>
              <button
                type="button"
                data-cursor="OPEN SYLLABUS"
                onClick={() => onSelectDiscipline(program)}
                className="btn-primary"
              >
                <span>Open full syllabus</span>
                <ArrowUpRight size={14} strokeWidth={1.7} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Archival Photo Pane */}
        <div className="lg:col-span-5 border-t lg:border-t-0 lg:border-l border-[var(--line)] overflow-hidden photo-frame-zoom">
          <img
            src={program.src}
            alt={program.alt}
            width={720}
            height={540}
            loading="lazy"
            className="w-full h-full min-h-[260px] lg:min-h-[420px] object-cover block"
          />
        </div>
      </div>
    </article>
  );
}

/**
 * Chapter 05 · Disciplines — Sticky Stacking Editorial Card Deck.
 * Driven strictly by IntersectionObserver + GPU CSS transitions (eliminates 1,816 ms
 * of motion/react useScroll forced reflows on initial load and scroll).
 */
export function DisciplinesSection({ onSelectDiscipline }: DisciplinesSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const cardRef0 = useRef<HTMLElement | null>(null);
  const cardRef1 = useRef<HTMLElement | null>(null);
  const cardRef2 = useRef<HTMLElement | null>(null);
  const cardRef3 = useRef<HTMLElement | null>(null);
  const cardRefs = [cardRef0, cardRef1, cardRef2, cardRef3];

  useEffect(() => {
    const nodes = cardRefs.map((r) => r.current).filter((el): el is HTMLElement => Boolean(el));
    if (!nodes.length) return;

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const idx = Number((entry.target as HTMLElement).dataset.cardIndex);
          if (Number.isFinite(idx)) setActiveIdx(idx);
        });
      },
      { rootMargin: '-28% 0px -45% 0px', threshold: 0.1 },
    );

    nodes.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const jumpToCard = (idx: number) => {
    const el = cardRefs[idx]?.current;
    if (!el) return;
    haptics.tick();
    setActiveIdx(idx);
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const masterProgress = (activeIdx + 1) / DISCIPLINES.length;

  return (
    <section id="disciplines" className="py-20 md:py-28 hairline-b">
      <div className="guts-wrap space-y-10">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>05 / 10</span>
              <span>DISCIPLINES · STACKING DECK</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              160 BPM · 4 CORE TRACKS · CHAMPA GALI FLOOR
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* Headline Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <h2
              data-reveal="line"
              className="font-display text-[clamp(2.4rem,4.8vw,4.1rem)] leading-[0.98] m-0"
            >
              Selected disciplines.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p
              data-reveal="line"
              className="text-[16px] leading-[1.6] m-0"
              style={{ color: 'var(--muted)' }}
            >
              Four core combat tracks coached live at 276 Westend Marg, Champa Gali—Pure Boxing,
              Mixed Martial Arts, Muay Thai &amp; Kickboxing, and 1-on-1 Fight Camp conditioning for
              South Delhi beginners and competitors.
            </p>
          </div>
        </div>

        {/* Sticky Horizontal Progress Console (zero-reflow CSS transitions) */}
        <div
          className="sticky top-[56px] lg:top-[62px] z-20 border"
          style={{
            borderColor: 'var(--line-strong)',
            backgroundColor: 'var(--hud-bg)',
          }}
        >
          {/* Master Full-Width Horizontal Progress Bar */}
          <div
            className="h-[3px] w-full overflow-hidden"
            style={{ backgroundColor: 'var(--line)' }}
          >
            <div
              aria-hidden="true"
              className="h-full w-full origin-left transition-transform duration-500 ease-out"
              style={{
                backgroundColor: 'var(--accent)',
                transform: `scaleX(${masterProgress})`,
              }}
            />
          </div>

          <div className="grid grid-cols-4">
            {DISCIPLINES.map((program, idx) => {
              const isPassed = idx < activeIdx;
              const isCurrent = idx === activeIdx;
              const ringFraction = isPassed ? 1 : isCurrent ? 0.72 : 0.14;
              const dashOffset = CIRCLE_CIRCUMFERENCE * (1 - ringFraction);

              return (
                <button
                  key={program.id}
                  type="button"
                  onClick={() => jumpToCard(idx)}
                  data-cursor={`TRACK ${program.index}`}
                  className="mobile-press group relative text-left p-2 sm:p-4 border-0 border-r last:border-r-0 bg-transparent cursor-pointer flex flex-col justify-between gap-2 sm:gap-3 transition-colors duration-150"
                  style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
                >
                  <div className="flex items-center justify-between gap-1.5 sm:gap-2.5">
                    <div className="min-w-0">
                      <div
                        className="font-mono-tech text-[9px] sm:text-[10px]"
                        style={{ color: isCurrent || isPassed ? 'var(--accent-text)' : 'var(--muted)' }}
                      >
                        <span>{program.index}</span>
                        <span className="hidden sm:inline"> · {program.subtitle}</span>
                      </div>
                      <div className="font-display text-[13.5px] sm:text-[21px] leading-tight truncate mt-0.5">
                        {program.name}
                      </div>
                    </div>

                    <svg
                      width="40"
                      height="40"
                      viewBox="0 0 100 100"
                      aria-hidden="true"
                      className="w-6 h-6 sm:w-10 sm:h-10 shrink-0"
                      style={{ transform: 'rotate(-90deg)' }}
                    >
                      <circle
                        cx="50"
                        cy="50"
                        r="30"
                        fill="none"
                        stroke="rgba(244, 241, 234, 0.16)"
                        strokeWidth="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="30"
                        fill="none"
                        stroke="#B82929"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={CIRCLE_CIRCUMFERENCE}
                        strokeDashoffset={dashOffset}
                        style={{ transition: 'stroke-dashoffset 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                      />
                    </svg>
                  </div>

                  <div
                    className="h-[2px] w-full overflow-hidden"
                    style={{ backgroundColor: 'var(--line)' }}
                  >
                    <div
                      aria-hidden="true"
                      className="h-full w-full origin-left transition-transform duration-450 ease-out"
                      style={{
                        backgroundColor: isCurrent || isPassed ? 'var(--accent)' : 'var(--line-strong)',
                        transform: `scaleX(${ringFraction})`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sticky Stacking Card Deck */}
        <div className="space-y-7 lg:space-y-10 pb-8">
          {DISCIPLINES.map((program, idx) => (
            <StackedDisciplineCard
              key={program.id}
              program={program}
              idx={idx}
              active={idx === activeIdx}
              passed={idx < activeIdx}
              cardRef={cardRefs[idx]}
              onSelectDiscipline={onSelectDiscipline}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
