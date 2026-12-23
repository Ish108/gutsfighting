import { useEffect, useRef } from 'react';
import gsap from 'gsap';

/**
 * Tactile Swiss-editorial pointer follower for desktop fine-pointer devices.
 * 100% ref + gsap.quickTo driven — ZERO React setState inside pointermove.
 * Displays contextual mono tags when hovering elements with data-cursor="...".
 */
export function EditorialCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    const dot = dotRef.current;
    const badge = badgeRef.current;
    const label = labelRef.current;
    if (!dot || !badge || !label) return;

    const moveDotX = gsap.quickTo(dot, 'x', { duration: 0.14, ease: 'power3.out' });
    const moveDotY = gsap.quickTo(dot, 'y', { duration: 0.14, ease: 'power3.out' });
    const moveBadgeX = gsap.quickTo(badge, 'x', { duration: 0.26, ease: 'power3.out' });
    const moveBadgeY = gsap.quickTo(badge, 'y', { duration: 0.26, ease: 'power3.out' });

    let activeLabel = '';
    let visible = false;

    const onMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const inEliasHero = Boolean(target?.closest('[data-slot="elias"]'));
      if (inEliasHero) {
        visible = false;
        dot.style.opacity = '0';
        badge.style.opacity = '0';
        return;
      }

      if (!visible) {
        visible = true;
        dot.style.opacity = '1';
      }
      moveDotX(e.clientX);
      moveDotY(e.clientY);
      moveBadgeX(e.clientX + 14);
      moveBadgeY(e.clientY + 14);

      const cursorEl = target?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = cursorEl?.dataset.cursor || '';

      if (nextLabel !== activeLabel) {
        activeLabel = nextLabel;
        if (nextLabel) {
          label.textContent = nextLabel;
          badge.style.opacity = '1';
          badge.style.transform = 'scale(1)';
          dot.style.transform = 'translate(-50%, -50%) scale(1.6)';
        } else {
          badge.style.opacity = '0';
          badge.style.transform = 'scale(0.92)';
          dot.style.transform = 'translate(-50%, -50%) scale(1)';
        }
      }
    };

    const onLeave = () => {
      visible = false;
      dot.style.opacity = '0';
      badge.style.opacity = '0';
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[70] w-2 h-2 rounded-full pointer-events-none hidden lg:block"
        style={{
          backgroundColor: 'var(--accent)',
          opacity: 0,
          transform: 'translate(-50%, -50%)',
          transition: 'opacity 180ms ease, transform 180ms var(--ease-out)',
        }}
      />
      <div
        ref={badgeRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-[70] px-2.5 py-1 pointer-events-none hidden lg:flex items-center gap-1.5 border font-mono-tech whitespace-nowrap"
        style={{
          backgroundColor: 'var(--ink)',
          color: 'var(--bg)',
          borderColor: 'var(--ink)',
          opacity: 0,
          transform: 'scale(0.92)',
          transition: 'opacity 160ms ease, transform 160ms var(--ease-out)',
        }}
      >
        <span ref={labelRef} />
      </div>
    </>
  );
}
