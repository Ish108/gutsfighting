import { useEffect, useRef, useState } from 'react';
import { METHOD_LAYERS } from '../data/gutsData';
import { haptics } from '../utils/haptics';
import { AsciiXrayFrame } from './AsciiXrayFrame';

const LAYER_DRILLS: Record<string, { drill: string; faultFixed: string; rounds: string }> = {
  '01': {
    rounds: '3 × 3 MIN',
    drill: 'Mirrorless line-stepping, weight transfers & pivot resets on canvas',
    faultFixed: 'Crossing feet or over-committing weight past the lead knee',
  },
  '02': {
    rounds: '4 × 3 MIN',
    drill: 'Live slip-parry, tight shell absorption & pocket composure rounds',
    faultFixed: 'Pulling straight back with chin lifted under jab pressure',
  },
  '03': {
    rounds: '5 × 3 MIN',
    drill: 'Crisp coach focus mitts, hip-turn combinations & heavy leather cadence',
    faultFixed: 'Arm-punching without hip rotation or dropping the non-punching hand',
  },
  '04': {
    rounds: '4 × 5 MIN',
    drill: 'Cage wall-wrestling underhook battles, frames & positional escapes',
    faultFixed: 'Losing head position or conceding flat shoulders against the wall',
  },
};

/**
 * Chapter 03 · Method — Desktop-Pinned Horizontal Cinema Filmstrip (GSAP MatchMedia).
 * Scrubs horizontally across all 4 combat layers with a live progress rail,
 * counter-moving giant watermarks, and ASCII X-Ray hover lenses.
 */
export function MethodSection() {
  const mobileScrollerRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lastMobileIdxRef = useRef(0);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  // Mobile-only horizontal snap-scroll telemetry (zero setState on every frame; fires discrete state + haptic only on slide change)
  useEffect(() => {
    const scroller = mobileScrollerRef.current;
    if (!scroller) return;

    const mq = window.matchMedia('(max-width: 1023px)');

    const onScroll = () => {
      if (!mq.matches) return;
      const maxScroll = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
      const ratio = Math.min(1, Math.max(0, scroller.scrollLeft / maxScroll));
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${(0.25 + ratio * 0.75).toFixed(4)})`;
      }
      const idx = Math.min(
        METHOD_LAYERS.length - 1,
        Math.round(ratio * (METHOD_LAYERS.length - 1)),
      );
      if (idx !== lastMobileIdxRef.current) {
        lastMobileIdxRef.current = idx;
        setActiveLayerIdx(idx);
        haptics.snap();
      }
    };

    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', onScroll);
  }, []);

  const jumpToMobileLayer = (idx: number) => {
    const scroller = mobileScrollerRef.current;
    if (!scroller) return;
    const cards = scroller.querySelectorAll<HTMLElement>('[data-method-card]');
    const target = cards[idx];
    if (!target) return;
    haptics.tick();
    target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <section
      id="method"
      className="hairline-b overflow-x-clip"
      style={{ backgroundColor: '#11100F', color: '#F4F1EA' }}
    >
      <div
        data-method-pin
        className="py-16 lg:py-10 lg:min-h-[calc(100vh-56px)] flex flex-col justify-between gap-8"
      >
        {/* Top Bar & Scrubbed Horizontal Progress Rail */}
        <div className="guts-wrap space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3 font-mono-tech">
                <span style={{ color: 'var(--accent-text)' }}>03 / 10</span>
                <span className="hidden lg:inline">METHOD · PINNED FILMSTRIP</span>
                <span className="lg:hidden">METHOD · SWIPE FILMSTRIP</span>
              </div>
              <div className="font-mono-tech" style={{ color: '#9A948C' }}>
                <span className="hidden lg:inline">134 BPM · SCROLL TO SCRUB 4 COMBAT LAYERS →</span>
                <span className="lg:hidden">
                  LAYER 0{activeLayerIdx + 1} / 04 · SWIPE →
                </span>
              </div>
            </div>

            {/* Scrubbed Progress Track */}
            <div
              className="relative h-[2px] w-full overflow-hidden"
              style={{ backgroundColor: 'rgba(244, 241, 234, 0.14)' }}
            >
              <div
                ref={progressBarRef}
                data-method-progress
                aria-hidden="true"
                className="h-full w-full origin-left will-change-transform"
                style={{ backgroundColor: '#B82929', transform: 'scaleX(0.25)' }}
              />
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2
              data-reveal="line"
              className="font-display text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[0.98] m-0"
              style={{ color: '#F4F1EA' }}
            >
              A fighter is built in four layers.
            </h2>
            <p className="text-[14.5px] leading-[1.55] m-0 max-w-[46ch]" style={{ color: '#9A948C' }}>
              We teach stance and guard before speed or power—never rushing beginners into live
              sparring.{' '}
              <span className="hidden lg:inline">
                Scroll steadily through all four mechanical layers taught on our Saket floor.
              </span>
              <span className="lg:hidden">
                Swipe horizontally across all four mechanical layers taught on our Saket floor.
              </span>
            </p>
          </div>
        </div>

        {/* Horizontal Snap Filmstrip on Mobile (< 1024px) / GSAP Pinned Horizontal Track on Desktop */}
        <div
          ref={mobileScrollerRef}
          className="w-full overflow-x-auto lg:overflow-visible snap-x snap-mandatory lg:snap-none no-scrollbar px-[clamp(18px,3.6vw,48px)]"
        >
          <div
            data-method-track
            className="flex flex-row gap-4 sm:gap-6 lg:gap-8 will-change-transform"
          >
            {METHOD_LAYERS.map((layer) => {
              const detail = LAYER_DRILLS[layer.code];
              return (
                <article
                  key={layer.code}
                  data-method-card
                  className="w-[86vw] sm:w-[76vw] lg:w-[60vw] xl:w-[52vw] snap-center shrink-0 border grid grid-cols-1 md:grid-cols-12 overflow-hidden"
                  style={{
                    borderColor: 'rgba(244, 241, 234, 0.16)',
                    backgroundColor: '#171513',
                  }}
                >
                  {/* Photo Pane with ASCII X-Ray Lens */}
                  <div className="md:col-span-6 relative border-b md:border-b-0 md:border-r border-[rgba(244,241,234,0.12)]">
                    <AsciiXrayFrame
                      stamp={layer.stamp}
                      readout={`LAYER ${layer.code} · ${detail.rounds}`}
                      cursorLabel={`SCAN LAYER ${layer.code}`}
                      className="h-full"
                    >
                      <img
                        src={layer.src}
                        alt={layer.alt}
                        width={640}
                        height={800}
                        loading="lazy"
                        className="w-full h-full min-h-[280px] md:min-h-[380px] lg:max-h-[56vh] object-cover block"
                      />
                    </AsciiXrayFrame>
                    <span
                      className="pointer-events-none absolute top-3 left-3 px-2.5 py-1 font-mono-tech"
                      style={{ backgroundColor: 'rgba(14, 13, 12, 0.85)', color: '#B08D57' }}
                    >
                      LAYER {layer.code} / 04
                    </span>
                  </div>

                  {/* Editorial Specs Pane */}
                  <div className="md:col-span-6 p-6 md:p-7 flex flex-col justify-between gap-6 relative">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none select-none font-display text-[108px] leading-none absolute right-4 top-2 opacity-[0.06]"
                    >
                      {layer.code}
                    </div>

                    <div className="space-y-4 relative z-10">
                      <div className="flex items-center justify-between font-mono-tech">
                        <span style={{ color: 'var(--accent-text)' }}>{layer.cue}</span>
                        <span style={{ color: '#9A948C' }}>{detail.rounds}</span>
                      </div>

                      <h3 className="font-display text-[clamp(2rem,3vw,2.75rem)] leading-[1.02] m-0">
                        {layer.title}
                      </h3>

                      <p
                        className="text-[15px] leading-[1.65] m-0"
                        style={{ color: '#C8C1B6' }}
                      >
                        {layer.description}
                      </p>
                    </div>

                    <div
                      className="pt-5 border-t space-y-3 relative z-10"
                      style={{ borderColor: 'rgba(244, 241, 234, 0.14)' }}
                    >
                      <div>
                        <div className="font-mono-tech" style={{ color: '#B08D57' }}>
                          FLOOR DRILL
                        </div>
                        <div className="text-[13.5px] leading-[1.5] mt-1" style={{ color: '#F4F1EA' }}>
                          {detail.drill}
                        </div>
                      </div>
                      <div>
                        <div className="font-mono-tech" style={{ color: '#9A948C' }}>
                          FAULT ELIMINATED
                        </div>
                        <div className="text-[13.5px] leading-[1.5] mt-1" style={{ color: '#9A948C' }}>
                          {detail.faultFixed}
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Mobile Interactive Snap Pill Scrubber */}
        <div className="guts-wrap flex lg:hidden items-center justify-between gap-2">
          {METHOD_LAYERS.map((layer, idx) => {
            const active = idx === activeLayerIdx;
            return (
              <button
                key={layer.code}
                type="button"
                onClick={() => jumpToMobileLayer(idx)}
                aria-current={active ? 'step' : undefined}
                className="mobile-press flex-1 h-10 border font-mono-tech text-[10px] cursor-pointer transition-colors duration-150"
                style={{
                  borderColor: active ? '#B82929' : 'rgba(244, 241, 234, 0.16)',
                  backgroundColor: active ? 'rgba(184, 41, 41, 0.18)' : '#171513',
                  color: active ? '#F4F1EA' : '#9A948C',
                }}
              >
                {layer.code} · {layer.title.split(' ')[0].toUpperCase()}
              </button>
            );
          })}
        </div>

        {/* Bottom Layer Legend (Desktop) */}
        <div className="guts-wrap hidden lg:flex items-center justify-between font-mono-tech" style={{ color: '#9A948C' }}>
          <span>01 STANCE &amp; BALANCE</span>
          <span>02 DEFENSE &amp; GUARD</span>
          <span>03 PRECISION STRIKING</span>
          <span>04 CLINCH &amp; GROUND</span>
        </div>
      </div>
    </section>
  );
}
