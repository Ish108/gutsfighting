import { useEffect, useRef } from 'react';

interface OdometerValueProps {
  target: number;
  padZero?: boolean;
  unit?: string;
  className?: string;
}

/**
 * Animates a numeric telemetry readout once when scrolled into view.
 * Mutates DOM textContent via ref (zero React setState per frame).
 */
export function OdometerValue({
  target,
  padZero = false,
  unit,
  className = '',
}: OdometerValueProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const animatedRef = useRef(false);

  const format = (val: number) => {
    const rounded = Math.round(val);
    return padZero ? String(rounded).padStart(2, '0') : String(rounded);
  };

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || target === 0) {
      el.textContent = format(target);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || animatedRef.current) return;
          animatedRef.current = true;
          observer.disconnect();

          const startTime = performance.now();
          const duration = 900;

          const step = (now: number) => {
            const elapsed = now - startTime;
            const t = Math.min(1, elapsed / duration);
            // Quintic ease-out
            const eased = 1 - Math.pow(1 - t, 4);
            el.textContent = format(eased * target);
            if (t < 1) {
              requestAnimationFrame(step);
            } else {
              el.textContent = format(target);
            }
          };

          requestAnimationFrame(step);
        });
      },
      { threshold: 0.35 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [target, padZero]);

  return (
    <span className={`tabular-nums inline-flex items-baseline gap-1.5 ${className}`}>
      <span ref={spanRef}>{format(target)}</span>
      {unit && (
        <span className="font-mono-tech text-[13px] opacity-70" style={{ letterSpacing: '0.12em' }}>
          {unit}
        </span>
      )}
    </span>
  );
}

