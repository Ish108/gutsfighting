import { lazy, Suspense, useEffect, useRef, useState } from 'react';

const GamifiedLocationMapSection = lazy(() =>
  import('./GamifiedLocationMap').then((m) => ({
    default: m.GamifiedLocationMapSection,
  })),
);

interface LazyMapSlotProps {
  forceMount?: boolean;
}

/**
 * True IntersectionObserver gate for the 3D MapLibre map (~265 KiB JS + CSS).
 * Prevents React.lazy from fetching vendor-maplibre on initial page load;
 * mounts automatically 350px before entering viewport or when #location-map is targeted.
 */
export function LazyMapSlot({ forceMount = false }: LazyMapSlotProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [shouldMount, setShouldMount] = useState(
    () =>
      forceMount ||
      (typeof window !== 'undefined' && window.location.hash === '#location-map'),
  );

  useEffect(() => {
    if (forceMount && !shouldMount) {
      setShouldMount(true);
    }
  }, [forceMount, shouldMount]);

  useEffect(() => {
    if (shouldMount) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldMount(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMount(true);
          observer.disconnect();
        }
      },
      { rootMargin: '350px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldMount]);

  if (!shouldMount) {
    return (
      <section
        id="location-map"
        ref={sentinelRef}
        aria-label="Interactive 3D map of Guts Fight Club in Champa Gali, Saket"
        className="min-h-[620px] flex items-center justify-center hairline-b"
        style={{ backgroundColor: 'var(--bg)' }}
      >
        <div className="guts-wrap text-center space-y-2 py-20">
          <p className="font-mono-tech m-0" style={{ color: 'var(--accent-text)' }}>
            04B / 10 · 3D CHAMPA GALI MAP
          </p>
          <p className="font-display text-3xl sm:text-4xl m-0" style={{ color: 'var(--ink)' }}>
            Sultan Sadan, 276 Westend Marg, Saket
          </p>
          <p className="text-sm m-0" style={{ color: 'var(--muted)' }}>
            4 minutes from Saket Metro Station (Yellow Line, Gate 2) · Loading interactive 3D map…
          </p>
        </div>
      </section>
    );
  }

  return (
    <Suspense
      fallback={
        <div
          id="location-map"
          className="min-h-[620px]"
          style={{ backgroundColor: 'var(--bg)' }}
          aria-hidden="true"
        />
      }
    >
      <GamifiedLocationMapSection />
    </Suspense>
  );
}
