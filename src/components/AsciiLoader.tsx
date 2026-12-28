import { useEffect, useRef } from 'react';
import {
  ASCII_HANDS_COLS,
  ASCII_HANDS_MAP,
  ASCII_HANDS_ROWS,
  ASCII_SPARK_COL,
  ASCII_SPARK_ROW,
} from '../data/asciiHands';

/**
 * Fine-grain 60fps-safe, zero-setState-in-rAF canvas renderer of the Creation-of-Adam ASCII hands
 * rendered strictly with neat micro '.' and '*' glyphs in Guts's Night Mode palette.
 */
interface AsciiCanvasArtProps {
  /** Optional external progress (0..1). When omitted, runs a smooth continuous inward sweep. */
  progressRef?: React.MutableRefObject<number>;
  compact?: boolean;
  className?: string;
}

export function AsciiCanvasArt({
  progressRef,
  compact = false,
  className = '',
}: AsciiCanvasArtProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const cellW = compact ? 3.8 : 5.6;
    const cellH = compact ? 6.2 : 9.2;
    const padX = compact ? 10 : 18;
    const padY = compact ? 8 : 14;

    const logicalW = Math.round(ASCII_HANDS_COLS * cellW + padX * 2);
    const logicalH = Math.round(ASCII_HANDS_ROWS * cellH + padY * 2);

    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);

    // Pre-parse luminance grid into flat typed array for fast inner loop
    const totalCells = ASCII_HANDS_COLS * ASCII_HANDS_ROWS;
    const lumGrid = new Uint8Array(totalCells);
    const seedGrid = new Uint16Array(totalCells);
    for (let r = 0; r < ASCII_HANDS_ROWS; r++) {
      const row = ASCII_HANDS_MAP[r] ?? '';
      for (let c = 0; c < ASCII_HANDS_COLS; c++) {
        const idx = r * ASCII_HANDS_COLS + c;
        lumGrid[idx] = Math.min(9, Math.max(0, Number(row[c] ?? 0)));
        seedGrid[idx] = (r * 131 + c * 37 + r * c * 7) & 0xffff;
      }
    }

    let rafId = 0;
    let lastDraw = 0;
    let paused = document.hidden;
    const startTime = performance.now();
    const frameInterval = 1000 / 16;

    const renderFrame = (now: number) => {
      const elapsedSec = Math.max(0, (now - startTime) / 1000);
      const tick = Math.floor(elapsedSec * 8);

      // Reveal progress 0..1 (two hands draw inward from outer edges to center fingertip spark)
      const prog = progressRef
        ? Math.max(0, Math.min(1, progressRef.current))
        : reducedMotion
          ? 1
          : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(elapsedSec * 2.1 - Math.PI / 2));

      ctx.save();
      ctx.scale(dpr, dpr);

      // Background: Smoked Rafters Obsidian (#0E0D0C)
      ctx.fillStyle = '#0E0D0C';
      ctx.fillRect(0, 0, logicalW, logicalH);

      // Subtle warm spotlight vignette behind the reaching fingertips
      const sparkX = padX + (ASCII_SPARK_COL + 0.5) * cellW;
      const sparkY = padY + (ASCII_SPARK_ROW + 0.5) * cellH;
      const glowRadius = compact ? logicalW * 0.28 : logicalW * 0.34;
      const grad = ctx.createRadialGradient(sparkX, sparkY, 2, sparkX, sparkY, glowRadius);
      const sparkBoost = 0.06 + prog * 0.13;
      grad.addColorStop(0, `rgba(184, 41, 41, ${sparkBoost.toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(176, 141, 87, ${(sparkBoost * 0.42).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(14, 13, 12, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, logicalW, logicalH);

      ctx.font = `500 ${compact ? 6.2 : 8.8}px "JetBrains Mono", "IBM Plex Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const halfCols = ASCII_HANDS_COLS / 2;
      // Luminous wave sweeps from wrists (0) to fingertips (1) while keeping both full hands visible from frame 1
      const waveFront = prog * 1.08;

      for (let r = 0; r < ASCII_HANDS_ROWS; r++) {
        const y = padY + (r + 0.5) * cellH;
        for (let c = 0; c < ASCII_HANDS_COLS; c++) {
          const idx = r * ASCII_HANDS_COLS + c;
          const lum = lumGrid[idx];
          const seed = seedGrid[idx];
          const x = padX + (c + 0.5) * cellW;

          const inwardNorm = 1 - Math.abs(c - halfCols) / halfCols;

          if (lum === 0) {
            // Whisper-quiet micro dot matrix so the negative space stays clean and hands pop
            const hash = (seed + (reducedMotion ? 0 : (tick >> 2) * ((seed & 3) + 1))) % 127;
            if (hash < 22) {
              const alpha = hash < 8 ? 0.035 : 0.065;
              ctx.fillStyle = `rgba(244, 241, 234, ${alpha})`;
              ctx.fillText('.', x, y);
            }
            continue;
          }

          const dx = c - ASCII_SPARK_COL;
          const dy = (r - ASCII_SPARK_ROW) * 1.65;
          const sparkDist = Math.hypot(dx, dy);
          const nearSpark = sparkDist < 9.5;

          // Strictly '.' for soft contours/edges and '*' for crisp hand form & highlights
          const isStar = lum >= 4;
          const ch = isStar ? '*' : '.';
          const lit = reducedMotion || inwardNorm <= waveFront;
          const isLeadingEdge = !reducedMotion && Math.abs(inwardNorm - waveFront) < 0.06;

          if (isLeadingEdge && lum >= 3) {
            ctx.fillStyle = '#FFFDF9';
          } else if (nearSpark && prog > 0.58) {
            const pulse = reducedMotion ? 1 : 0.78 + 0.22 * Math.sin(elapsedSec * 7 + sparkDist);
            ctx.fillStyle =
              lum >= 5
                ? `rgba(255, 252, 246, ${Math.min(1, pulse).toFixed(2)})`
                : `rgba(184, 41, 41, ${(0.82 * pulse).toFixed(2)})`;
          } else if (lit) {
            if (lum >= 8) {
              ctx.fillStyle = '#FFFDF9';
            } else if (lum >= 6) {
              ctx.fillStyle = '#EFE9DD';
            } else if (lum >= 4) {
              ctx.fillStyle = '#D6B882';
            } else if (lum >= 2) {
              ctx.fillStyle = 'rgba(199, 169, 116, 0.85)';
            } else {
              ctx.fillStyle = 'rgba(176, 141, 87, 0.5)';
            }
          } else {
            // Unlit portion of the two hands stays clearly legible in warm darkroom brass
            ctx.fillStyle = isStar
              ? 'rgba(214, 184, 130, 0.55)'
              : 'rgba(176, 141, 87, 0.30)';
          }

          ctx.fillText(ch, x, y);
        }
      }

      // Central Oxblood Crimson '*' spark between the two reaching fingertips
      if (prog > 0.45) {
        const sparkAlpha = Math.min(1, (prog - 0.45) / 0.35);
        const pulse = reducedMotion ? 1 : 0.65 + 0.35 * Math.sin(elapsedSec * 8);
        ctx.fillStyle = `rgba(184, 41, 41, ${(sparkAlpha * pulse).toFixed(2)})`;
        ctx.fillText('*', sparkX, sparkY);
      }

      ctx.restore();
    };

    const loop = (now: number) => {
      if (paused) return;
      if (now - lastDraw >= frameInterval) {
        lastDraw = now;
        renderFrame(now);
      }
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused && !reducedMotion) {
        lastDraw = 0;
        rafId = window.requestAnimationFrame(loop);
      } else if (paused && rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    renderFrame(performance.now());
    if (!reducedMotion && !paused) {
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [compact, progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block w-full h-auto ${className}`}
      style={{ aspectRatio: `${ASCII_HANDS_COLS * 5.6 + 36} / ${ASCII_HANDS_ROWS * 9.2 + 28}` }}
    />
  );
}

interface AsciiBootLoaderProps {
  visible: boolean;
  onComplete: () => void;
  /** Offset from top so the site header always stays visible first */
  topOffsetClass?: string;
}

/**
 * Below-header Guts ASCII Art intro & reload curtain.
 * Positioned below the header so navigation and brand identity are always painted first,
 * drives progress via refs (zero setState in rAF), and fades away smoothly to reveal the Hero.
 */
export function AsciiBootLoader({
  visible,
  onComplete,
  topOffsetClass = 'top-[113px] sm:top-[84px]',
}: AsciiBootLoaderProps) {
  const progressRef = useRef(0);
  const pctLabelRef = useRef<HTMLSpanElement | null>(null);
  const barFillRef = useRef<HTMLDivElement | null>(null);
  const statusLabelRef = useRef<HTMLSpanElement | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    if (!visible || completedRef.current) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      progressRef.current = 1;
      completedRef.current = true;
      const t = window.setTimeout(onComplete, 180);
      return () => window.clearTimeout(t);
    }

    let fontsDone = false;
    let rafId = 0;
    const start = performance.now();
    const minDurationMs = 950;
    const maxDurationMs = 1350;

    if (document.fonts && document.fonts.ready) {
      void document.fonts.ready.then(() => {
        fontsDone = true;
      });
    } else {
      fontsDone = true;
    }

    const step = (now: number) => {
      const elapsed = Math.max(0, now - start);
      const rawT = Math.max(0, Math.min(1, elapsed / minDurationMs));
      // Ease-out cubic up to 96% while waiting for fonts, then lock cleanly to 100%
      const eased = 1 - Math.pow(1 - rawT, 3);
      const ready = (fontsDone && elapsed >= minDurationMs) || elapsed >= maxDurationMs;
      const pct = ready ? 1 : Math.max(0, Math.min(0.96, eased * 0.96));

      progressRef.current = pct;

      if (pctLabelRef.current) {
        pctLabelRef.current.textContent = `${String(Math.round(pct * 100)).padStart(3, '0')}%`;
      }
      if (barFillRef.current) {
        barFillRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
      }
      if (statusLabelRef.current) {
        if (pct < 0.38) {
          statusLabelRef.current.textContent = 'WRAPPING 180" COTTON';
        } else if (pct < 0.78) {
          statusLabelRef.current.textContent = 'CALIBRATING CHAMPA GALI FLOOR';
        } else {
          statusLabelRef.current.textContent = 'RING BELL READY · 064 BPM';
        }
      }

      if (ready) {
        completedRef.current = true;
        window.setTimeout(onComplete, 40);
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [visible, onComplete]);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Guts Boxing and MMA"
      className={`fixed inset-x-0 bottom-0 ${topOffsetClass} z-[65] flex flex-col justify-between p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-8 md:p-10 border-t overscroll-none transition-opacity duration-250 ease-out ${
        visible ? 'opacity-100 pointer-events-auto touch-none' : 'opacity-0 pointer-events-none'
      }`}
      style={{
        backgroundColor: '#0E0D0C',
        color: '#F4F1EA',
        borderColor: 'rgba(244, 241, 234, 0.12)',
      }}
    >
      {/* Top Architectural Telemetry Strip */}
      <div
        className="flex items-center justify-between gap-2 sm:gap-4 pb-3 border-b font-mono-tech text-[10px] sm:text-[11.5px]"
        style={{ borderColor: 'rgba(244, 241, 234, 0.12)', color: '#9A948C' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <img
            src="/images/guts-logo.webp"
            alt="Guts Fight Club crest"
            width={24}
            height={24}
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-full object-cover shrink-0"
          />
          <span className="truncate" style={{ color: '#F4F1EA' }}>GUTS FIGHT CLUB</span>
          <span className="hidden sm:inline whitespace-nowrap">· NO GUTS NO GLORY · SAKET</span>
        </div>
        <span className="shrink-0 whitespace-nowrap">28.5186° N, 77.2006° E</span>
      </div>

      {/* Centered ASCII Hands Canvas */}
      <div className="my-auto mx-auto w-full max-w-[960px] py-4">
        <div
          className="border p-2 sm:p-3"
          style={{
            borderColor: 'rgba(244, 241, 234, 0.14)',
            backgroundColor: '#0E0D0C',
          }}
        >
          <AsciiCanvasArt progressRef={progressRef} />
        </div>
      </div>

      {/* Bottom Progress Bar & Status */}
      <div className="space-y-3">
        <div
          className="h-px w-full overflow-hidden"
          style={{ backgroundColor: 'rgba(244, 241, 234, 0.14)' }}
        >
          <div
            ref={barFillRef}
            className="h-full w-full origin-left will-change-transform"
            style={{
              backgroundColor: '#B82929',
              transform: 'scaleX(0)',
            }}
          />
        </div>
        <div className="flex items-center justify-between gap-4 font-mono-tech">
          <span ref={statusLabelRef} style={{ color: '#B08D57' }}>
            WRAPPING 180&quot; COTTON
          </span>
          <span ref={pctLabelRef} style={{ color: '#F4F1EA' }}>
            000%
          </span>
        </div>
      </div>
    </div>
  );
}

interface AsciiInlineLoaderProps {
  label?: string;
  sublabel?: string;
}

/**
 * Compact Guts-themed ASCII Hands Loader for drawers, lightbox media loading, and async states.
 */
export function AsciiInlineLoader({
  label = 'LOADING CANVAS',
  sublabel = 'GUTS FIGHT CLUB · SAKET',
}: AsciiInlineLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="w-full border p-4 sm:p-5 space-y-3"
      style={{
        backgroundColor: '#0E0D0C',
        borderColor: 'rgba(244, 241, 234, 0.16)',
        color: '#F4F1EA',
      }}
    >
      <div
        className="flex items-center justify-between gap-2 font-mono-tech"
        style={{ color: '#9A948C' }}
      >
        <span className="inline-flex items-center gap-2" style={{ color: '#F4F1EA' }}>
          <span
            className="inline-block w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: '#B82929' }}
          />
          {label}
        </span>
        <span>{sublabel}</span>
      </div>

      <AsciiCanvasArt compact />

      <div
        className="pt-2 border-t flex items-center justify-between font-mono-tech"
        style={{ borderColor: 'rgba(244, 241, 234, 0.1)', color: '#B08D57' }}
      >
        <span>SYNCHRONIZING ROUND DATA</span>
        <span>064 BPM</span>
      </div>
    </div>
  );
}

interface AsciiTransitionCurtainProps {
  active: boolean;
  targetLabel: string;
  targetBpm: number;
}

/**
 * Rapid GPU clip-path shutter wipe showing the Creation-of-Adam ASCII hands
 * whenever the visitor jumps chapters via the Round Rail, TopHud, or Menu.
 */
export function AsciiTransitionCurtain({
  active,
  targetLabel,
  targetBpm,
}: AsciiTransitionCurtainProps) {
  return (
    <div
      aria-hidden={!active}
      className="fixed inset-0 z-[65] flex flex-col justify-between p-6 sm:p-10 pointer-events-none will-change-[clip-path,opacity]"
      style={{
        backgroundColor: '#0E0D0C',
        color: '#F4F1EA',
        clipPath: active ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
        opacity: active ? 1 : 0,
        transition:
          'clip-path 340ms cubic-bezier(0.76, 0, 0.24, 1), opacity 220ms ease',
      }}
    >
      <div
        className="flex items-center justify-between pb-3 border-b font-mono-tech"
        style={{ borderColor: 'rgba(244, 241, 234, 0.14)', color: '#9A948C' }}
      >
        <span style={{ color: '#F4F1EA' }}>GUTS · CHAPTER TRANSITION</span>
        <span style={{ color: 'var(--accent-text)' }}>{targetBpm} BPM</span>
      </div>

      <div className="my-auto mx-auto w-full max-w-[780px] space-y-4 text-center">
        <div className="font-mono-tech" style={{ color: '#B08D57' }}>
          STEPPING INTO ROUND
        </div>
        <div className="font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-none">
          {targetLabel}
        </div>
        {active && (
          <div
            className="border p-2 mx-auto max-w-[680px]"
            style={{ borderColor: 'rgba(244, 241, 234, 0.14)' }}
          >
            <AsciiCanvasArt compact />
          </div>
        )}
      </div>

      <div
        className="pt-3 border-t flex items-center justify-between font-mono-tech"
        style={{ borderColor: 'rgba(244, 241, 234, 0.14)', color: '#9A948C' }}
      >
        <span>CHAMPA GALI · WESTEND MARG</span>
        <span>06:30 – 21:30 IST</span>
      </div>
    </div>
  );
}

