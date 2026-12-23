import { useCallback, useEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CHAPTERS } from '../data/gutsData';
import { scrollPhysics } from '../utils/scrollPhysics';

export interface TelemetryRefs {
  bpmRef: React.RefObject<HTMLSpanElement | null>;
  chapterRef: React.RefObject<HTMLSpanElement | null>;
  progressRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Native default browser scrolling telemetry (zero Lenis wheel hijacking, zero idle rAF).
 * Uses passive scroll listeners coalesced to 1 rAF per scroll frame + IntersectionObserver
 * for discrete chapter tracking. ZERO React setState in scroll loops.
 */
export function useCombatTelemetry(
  refs: TelemetryRefs,
  isModalOpen: boolean,
  onActiveChapterChange?: (chapterId: string) => void,
) {
  const lastPrintedBpmRef = useRef(64);
  const onChapterRef = useRef(onActiveChapterChange);
  onChapterRef.current = onActiveChapterChange;

  const scrollToTarget = useCallback((selector: string, immediate = false) => {
    const isTop = selector === '#hero' || selector === '#top';
    const el = isTop ? null : document.querySelector<HTMLElement>(selector);
    if (!isTop && !el) return;

    const targetY = isTop
      ? 0
      : Math.max(0, Math.round(el!.getBoundingClientRect().top + window.scrollY - 56));

    window.scrollTo({ top: targetY, behavior: immediate ? 'auto' : 'smooth' });
  }, []);

  useEffect(() => {
    document.body.style.overflow = isModalOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isModalOpen]);

  useEffect(() => {
    // Chapter tracker via IntersectionObserver (discrete updates only)
    const sectionElements = CHAPTERS.map((ch) => document.getElementById(ch.id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );

    const chapterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const match = CHAPTERS.find((ch) => ch.id === entry.target.id);
          if (match) {
            if (refs.chapterRef.current) {
              refs.chapterRef.current.textContent = match.code;
            }
            onChapterRef.current?.(match.id);
          }
        });
      },
      { threshold: 0.25 },
    );
    sectionElements.forEach((el) => chapterObserver.observe(el));

    // One-shot reveal observer for legacy .reveal-frame elements
    const revealNodes = Array.from(document.querySelectorAll<HTMLElement>('.reveal-frame'));
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', 'true');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 },
    );
    revealNodes.forEach((el) => revealObserver.observe(el));

    let cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let rafPending = false;

    const updateFromScroll = () => {
      rafPending = false;
      const scrollY = window.scrollY;
      const progress = Math.min(1, Math.max(0, scrollY / cachedMaxScroll));
      scrollPhysics.scrollY = scrollY;
      scrollPhysics.progress = progress;

      if (refs.progressRef.current) {
        refs.progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }

      const nextBpm = Math.round(64 + progress * (190 - 64));
      if (nextBpm !== lastPrintedBpmRef.current && refs.bpmRef.current) {
        lastPrintedBpmRef.current = nextBpm;
        refs.bpmRef.current.textContent = `${nextBpm} BPM`;
      }
    };

    const onScroll = () => {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(updateFromScroll);
    };

    const onResize = () => {
      cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      ScrollTrigger.refresh();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    updateFromScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      chapterObserver.disconnect();
      revealObserver.disconnect();
    };
  }, [refs.bpmRef, refs.chapterRef, refs.progressRef]);

  return { scrollToTarget };
}
