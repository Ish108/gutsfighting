import { useEffect, useRef, type ReactNode } from 'react';
import { ASCII_HANDS_MAP } from '../data/asciiHands';
import { haptics } from '../utils/haptics';

interface AsciiXrayFrameProps {
  children: ReactNode;
  stamp?: string;
  readout?: string;
  cursorLabel?: string;
  className?: string;
}

const XRAY_LINES = ASCII_HANDS_MAP.filter((_, idx) => idx % 2 === 0).map((row) =>
  row
    .split('')
    .filter((_, cIdx) => cIdx % 2 === 0)
    .map((d) => {
      const n = Number(d);
      return n === 0 ? ' ' : n <= 3 ? '.' : '*';
    })
    .join(''),
);

/**
 * Editorial photo container with a hover-driven Circular ASCII X-Ray Reveal Lens.
 * Updates --xray-x / --xray-y / --xray-r directly on the DOM node (ZERO React setState on mousemove).
 */
export function AsciiXrayFrame({
  children,
  stamp = 'XRAY_SCAN',
  readout = '064 BPM · 35MM',
  cursorLabel = 'ASCII X-RAY',
  className = '',
}: AsciiXrayFrameProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const sweepRafRef = useRef(0);
  const touchHoldingRef = useRef(false);
  const touchStartTimeRef = useRef(0);

  useEffect(() => {
    return () => {
      if (sweepRafRef.current) window.cancelAnimationFrame(sweepRafRef.current);
    };
  }, []);

  const stopSweep = () => {
    if (sweepRafRef.current) {
      window.cancelAnimationFrame(sweepRafRef.current);
      sweepRafRef.current = 0;
    }
  };

  const setLens = (x: number, y: number, r: number, o: number) => {
    const el = hostRef.current;
    if (!el) return;
    el.style.setProperty('--xray-x', `${x.toFixed(1)}px`);
    el.style.setProperty('--xray-y', `${y.toFixed(1)}px`);
    el.style.setProperty('--xray-r', `${r}px`);
    el.style.setProperty('--xray-o', String(o));
  };

  const runMobileSweep = () => {
    const el = hostRef.current;
    if (!el) return;
    stopSweep();
    const rect = el.getBoundingClientRect();
    const start = performance.now();
    const duration = 2100;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Smooth figure-S diagonal scan across the photo
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const x = rect.width * (0.14 + 0.72 * ease);
      const y = rect.height * (0.5 + 0.24 * Math.sin(ease * Math.PI * 2));
      const fade = t < 0.12 ? t / 0.12 : t > 0.84 ? (1 - t) / 0.16 : 1;
      setLens(x, y, Math.round(98 * Math.min(1, fade + 0.15)), Number(fade.toFixed(2)));
      if (t < 1) {
        sweepRafRef.current = window.requestAnimationFrame(step);
      } else {
        sweepRafRef.current = 0;
        setLens(x, y, 0, 0);
      }
    };
    sweepRafRef.current = window.requestAnimationFrame(step);
  };

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return;
    const el = hostRef.current;
    if (!el) return;
    stopSweep();
    touchHoldingRef.current = true;
    touchStartTimeRef.current = performance.now();
    haptics.tick();
    const rect = el.getBoundingClientRect();
    setLens(e.clientX - rect.left, e.clientY - rect.top, 98, 1);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = hostRef.current;
    if (!el) return;
    if (e.pointerType === 'touch' && !touchHoldingRef.current) return;
    stopSweep();
    const rect = el.getBoundingClientRect();
    setLens(e.clientX - rect.left, e.clientY - rect.top, e.pointerType === 'touch' ? 98 : 104, 1);
  };

  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return;
    touchHoldingRef.current = false;
    const heldMs = performance.now() - touchStartTimeRef.current;
    if (heldMs < 240) {
      // Quick tap launches a smooth 2.1s auto-sweep X-Ray beam across the photo
      runMobileSweep();
    } else {
      setLens(0, 0, 0, 0);
    }
  };

  const handleLeave = () => {
    touchHoldingRef.current = false;
    stopSweep();
    setLens(0, 0, 0, 0);
  };

  return (
    <div
      ref={hostRef}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleLeave}
      onPointerLeave={handleLeave}
      data-cursor={cursorLabel}
      className={`relative overflow-hidden touch-pan-y ${className}`}
    >
      {children}

      {/* Subtle mobile-only touch hint badge */}
      <span
        aria-hidden="true"
        className="md:hidden pointer-events-none absolute bottom-2.5 right-2.5 z-[5] px-2 py-0.5 border font-mono-tech text-[9px]"
        style={{
          backgroundColor: 'rgba(14, 13, 12, 0.82)',
          borderColor: 'rgba(176, 141, 87, 0.45)',
          color: '#E8D4A2',
        }}
      >
        HOLD / TAP · X-RAY
      </span>

      {/* Circular ASCII Darkroom X-Ray Layer */}
      <div
        aria-hidden="true"
        className="ascii-xray-layer pointer-events-none absolute inset-0 z-10 flex flex-col justify-between p-3 select-none"
        style={{
          backgroundColor: 'rgba(14, 13, 12, 0.92)',
          color: '#E8E0D2',
        }}
      >
        <div
          className="flex items-center justify-between font-mono-tech text-[9.5px]"
          style={{ color: '#B08D57' }}
        >
          <span>{stamp}</span>
          <span>{readout}</span>
        </div>

        <pre
          className="m-0 overflow-hidden font-mono text-[4.8px] sm:text-[5.6px] leading-[1.15] tracking-[0.04em] text-center opacity-95"
          style={{ color: '#F4F1EA' }}
        >
          {XRAY_LINES.join('\n')}
        </pre>

        <div
          className="flex items-center justify-between font-mono-tech text-[9.5px]"
          style={{ color: 'var(--accent-text)' }}
        >
          <span>ASCII THERMAL LENS</span>
          <span>GUTS · SAKET</span>
        </div>
      </div>

      {/* Crisp Brass Aperture Ring tracking cursor */}
      <div
        aria-hidden="true"
        className="ascii-xray-ring pointer-events-none absolute z-20 w-[208px] h-[208px] rounded-full border"
        style={{
          borderColor: 'rgba(176, 141, 87, 0.65)',
          boxShadow: 'inset 0 0 0 1px rgba(184, 41, 41, 0.35)',
        }}
      />
    </div>
  );
}
