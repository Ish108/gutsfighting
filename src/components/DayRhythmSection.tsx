import { useRef, useState } from 'react';
import { DAY_SLOTS } from '../data/gutsData';

const MOOD_TAGS = [
  'DAWN LIGHT · QUIET FLOOR',
  'MORNING TECHNICAL · MITT WORK',
  'AFTERNOON FUNDAMENTALS',
  'EVENING PEAK · LIVE ROUNDS',
  'NIGHT BELL · OPEN MAT',
] as const;

export function DayRhythmSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const current = DAY_SLOTS[activeIdx];
  const progressPct = (activeIdx / (DAY_SLOTS.length - 1)) * 100;

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (DAY_SLOTS.length - 1));
    setActiveIdx(idx);
  };

  return (
    <section id="schedule" className="py-20 md:py-28 hairline-b">
      <div className="guts-wrap space-y-10">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>06 / 10</span>
              <span>A DAY AT GUTS</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              172 BPM · 06:30 → 21:30 IST
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* Headline Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2
            data-reveal="line"
            className="font-display text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.0] m-0"
          >
            A day at Guts, measured.
          </h2>
          <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
            DRAG TIMELINE OR SELECT A BELL · MON – SAT
          </div>
        </div>

        {/* Draggable Horizontal Clock Scrubber Bar */}
        <div
          className="p-5 border space-y-3"
          style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
        >
          <div className="flex items-center justify-between font-mono-tech">
            <span style={{ color: 'var(--accent-text)' }}>
              {current.time} IST · {current.bpm} BPM
            </span>
            <span style={{ color: 'var(--muted)' }}>{MOOD_TAGS[activeIdx]}</span>
          </div>

          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Scrub daily training schedule from 06:30 to 20:30"
            aria-valuemin={0}
            aria-valuemax={DAY_SLOTS.length - 1}
            aria-valuenow={activeIdx}
            aria-valuetext={`${current.time} IST — ${current.title}`}
            data-cursor="SCRUB DAY"
            onPointerDown={(e) => {
              draggingRef.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={() => {
              draggingRef.current = false;
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                setActiveIdx((i) => Math.min(DAY_SLOTS.length - 1, i + 1));
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              }
            }}
            className="relative py-4 cursor-ew-resize select-none touch-none"
          >
            {/* Base track */}
            <div className="h-[2px] w-full" style={{ backgroundColor: 'var(--line-strong)' }} />
            {/* Active fill */}
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[2px] origin-left transition-transform duration-200 pointer-events-none"
              style={{
                width: '100%',
                backgroundColor: 'var(--accent)',
                transform: `scaleX(${progressPct / 100})`,
              }}
            />
            {/* Tick nodes */}
            {DAY_SLOTS.map((slot, idx) => {
              const leftPct = (idx / (DAY_SLOTS.length - 1)) * 100;
              const passed = idx <= activeIdx;
              const isCurrent = idx === activeIdx;
              return (
                <span
                  key={slot.time}
                  aria-hidden="true"
                  className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-transform duration-150 pointer-events-none"
                  style={{
                    left: `${leftPct}%`,
                    width: isCurrent ? '14px' : '8px',
                    height: isCurrent ? '14px' : '8px',
                    backgroundColor: isCurrent
                      ? 'var(--accent)'
                      : passed
                        ? 'var(--ink)'
                        : 'var(--bg)',
                    border: '1.5px solid var(--ink)',
                  }}
                />
              );
            })}
          </div>

          <div className="flex justify-between font-mono-tech" style={{ color: 'var(--muted)' }}>
            {DAY_SLOTS.map((slot, idx) => (
              <button
                key={slot.time}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className="bg-transparent border-0 p-0 cursor-pointer font-mono-tech"
                style={{ color: idx === activeIdx ? 'var(--ink)' : 'var(--muted)' }}
              >
                {slot.time}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Time-of-Day Grid */}
        <div
          className="grid grid-cols-1 lg:grid-cols-12 border"
          style={{ borderColor: 'var(--line-strong)' }}
        >
          {/* Left Timestamps List */}
          <div className="lg:col-span-5 divide-y" style={{ borderColor: 'var(--line)' }}>
            {DAY_SLOTS.map((slot, idx) => {
              const active = idx === activeIdx;
              return (
                <button
                  key={slot.time}
                  type="button"
                  data-cursor={`${slot.time} IST`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onFocus={() => setActiveIdx(idx)}
                  onClick={() => setActiveIdx(idx)}
                  aria-pressed={active}
                  className="w-full px-5 md:px-6 py-5 text-left border-0 cursor-pointer transition-colors duration-150 flex items-start justify-between gap-4"
                  style={{
                    backgroundColor: active ? 'var(--ink)' : 'var(--bg)',
                    color: active ? 'var(--bg)' : 'var(--ink)',
                  }}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-[28px] leading-none tabular-nums">
                        {slot.time}
                      </span>
                      <span
                        className="font-mono-tech"
                        style={{ color: active ? 'var(--brass-on-light)' : 'var(--accent-text)' }}
                      >
                        {slot.bpm} BPM
                      </span>
                    </div>
                    <div className="text-[14.5px] leading-[1.45] opacity-85">{slot.focus}</div>
                  </div>

                  <span className="font-mono-tech opacity-60 shrink-0 pt-1">0{idx + 1}</span>
                </button>
              );
            })}
          </div>

          {/* Right Live Ambient Frame + Telemetry */}
          <div
            className="lg:col-span-7 p-5 md:p-8 flex flex-col justify-between gap-6 border-t lg:border-t-0 lg:border-l"
            style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>
                {current.time} IST · {current.bpm} BPM
              </span>
              <span style={{ color: 'var(--muted)' }}>{current.stamp}</span>
            </div>

            <div
              className="overflow-hidden border"
              style={{ borderColor: 'var(--line)', backgroundColor: 'var(--bg)' }}
            >
              <img
                key={current.time}
                src={current.src}
                alt={current.alt}
                width={960}
                height={600}
                loading="lazy"
                className="w-full aspect-[16/10] object-cover block hero-frame-swap"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end pt-2 hairline-t">
              <div className="sm:col-span-8 space-y-1">
                <h3 className="font-display text-[28px] leading-[1.1] m-0">{current.title}</h3>
                <p className="text-[15px] m-0" style={{ color: 'var(--muted)' }}>
                  {current.floorNote}
                </p>
              </div>
              <div
                className="sm:col-span-4 sm:text-right font-mono-tech"
                style={{ color: 'var(--brass)' }}
              >
                SAKET MAIN FLOOR
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
