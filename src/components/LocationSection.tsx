import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { CLUB_META, LOCATION_METRICS } from '../data/gutsData';
import { haptics } from '../utils/haptics';
import { OdometerValue } from './OdometerValue';

interface CirclePalette {
  bg: string;
  surface: string;
  ink: string;
  numeral: string;
  muted: string;
  line: string;
  ring: string;
}

const ZONE_PALETTES: CirclePalette[] = [
  {
    // 04 MIN · Oxblood Crimson Spotlight
    bg: '#B82929',
    surface: '#A32020',
    ink: '#F4F1EA',
    numeral: '#F4F1EA',
    muted: 'rgba(244, 241, 234, 0.82)',
    line: 'rgba(244, 241, 234, 0.28)',
    ring: '#F4F1EA',
  },
  {
    // 08 MIN · Unbleached Ring Canvas Spotlight
    bg: '#F4F1EA',
    surface: '#EBE6DC',
    ink: '#11100F',
    numeral: '#B82929',
    muted: 'rgba(17, 16, 15, 0.72)',
    line: 'rgba(17, 16, 15, 0.22)',
    ring: '#B82929',
  },
  {
    // 12 MIN · Aged Ring Brass Spotlight
    bg: '#C9A66B',
    surface: '#BA965A',
    ink: '#11100F',
    numeral: '#11100F',
    muted: 'rgba(17, 16, 15, 0.76)',
    line: 'rgba(17, 16, 15, 0.24)',
    ring: '#F4F1EA',
  },
  {
    // 15 MIN · Deep Oxblood & Gold Spotlight
    bg: '#7A1616',
    surface: '#661111',
    ink: '#F4F1EA',
    numeral: '#E8D4A2',
    muted: 'rgba(244, 241, 234, 0.78)',
    line: 'rgba(232, 212, 162, 0.32)',
    ring: '#E8D4A2',
  },
];

function LocationGridContent({
  inverted = false,
  palette,
  onSelectZone,
}: {
  inverted?: boolean;
  palette?: CirclePalette;
  onSelectZone?: (idx: number, el?: HTMLElement | null) => void;
}) {
  return (
    <div className="guts-wrap space-y-12">
      {/* Chapter Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 font-mono-tech">
            <span style={{ color: inverted ? palette?.numeral : 'var(--accent-text)' }}>04 / 10</span>
            <span style={{ color: inverted ? palette?.ink : 'var(--ink)' }}>LOCATION</span>
          </div>
          <div
            className="font-mono-tech"
            style={{ color: inverted ? palette?.muted : 'var(--muted)' }}
          >
            148 BPM · SAKET ACCESSIBILITY MATRIX
          </div>
        </div>
        <div
          data-reveal={inverted ? undefined : 'hairline'}
          className="h-px w-full"
          style={{ backgroundColor: inverted ? palette?.line : 'var(--line)' }}
        />
      </div>

      {/* Headline */}
      <div className="max-w-[760px] space-y-4">
        <h2
          data-reveal={inverted ? undefined : 'line'}
          className="font-display text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.0] m-0"
          style={{ color: inverted ? palette?.ink : 'var(--ink)' }}
        >
          Raw grit, minutes from South Delhi.
        </h2>
      </div>

      {/* 4-Column Odometer Metric Grid */}
      <div
        data-reveal={inverted ? undefined : 'stagger-group'}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l"
        style={{ borderColor: inverted ? palette?.line : 'var(--line-strong)' }}
      >
        {LOCATION_METRICS.map((metric, idx) => {
          const cardContent = (
            <>
              {inverted ? (
                <div
                  className="font-display text-[clamp(3.2rem,5.5vw,4.6rem)] leading-none tabular-nums"
                  style={{ color: palette?.numeral }}
                >
                  {String(metric.minutes).padStart(2, '0')}
                  <span className="font-mono-tech text-[12px] ml-1.5 align-baseline opacity-80">
                    {metric.suffix}
                  </span>
                </div>
              ) : (
                <OdometerValue
                  target={metric.minutes}
                  padZero
                  unit={metric.suffix}
                  className="font-display text-[clamp(3.2rem,5.5vw,4.6rem)] leading-none"
                />
              )}
              <div
                className="space-y-1.5 pt-4 border-t"
                style={{ borderColor: inverted ? palette?.line : 'var(--line)' }}
              >
                <div
                  className="text-[15.5px] font-medium leading-[1.35]"
                  style={{ color: inverted ? palette?.ink : 'var(--ink)' }}
                >
                  {metric.landmark}
                </div>
                <div
                  className="font-mono-tech"
                  style={{ color: inverted ? palette?.muted : 'var(--muted)' }}
                >
                  {metric.detail}
                </div>
              </div>
            </>
          );

          if (inverted) {
            return (
              <div
                key={metric.landmark}
                className="p-6 md:p-8 text-left border-0 border-r border-b flex flex-col justify-between gap-6"
                style={{
                  borderColor: palette?.line,
                  backgroundColor: palette?.surface,
                  color: palette?.ink,
                }}
              >
                {cardContent}
              </div>
            );
          }

          return (
            <button
              key={metric.landmark}
              data-reveal="stagger-item"
              type="button"
              onClick={(e) => onSelectZone?.(idx, e.currentTarget)}
              onFocus={(e) => onSelectZone?.(idx, e.currentTarget)}
              className="mobile-press p-6 md:p-8 text-left border-0 border-r border-b flex flex-col justify-between gap-6 cursor-pointer"
              style={{
                borderColor: 'var(--line-strong)',
                backgroundColor: 'var(--surface)',
                color: 'var(--ink)',
              }}
            >
              {cardContent}
            </button>
          );
        })}
      </div>

      {/* Footer Coordinate Note */}
      <div
        data-reveal={inverted ? undefined : 'line'}
        className="pt-2 flex flex-col md:flex-row md:items-baseline justify-between gap-3"
      >
        <div
          className="font-mono-tech"
          style={{ color: inverted ? palette?.numeral : 'var(--accent)' }}
        >
          {CLUB_META.coordinates} · {CLUB_META.addressShort}
        </div>
        <p
          className="font-display italic text-[21px] md:text-[24px] m-0"
          style={{ color: inverted ? palette?.ink : 'var(--muted)' }}
        >
          &ldquo;Close enough to train before work. Far enough from commercial fitness
          noise.&rdquo;
        </p>
      </div>
    </div>
  );
}

/**
 * Chapter 04 · Location — Features Hero-style Big Colour-Changing Circular Spotlights.
 * Spring-damped primary (320px) & secondary trailing (210px) circles track the cursor via
 * direct DOM CSS custom properties (ZERO React setState on mousemove) and shift colour
 * seamlessly across the 4 South Delhi accessibility zones.
 */
export function LocationSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spotLayerRef = useRef<HTMLDivElement | null>(null);
  const primaryRingRef = useRef<HTMLDivElement | null>(null);
  const trailCircleRef = useRef<HTMLDivElement | null>(null);

  const [zoneIdx, setZoneIdx] = useState(0);
  const activeZoneRef = useRef(0);
  const touchHoldTimerRef = useRef(0);
  const spotStateRef = useRef({
    x: 0,
    y: 0,
    tx: 0,
    ty: 0,
    r: 0,
    trailR: 0,
    inside: false,
  });

  useEffect(() => {
    return () => {
      window.clearTimeout(touchHoldTimerRef.current);
    };
  }, []);

  const applySpotDom = () => {
    const spotLayer = spotLayerRef.current;
    const primaryRing = primaryRingRef.current;
    const trailCircle = trailCircleRef.current;
    if (!spotLayer || !primaryRing || !trailCircle) return;
    const state = spotStateRef.current;
    spotLayer.style.clipPath = `circle(${state.r.toFixed(1)}px at ${state.x.toFixed(1)}px ${state.y.toFixed(1)}px)`;
    primaryRing.style.transform = `translate3d(${state.x.toFixed(1)}px, ${state.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(state.r / 160).toFixed(3)})`;
    primaryRing.style.opacity = state.r > 6 ? '0.85' : '0';

    trailCircle.style.transform = `translate3d(${state.tx.toFixed(1)}px, ${state.ty.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(state.trailR / 105).toFixed(3)})`;
    trailCircle.style.opacity = state.trailR > 4 ? '0.45' : '0';
  };

  const bloomAt = (x: number, y: number, idx?: number, radius = 160, holdMs = 0) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (typeof idx === 'number' && idx !== activeZoneRef.current) {
      activeZoneRef.current = idx;
      setZoneIdx(idx);
    }
    const state = spotStateRef.current;
    window.clearTimeout(touchHoldTimerRef.current);
    if (!state.inside) {
      state.inside = true;
      state.x = x;
      state.y = y;
      state.tx = x;
      state.ty = y;
      gsap.to(state, { r: radius, duration: 0.45, ease: 'power3.out', overwrite: 'auto', onUpdate: applySpotDom });
      gsap.to(state, { trailR: Math.round(radius * 0.66), duration: 0.6, ease: 'power3.out', overwrite: 'auto', onUpdate: applySpotDom });
    } else {
      gsap.to(state, { x, y, r: radius, duration: 0.25, ease: 'power3.out', overwrite: 'auto', onUpdate: applySpotDom });
      gsap.to(state, { tx: x, ty: y, trailR: Math.round(radius * 0.66), duration: 0.5, ease: 'power3.out', overwrite: 'auto', onUpdate: applySpotDom });
    }
    if (holdMs > 0) {
      touchHoldTimerRef.current = window.setTimeout(() => {
        state.inside = false;
        gsap.to(state, { r: 0, trailR: 0, duration: 0.45, ease: 'power3.out', overwrite: 'auto', onUpdate: applySpotDom });
      }, holdMs);
    }
  };

  const handleSelectZone = (idx: number, el?: HTMLElement | null) => {
    activeZoneRef.current = idx;
    setZoneIdx(idx);
    haptics.tap();
    const section = sectionRef.current;
    if (!section || !el) return;
    const sRect = section.getBoundingClientRect();
    const cRect = el.getBoundingClientRect();
    const cx = cRect.left - sRect.left + cRect.width * 0.5;
    const cy = cRect.top - sRect.top + cRect.height * 0.5;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    bloomAt(cx, cy, idx, isCoarse ? 145 : 160, isCoarse ? 2200 : 0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const section = sectionRef.current;
    if (!section) return;

    const rect = section.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const norm = e.pointerType === 'touch'
      ? Math.min(0.999, Math.max(0, y / Math.max(1, rect.height)))
      : Math.min(0.999, Math.max(0, x / Math.max(1, rect.width)));
    const nextZone = Math.floor(norm * ZONE_PALETTES.length);
    bloomAt(x, y, nextZone, e.pointerType === 'touch' ? 140 : 160, e.pointerType === 'touch' ? 1800 : 0);
  };

  const handlePointerLeave = () => {
    const state = spotStateRef.current;
    state.inside = false;
    gsap.to(state, { r: 0, trailR: 0, duration: 0.4, ease: 'power3.out', overwrite: 'auto', onUpdate: applySpotDom });
  };

  const palette = ZONE_PALETTES[zoneIdx];
  const trailPalette = ZONE_PALETTES[(zoneIdx + 1) % ZONE_PALETTES.length];

  return (
    <section
      ref={sectionRef}
      id="location"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative py-20 md:py-28 hairline-b overflow-hidden touch-pan-y"
    >
      {/* Mobile-only interactive spotlight cue */}
      <div className="guts-wrap mb-4 md:hidden">
        <span
          className="inline-flex items-center gap-2 px-2.5 py-1 border font-mono-tech text-[10px]"
          style={{ borderColor: 'var(--line-strong)', color: 'var(--brass)', backgroundColor: 'var(--surface)' }}
        >
          <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ backgroundColor: palette.bg }} />
          TAP OR SWEEP ANY ZONE FOR SPOTLIGHT
        </span>
      </div>

      {/* Base Darkroom Layer */}
      <LocationGridContent onSelectZone={handleSelectZone} />

      {/* Trailing Secondary Harmonic Colour Circle */}
      <div
        ref={trailCircleRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-10 w-[210px] h-[210px] rounded-full border-2 will-change-transform"
        style={{
          opacity: 0,
          borderColor: trailPalette.bg,
          backgroundColor: `${trailPalette.bg}22`,
          transition: 'border-color 360ms ease, background-color 360ms ease',
        }}
      />

      {/* Hero-Style Big Colour-Inversion Circular Spotlight Layer */}
      <div
        ref={spotLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 py-20 md:py-28 select-none will-change-[clip-path]"
        style={{
          backgroundColor: palette.bg,
          clipPath: 'circle(0px at 50% 50%)',
          transition: 'background-color 360ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <LocationGridContent inverted palette={palette} />
      </div>

      {/* Crisp Outer Optical Ring Framing the Primary Big Spotlight Circle */}
      <div
        ref={primaryRingRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 z-30 w-[320px] h-[320px] rounded-full border will-change-transform"
        style={{
          opacity: 0,
          borderColor: palette.ring,
          transition: 'border-color 360ms ease',
        }}
      />
    </section>
  );
}
