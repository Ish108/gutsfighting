import { useEffect, useRef } from 'react';
import { scrollPhysics } from '../utils/scrollPhysics';

interface DustMote {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  warm: boolean;
}

/**
 * Subtle floating gym chalk / resin dust particles rendered on a single 2D canvas.
 * Capped DPR <= 1.5, pauses on document.hidden, zero React setState in rAF,
 * and reacts smoothly to Lenis scroll velocity & cursor drift.
 */
export function ChalkDustField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();

    const count = w < 768 ? 18 : 34;
    const motes: DustMote[] = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: 0.9 + Math.random() * 1.9,
      vx: (Math.random() - 0.5) * 0.22,
      vy: -0.14 - Math.random() * 0.26,
      alpha: 0.14 + Math.random() * 0.28,
      warm: i % 3 === 0,
    }));

    const onPointerMove = (e: PointerEvent) => {
      scrollPhysics.pointerX = e.clientX / Math.max(1, w);
      scrollPhysics.pointerY = e.clientY / Math.max(1, h);
    };

    let rafId = 0;
    let paused = document.hidden;

    const render = () => {
      if (paused) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const velPush = Math.max(-14, Math.min(14, scrollPhysics.smoothedVelocity * 0.18));
      const windX = (scrollPhysics.pointerX - 0.5) * 0.45;

      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        m.x += m.vx + windX;
        m.y += m.vy - velPush * (0.25 + m.r * 0.12);

        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        } else if (m.y > h + 10) {
          m.y = -10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        else if (m.x > w + 10) m.x = -10;

        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        if (m.warm) {
          ctx.fillStyle = `rgba(201, 166, 107, ${(m.alpha * 0.85).toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(244, 241, 234, ${(m.alpha * 0.42).toFixed(3)})`;
        }
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    const onVisibility = () => {
      paused = document.hidden;
      if (!paused) {
        rafId = window.requestAnimationFrame(render);
      } else if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    if (!paused) rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[15] pointer-events-none w-full h-full"
    />
  );
}
