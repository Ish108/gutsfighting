import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Lightweight, zero-jank GSAP ScrollTrigger choreography on native browser scroll.
 * - One-shot GPU-only reveals (transform + opacity) that auto-dispose via once: true.
 * - Desktop pinned horizontal Method filmstrip with fastScrollEnd.
 * - Zero continuous per-frame parallax/skew thrashing or ResizeObserver refresh storms.
 */
export function useScrollChoreography() {
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      // 1. Architectural 1px hairlines drawing left-to-right on scroll entry
      gsap.utils.toArray<HTMLElement>('[data-reveal="hairline"]').forEach((line) => {
        gsap.fromTo(
          line,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            duration: 0.65,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: line,
              start: 'top 94%',
              once: true,
            },
          },
        );
      });

      // 2. Clean editorial text rises (fast GPU-only transform + opacity)
      gsap.utils.toArray<HTMLElement>('[data-reveal="line"]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: el,
              start: 'top 92%',
              once: true,
            },
          },
        );
      });

      // 3. Clean shutter opacity/scale reveal on archival photography
      gsap.utils.toArray<HTMLElement>('[data-reveal="curtain"]').forEach((frame) => {
        gsap.fromTo(
          frame,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: frame,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });

      // 4. Staggered groups
      gsap.utils.toArray<HTMLElement>('[data-reveal="stagger-group"]').forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>('[data-reveal="stagger-item"]');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 16, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: group,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });

      // 5. Scroll-scrubbed progression line (Chapter 07)
      const progTrack = document.querySelector<HTMLElement>('[data-scrub-progression]');
      if (progTrack) {
        gsap.fromTo(
          progTrack,
          { scaleX: 0, transformOrigin: 'left center' },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: '#progression',
              start: 'top 76%',
              end: 'bottom 58%',
              scrub: true,
            },
          },
        );
      }
    });

    // Desktop-only Pinned Horizontal Method Filmstrip (smooth native scroll lock)
    mm.add('(min-width: 1024px)', () => {
      const pinStage = document.querySelector<HTMLElement>('[data-method-pin]');
      const track = document.querySelector<HTMLElement>('[data-method-track]');
      const progressFill = document.querySelector<HTMLElement>('[data-method-progress]');

      if (pinStage && track) {
        const getScrollDistance = () =>
          Math.max(0, track.scrollWidth - pinStage.clientWidth + 64);

        gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinStage,
            start: 'top 56px',
            end: () => `+=${Math.max(960, getScrollDistance() * 1.15)}`,
            pin: true,
            scrub: 0.4,
            fastScrollEnd: true,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        if (progressFill) {
          gsap.fromTo(
            progressFill,
            { scaleX: 0, transformOrigin: 'left center' },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: pinStage,
                start: 'top 56px',
                end: () => `+=${Math.max(960, getScrollDistance() * 1.15)}`,
                scrub: 0.25,
                invalidateOnRefresh: true,
              },
            },
          );
        }
      }
    });

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 500);

    return () => {
      window.clearTimeout(refreshId);
      mm.revert();
      ctx.revert();
    };
  }, []);
}
