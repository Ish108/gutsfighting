import { useEffect, useRef, useState } from 'react';
import { EFFORT_TIERS } from '../data/gutsData';

const MIN_BPM = 65;
const MAX_BPM = 190;

function findNearestTier(bpm: number): number {
  let best = 0;
  let minDiff = Infinity;
  EFFORT_TIERS.forEach((tier, idx) => {
    const diff = Math.abs(tier.bpm - bpm);
    if (diff < minDiff) {
      minDiff = diff;
      best = idx;
    }
  });
  return best;
}

/**
 * Lightweight 2D Canvas physiological ECG waveform whose pulse rate scales live
 * with the selected BPM (65 -> 190). Pauses automatically when off-screen or hidden.
 */
function HeartPulseCanvas({ bpm }: { bpm: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bpmRef = useRef(bpm);
  bpmRef.current = bpm;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let visible = false;
    let phase = 0;
    let lastTs = performance.now();

    const drawStaticOrFrame = (dtSec: number) => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = canvas.clientWidth || 320;
      const h = canvas.clientHeight || 56;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const beatsPerSec = bpmRef.current / 60;
      if (!prefersReduced) {
        phase += dtSec * beatsPerSec * 1.15;
      }

      const accent =
        getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#8B1E1E';
      const lineCol =
        getComputedStyle(document.documentElement).getPropertyValue('--line-strong').trim() ||
        'rgba(20,19,18,0.2)';

      // Baseline reference rule
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.lineTo(w, h * 0.62);
      ctx.stroke();

      // ECG trace
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const cyclesAcross = 2.2 + ((bpmRef.current - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 2.2;
      for (let x = 0; x <= w; x += 2) {
        const u = ((x / w) * cyclesAcross - phase) % 1;
        const p = u < 0 ? u + 1 : u;
        let amp = 0;
        if (p > 0.12 && p < 0.19) {
          amp = Math.sin(((p - 0.12) / 0.07) * Math.PI) * 0.18; // P-wave
        } else if (p >= 0.24 && p < 0.27) {
          amp = -0.22; // Q dip
        } else if (p >= 0.27 && p < 0.31) {
          amp = Math.sin(((p - 0.27) / 0.04) * Math.PI) * 1.0; // R sharp spike
        } else if (p >= 0.31 && p < 0.34) {
          amp = -0.32; // S dip
        } else if (p >= 0.44 && p < 0.56) {
          amp = Math.sin(((p - 0.44) / 0.12) * Math.PI) * 0.28; // T-wave
        }
        const y = h * 0.62 - amp * (h * 0.48);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    const loop = (now: number) => {
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      drawStaticOrFrame(dt);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(loop);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
        if (visible) {
          lastTs = performance.now();
          drawStaticOrFrame(0);
          if (!prefersReduced) {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(loop);
          }
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(canvas);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-14 block"
    />
  );
}

export function MeasuredSection() {
  const [liveBpm, setLiveBpm] = useState(145);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const selectedIdx = findNearestTier(liveBpm);
  const activeTier = EFFORT_TIERS[selectedIdx];
  const pct = Math.max(0, Math.min(100, ((liveBpm - MIN_BPM) / (MAX_BPM - MIN_BPM)) * 100));

  const updateFromClientX = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    setLiveBpm(Math.round(MIN_BPM + ratio * (MAX_BPM - MIN_BPM)));
  };

  return (
    <section id="measured" className="py-20 md:py-28 hairline-b">
      <div className="guts-wrap space-y-12">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>02 / 10</span>
              <span>MEASURED</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              112 BPM · INTERACTIVE EFFORT RULER
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* Intro Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7">
            <h2
              data-reveal="line"
              className="font-display text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.0] m-0"
            >
              Effort has a number.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p
              data-reveal="line"
              className="text-[16px] leading-[1.6] m-0"
              style={{ color: 'var(--muted)' }}
            >
              Every Boxing, MMA, and Muay Thai session at Guts Saket scales across five coached
              heart-rate zones—so first-timers learn clean mechanics at 115 BPM while fight-camp
              athletes push 190 BPM safely on the same floor.
            </p>
          </div>
        </div>

        {/* Interactive Precision Effort Ruler */}
        <div
          className="grid grid-cols-1 lg:grid-cols-12 border"
          style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
        >
          {/* Left Vertical Scale (5 Interactive Tiers) */}
          <div
            data-reveal="stagger-group"
            className="lg:col-span-7 divide-y"
            style={{ borderColor: 'var(--line)' }}
          >
            {EFFORT_TIERS.map((tier, idx) => {
              const active = idx === selectedIdx;
              return (
                <button
                  key={tier.bpm}
                  data-reveal="stagger-item"
                  data-cursor={`${tier.bpm} BPM`}
                  type="button"
                  onMouseEnter={() => setLiveBpm(tier.bpm)}
                  onFocus={() => setLiveBpm(tier.bpm)}
                  onClick={() => setLiveBpm(tier.bpm)}
                  aria-pressed={active}
                  className="w-full px-5 md:px-7 py-5 text-left border-0 cursor-pointer transition-colors duration-150 grid grid-cols-12 items-center gap-3"
                  style={{
                    backgroundColor: active ? 'var(--ink)' : 'transparent',
                    color: active ? 'var(--bg)' : 'var(--ink)',
                  }}
                >
                  <div className="col-span-4 sm:col-span-3 flex items-baseline gap-1.5">
                    <span className="font-display text-[30px] sm:text-[34px] leading-none tabular-nums">
                      {tier.bpm}
                    </span>
                    <span className="font-mono-tech opacity-70">BPM</span>
                  </div>

                  <div className="col-span-8 sm:col-span-6 text-[14.5px] sm:text-[15.5px] leading-[1.35]">
                    {tier.label}
                  </div>

                  <div className="hidden sm:flex col-span-3 items-center justify-end gap-2">
                    <div
                      className="w-20 h-[3px] overflow-hidden"
                      style={{
                        backgroundColor: active
                          ? 'rgba(17, 16, 15, 0.18)'
                          : 'var(--line-strong)',
                      }}
                    >
                      <div
                        className="h-full origin-left transition-transform duration-200"
                        style={{
                          backgroundColor: active ? 'var(--accent)' : 'var(--ink)',
                          transform: `scaleX(${tier.intensityPct / 100})`,
                        }}
                      />
                    </div>
                    <span className="font-mono-tech opacity-70">0{idx + 1}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Live Telemetry Readout + Draggable Scrub Ruler + Live ECG Canvas */}
          <div
            className="lg:col-span-5 p-6 md:p-9 flex flex-col justify-between gap-7 border-t lg:border-t-0 lg:border-l"
            style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--bg)' }}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between font-mono-tech">
                <span style={{ color: 'var(--accent-text)' }}>{activeTier.zone}</span>
                <span style={{ color: 'var(--muted)' }}>DRAG RULER TO SCRUB</span>
              </div>

              <div className="flex items-baseline justify-between gap-3 pt-1">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-[clamp(3.6rem,7vw,5.4rem)] leading-none tabular-nums">
                    {liveBpm}
                  </span>
                  <span className="font-mono-tech text-[13px]" style={{ color: 'var(--muted)' }}>
                    BPM
                  </span>
                </div>
                <span className="font-mono-tech" style={{ color: 'var(--brass)' }}>
                  {Math.round(pct)}% LOAD
                </span>
              </div>

              {/* Live ECG Canvas synced to liveBpm */}
              <div
                className="px-3 py-2 border"
                style={{ borderColor: 'var(--line)', backgroundColor: 'var(--surface)' }}
              >
                <HeartPulseCanvas bpm={liveBpm} />
              </div>

              {/* Draggable Calibrated Precision Ruler */}
              <div className="pt-1 space-y-2">
                <div
                  ref={trackRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Scrub training heart rate intensity"
                  aria-valuemin={MIN_BPM}
                  aria-valuemax={MAX_BPM}
                  aria-valuenow={liveBpm}
                  data-cursor="DRAG BPM"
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
                    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                      e.preventDefault();
                      setLiveBpm((v) => Math.min(MAX_BPM, v + 5));
                    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                      e.preventDefault();
                      setLiveBpm((v) => Math.max(MIN_BPM, v - 5));
                    }
                  }}
                  className="relative py-2 cursor-ew-resize select-none touch-none"
                >
                  <div className="flex justify-between items-end h-7 gap-1 pointer-events-none">
                    {Array.from({ length: 28 }).map((_, i) => {
                      const tickPct = (i / 27) * 100;
                      const lit = tickPct <= pct;
                      const tall = i % 4 === 0;
                      return (
                        <span
                          key={i}
                          className="flex-1 transition-colors duration-100"
                          style={{
                            height: tall ? '24px' : '12px',
                            backgroundColor: lit ? 'var(--accent)' : 'var(--line-strong)',
                          }}
                        />
                      );
                    })}
                  </div>
                  {/* Precision Scrub Needle */}
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-[2px] pointer-events-none"
                    style={{
                      left: `${pct}%`,
                      backgroundColor: 'var(--ink)',
                      transform: 'translateX(-50%)',
                    }}
                  />
                </div>
                <div className="flex justify-between font-mono-tech" style={{ color: 'var(--muted)' }}>
                  <span>65 BPM</span>
                  <span>130 BPM</span>
                  <span>190 BPM</span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-5 hairline-t">
              <h3 className="font-display text-[26px] leading-[1.15] m-0">{activeTier.label}</h3>
              <p className="text-[15px] leading-[1.65] m-0" style={{ color: 'var(--muted)' }}>
                {activeTier.mechanics}
              </p>
              <div className="pt-3 hairline-t font-mono-tech" style={{ color: 'var(--brass)' }}>
                {activeTier.roundNote}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
