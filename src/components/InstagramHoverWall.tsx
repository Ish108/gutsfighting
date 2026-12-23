import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, GripHorizontal, Play, X } from 'lucide-react';
import { GUTS_INSTAGRAM_FEED, type InstagramMediaItem } from '@/data/instagramFeed';
import { CLUB_META } from '@/data/gutsData';
import { AsciiInlineLoader } from './AsciiLoader';

interface TileProps {
  item: InstagramMediaItem;
  index: number;
  wasDraggedRef: React.MutableRefObject<boolean>;
  onSelect: (index: number) => void;
}

function FadingArchiveTile({ item, index, wasDraggedRef, onSelect }: TileProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const handleEnter = () => {
    if (videoRef.current) {
      void videoRef.current.play().catch(() => {});
    }
  };

  const handleLeave = () => {
    const vid = videoRef.current;
    if (vid) {
      window.setTimeout(() => {
        if (!vid.matches(':hover')) {
          vid.pause();
        }
      }, 900);
    }
  };

  return (
    <button
      type="button"
      onClick={() => {
        if (wasDraggedRef.current) return;
        onSelect(index);
      }}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      data-cursor={item.type === 'video' ? 'DRAG · PLAY' : 'DRAG · VIEW'}
      className="guts-reel-card group relative text-left p-0 border-0 bg-transparent cursor-grab active:cursor-grabbing select-none focus-visible:outline-none"
    >
      <span className="sr-only">{`${item.tag} — `}</span>
      {/* Luminous Oxblood Outer Mat Frame — ignites in 80ms on hover, fades out over 1.65s */}
      <span className="guts-reel-frame-glow" aria-hidden="true" />

      <div className="guts-reel-inner relative z-10 p-2.5 flex flex-col gap-2.5">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141312]">
          {item.type === 'video' ? (
            <video
              ref={videoRef}
              src={item.src}
              poster={item.poster}
              muted
              loop
              playsInline
              preload="metadata"
              draggable={false}
              className="guts-reel-media w-full h-full object-cover object-[center_25%] block pointer-events-none"
            />
          ) : (
            <img
              src={item.src}
              alt={item.alt}
              width={640}
              height={480}
              loading="lazy"
              draggable={false}
              className="guts-reel-media w-full h-full object-cover object-[center_25%] block pointer-events-none"
            />
          )}

          {item.type === 'video' && (
            <span
              className="absolute top-2 right-2 w-6 h-6 inline-flex items-center justify-center rounded-full"
              style={{ backgroundColor: 'rgba(17, 16, 15, 0.78)', color: '#F4F1EA' }}
              aria-hidden="true"
            >
              <Play size={10} fill="currentColor" />
            </span>
          )}
        </div>

        <div className="guts-reel-caption flex items-center justify-between gap-2 px-0.5 font-mono-tech">
          <span className="truncate">{item.title}</span>
          <span className="shrink-0">{item.year}</span>
        </div>
      </div>
    </button>
  );
}

export function InstagramHoverWall() {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const scrubTrackRef = useRef<HTMLDivElement | null>(null);
  const scrubFillRef = useRef<HTMLDivElement | null>(null);
  const scrubThumbRef = useRef<HTMLDivElement | null>(null);
  const frameReadoutRef = useRef<HTMLSpanElement | null>(null);
  const pctReadoutRef = useRef<HTMLSpanElement | null>(null);

  // Drag + inertia physics refs (ZERO React setState in pointermove/rAF loops)
  const isDraggingWallRef = useRef(false);
  const wasDraggedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const lastDragXRef = useRef(0);
  const velocityRef = useRef(0);
  const inertiaRafRef = useRef(0);
  const isScrubbingBarRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [mediaLoading, setMediaLoading] = useState(false);

  const activeItem = activeIndex !== null ? GUTS_INSTAGRAM_FEED[activeIndex] : null;

  // Sync the filmstrip scrubber bar & frame readout directly via DOM refs
  const syncScrubberUi = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const maxScroll = Math.max(1, scroller.scrollWidth - scroller.clientWidth);
    const pct = Math.min(1, Math.max(0, scroller.scrollLeft / maxScroll));

    if (scrubFillRef.current) {
      scrubFillRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
    }
    if (scrubThumbRef.current) {
      scrubThumbRef.current.style.left = `${(pct * 100).toFixed(2)}%`;
    }
    if (pctReadoutRef.current) {
      pctReadoutRef.current.textContent = `${String(Math.round(pct * 100)).padStart(3, '0')}%`;
    }
    if (frameReadoutRef.current) {
      const idx = Math.min(
        GUTS_INSTAGRAM_FEED.length - 1,
        Math.round(pct * (GUTS_INSTAGRAM_FEED.length - 1)),
      );
      const item = GUTS_INSTAGRAM_FEED[idx];
      frameReadoutRef.current.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(
        GUTS_INSTAGRAM_FEED.length,
      ).padStart(2, '0')} · ${item.title}`;
    }
  }, []);

  // Scroll listener: updates velocity skew & scrubber progress bar (ZERO setState)
  useEffect(() => {
    const scroller = scrollerRef.current;
    const grid = gridRef.current;
    if (!scroller || !grid) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastLeft = scroller.scrollLeft;
    let resetTimer = 0;

    const onScroll = () => {
      syncScrubberUi();
      if (prefersReduced) return;
      const curr = scroller.scrollLeft;
      const delta = curr - lastLeft;
      lastLeft = curr;
      const skew = Math.max(-5.5, Math.min(5.5, -delta * 0.14));
      grid.style.setProperty('--reel-skew', `${skew.toFixed(2)}deg`);
      window.clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        grid.style.setProperty('--reel-skew', '0deg');
      }, 110);
    };

    syncScrubberUi();
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', syncScrubberUi, { passive: true });

    return () => {
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', syncScrubberUi);
      window.clearTimeout(resetTimer);
      if (inertiaRafRef.current) window.cancelAnimationFrame(inertiaRafRef.current);
    };
  }, [syncScrubberUi]);

  // Direct click-and-drag scrubbing on the photo wall with smooth momentum glide
  const handleWallPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    if (inertiaRafRef.current) {
      window.cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = 0;
    }

    isDraggingWallRef.current = true;
    wasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    lastDragXRef.current = e.clientX;
    dragStartScrollRef.current = scroller.scrollLeft;
    velocityRef.current = 0;
    scroller.setPointerCapture(e.pointerId);
  };

  const handleWallPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingWallRef.current) return;
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const dxTotal = e.clientX - dragStartXRef.current;
    if (Math.abs(dxTotal) > 6) {
      wasDraggedRef.current = true;
    }

    const dxStep = e.clientX - lastDragXRef.current;
    lastDragXRef.current = e.clientX;
    velocityRef.current = -dxStep * 1.25;
    scroller.scrollLeft = dragStartScrollRef.current - dxTotal * 1.18;
  };

  const handleWallPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingWallRef.current) return;
    isDraggingWallRef.current = false;
    const scroller = scrollerRef.current;
    if (scroller && scroller.hasPointerCapture(e.pointerId)) {
      scroller.releasePointerCapture(e.pointerId);
    }

    // Silky momentum glide after release
    if (Math.abs(velocityRef.current) > 1.2 && scroller) {
      const glide = () => {
        if (!scrollerRef.current) return;
        scrollerRef.current.scrollLeft += velocityRef.current;
        velocityRef.current *= 0.92;
        if (Math.abs(velocityRef.current) > 0.4) {
          inertiaRafRef.current = window.requestAnimationFrame(glide);
        } else {
          inertiaRafRef.current = 0;
        }
      };
      inertiaRafRef.current = window.requestAnimationFrame(glide);
    }

    // Clear drag flag after current click cycle resolves
    window.setTimeout(() => {
      wasDraggedRef.current = false;
    }, 60);
  };

  // Interactive 35mm Filmstrip Scrubber Bar beneath the wall
  const scrubToClientX = (clientX: number) => {
    const track = scrubTrackRef.current;
    const scroller = scrollerRef.current;
    if (!track || !scroller) return;
    const rect = track.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    const maxScroll = Math.max(0, scroller.scrollWidth - scroller.clientWidth);
    scroller.scrollLeft = pct * maxScroll;
  };

  const handleBarPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (inertiaRafRef.current) {
      window.cancelAnimationFrame(inertiaRafRef.current);
      inertiaRafRef.current = 0;
    }
    isScrubbingBarRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubToClientX(e.clientX);
  };

  const handleBarPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingBarRef.current) return;
    scrubToClientX(e.clientX);
  };

  const handleBarPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingBarRef.current) return;
    isScrubbingBarRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const scrollByColumns = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(320, el.clientWidth * 0.65), behavior: 'smooth' });
  };

  const handleSelectIndex = useCallback((idx: number) => {
    setMediaLoading(true);
    setActiveIndex(idx);
  }, []);

  const stepLightbox = useCallback((dir: -1 | 1) => {
    setMediaLoading(true);
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return (prev + dir + GUTS_INSTAGRAM_FEED.length) % GUTS_INSTAGRAM_FEED.length;
    });
  }, []);

  // Lightbox keyboard scrubbing (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, stepLightbox]);

  return (
    <section
      id="archive-wall"
      aria-label="Guts Saket Floor Archive & Instagram Reels"
      className="py-20 md:py-24 hairline-b relative overflow-hidden"
      style={{ backgroundColor: '#0D0C0B', color: '#F4F1EA' }}
    >
      <div className="guts-wrap space-y-10">
        {/* Header Bar */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>REELS &amp; ARCHIVE</span>
              <span style={{ color: '#9A948C' }}>· {CLUB_META.instagram}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline font-mono-tech" style={{ color: '#B08D57' }}>
                DRAG WALL OR SCRUB FILMSTRIP BELOW
              </span>
              <a
                href={CLUB_META.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono-tech no-underline hover:underline"
                style={{ color: '#F4F1EA' }}
              >
                <span>FOLLOW {CLUB_META.instagram}</span>
                <ArrowUpRight size={13} strokeWidth={1.7} />
              </a>
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'rgba(244, 241, 234, 0.14)' }}
          />
        </div>

        {/* Title Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h2
            data-reveal="line"
            className="font-display text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.0] m-0"
            style={{ color: '#F4F1EA' }}
          >
            From the Saket floor.
          </h2>
          <p className="text-[14.5px] m-0 max-w-[46ch]" style={{ color: '#9A948C' }}>
            Drag horizontally across the darkroom wall or scrub the filmstrip rail below to glide
            through rounds, wraps, and sessions. Click any frame to inspect.
          </p>
        </div>
      </div>

      {/* Full-Bleed Contact-Sheet Grid with Direct Click-Drag Scrub + Momentum */}
      <div className="relative mt-10">
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute inset-y-0 left-0 w-24 z-20"
          style={{ background: 'linear-gradient(to right, #0D0C0B, transparent)' }}
        />
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute inset-y-0 right-0 w-24 z-20"
          style={{ background: 'linear-gradient(to left, #0D0C0B, transparent)' }}
        />

        {/* Left / Right Pan Controls */}
        <button
          type="button"
          onClick={() => scrollByColumns(-1)}
          aria-label="Scroll archive left"
          className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border absolute left-5 top-1/2 -translate-y-1/2 z-30 cursor-pointer transition-colors duration-150 active:scale-[0.95]"
          style={{
            backgroundColor: 'rgba(17, 16, 15, 0.85)',
            borderColor: 'rgba(244, 241, 234, 0.2)',
            color: '#F4F1EA',
          }}
        >
          <ChevronLeft size={18} strokeWidth={1.6} />
        </button>

        <button
          type="button"
          onClick={() => scrollByColumns(1)}
          aria-label="Scroll archive right"
          className="hidden md:inline-flex items-center justify-center w-10 h-10 rounded-full border absolute right-5 top-1/2 -translate-y-1/2 z-30 cursor-pointer transition-colors duration-150 active:scale-[0.95]"
          style={{
            backgroundColor: 'rgba(17, 16, 15, 0.85)',
            borderColor: 'rgba(244, 241, 234, 0.2)',
            color: '#F4F1EA',
          }}
        >
          <ChevronRight size={18} strokeWidth={1.6} />
        </button>

        {/* Draggable 2-Row Horizontal Grid (Zero-setState Drag + Momentum + Velocity Skew) */}
        <div
          ref={scrollerRef}
          onPointerDown={handleWallPointerDown}
          onPointerMove={handleWallPointerMove}
          onPointerUp={handleWallPointerUp}
          onPointerCancel={handleWallPointerUp}
          className="guts-reel-scroller overflow-x-auto px-5 md:px-20 pb-2 touch-pan-y cursor-grab active:cursor-grabbing select-none"
        >
          <div
            ref={gridRef}
            className="guts-reel-velocity-grid grid grid-rows-2 grid-flow-col auto-cols-[240px] sm:auto-cols-[280px] lg:auto-cols-[310px] gap-4"
          >
            {GUTS_INSTAGRAM_FEED.map((item, idx) => (
              <FadingArchiveTile
                key={item.id}
                item={item}
                index={idx}
                wasDraggedRef={wasDraggedRef}
                onSelect={handleSelectIndex}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Tactile 35mm Filmstrip Scrubber Rail */}
      <div className="guts-wrap mt-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech">
          <span className="inline-flex items-center gap-2" style={{ color: '#B08D57' }}>
            <GripHorizontal size={14} />
            <span>SCRUB FILMSTRIP</span>
          </span>
          <span ref={frameReadoutRef} style={{ color: '#F4F1EA' }}>
            01 / 12 · RING DAWN
          </span>
          <span ref={pctReadoutRef} style={{ color: '#9A948C' }}>
            000%
          </span>
        </div>

        {/* Interactive Track */}
        <div
          ref={scrubTrackRef}
          role="slider"
          tabIndex={0}
          aria-label="Scrub Saket floor archive gallery"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          onPointerDown={handleBarPointerDown}
          onPointerMove={handleBarPointerMove}
          onPointerUp={handleBarPointerUp}
          onPointerCancel={handleBarPointerUp}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') scrollByColumns(1);
            else if (e.key === 'ArrowLeft') scrollByColumns(-1);
          }}
          data-cursor="SCRUB REEL"
          className="relative h-11 flex items-center cursor-ew-resize select-none touch-none border px-2"
          style={{
            borderColor: 'rgba(244, 241, 234, 0.16)',
            backgroundColor: '#141312',
          }}
        >
          {/* Sprocket Millimeter Ticks */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 inset-y-2 flex items-center justify-between"
          >
            {Array.from({ length: 25 }).map((_, i) => (
              <span
                key={i}
                className="block w-px"
                style={{
                  height: i % 4 === 0 ? '14px' : '7px',
                  backgroundColor:
                    i % 4 === 0 ? 'rgba(176, 141, 87, 0.45)' : 'rgba(244, 241, 234, 0.16)',
                }}
              />
            ))}
          </div>

          {/* Razor-Thin Crimson Track & Fill */}
          <div className="relative w-full h-[2px]" style={{ backgroundColor: 'rgba(244,241,234,0.14)' }}>
            <div
              ref={scrubFillRef}
              className="absolute inset-0 origin-left will-change-transform"
              style={{ backgroundColor: '#B82929', transform: 'scaleX(0)' }}
            />

            {/* Draggable Playhead Thumb */}
            <div
              ref={scrubThumbRef}
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-6 border flex items-center justify-center pointer-events-none"
              style={{
                left: '0%',
                backgroundColor: '#B82929',
                borderColor: '#F4F1EA',
                color: '#F4F1EA',
              }}
            >
              <span className="block w-px h-3 bg-[#F4F1EA] mx-[2px]" />
              <span className="block w-px h-3 bg-[#F4F1EA] mx-[2px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Darkroom Lightbox Modal with Prev/Next & Clickable Filmstrip Scrubber */}
      {activeItem && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          data-lenis-prevent
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 overflow-y-auto overscroll-contain"
          style={{ backgroundColor: 'rgba(8, 7, 7, 0.9)' }}
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="w-full max-w-[880px] border overflow-hidden"
            style={{ backgroundColor: '#141312', borderColor: 'rgba(244, 241, 234, 0.2)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-5 py-3.5 flex items-center justify-between border-b"
              style={{ borderColor: 'rgba(244, 241, 234, 0.12)' }}
            >
              <div className="flex items-center gap-3 font-mono-tech">
                <span style={{ color: 'var(--accent-text)' }}>
                  {String(activeIndex + 1).padStart(2, '0')} / {GUTS_INSTAGRAM_FEED.length} ·{' '}
                  {activeItem.title}
                </span>
                <span className="hidden sm:inline" style={{ color: '#9A948C' }}>
                  · {activeItem.tag}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous frame"
                  className="w-8 h-8 inline-flex items-center justify-center border bg-transparent cursor-pointer"
                  style={{ borderColor: 'rgba(244, 241, 234, 0.22)', color: '#F4F1EA' }}
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  aria-label="Next frame"
                  className="w-8 h-8 inline-flex items-center justify-center border bg-transparent cursor-pointer"
                  style={{ borderColor: 'rgba(244, 241, 234, 0.22)', color: '#F4F1EA' }}
                >
                  <ChevronRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  aria-label="Close lightbox"
                  className="w-8 h-8 inline-flex items-center justify-center border bg-transparent cursor-pointer ml-1"
                  style={{ borderColor: 'rgba(244, 241, 234, 0.22)', color: '#F4F1EA' }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="relative bg-black min-h-[260px] flex items-center justify-center">
              {mediaLoading && (
                <div className="absolute inset-0 z-10 p-4 flex items-center justify-center bg-[#0E0D0C]">
                  <AsciiInlineLoader
                    label={activeItem.type === 'video' ? 'BUFFERING FLOOR REEL' : 'DEVELOPING 35MM FRAME'}
                    sublabel={activeItem.tag}
                  />
                </div>
              )}
              {activeItem.type === 'video' ? (
                <video
                  key={activeItem.id}
                  src={activeItem.src}
                  poster={activeItem.poster}
                  controls
                  autoPlay
                  loop
                  playsInline
                  onLoadedData={() => setMediaLoading(false)}
                  onError={() => setMediaLoading(false)}
                  className="w-full max-h-[56vh] object-contain block"
                />
              ) : (
                <img
                  key={activeItem.id}
                  src={activeItem.src}
                  alt={activeItem.alt}
                  onLoad={() => setMediaLoading(false)}
                  onError={() => setMediaLoading(false)}
                  className="w-full max-h-[56vh] object-contain block"
                />
              )}
            </div>

            <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[rgba(244,241,234,0.1)]">
              <p className="text-[14.5px] m-0" style={{ color: '#D6D0C6' }}>
                {activeItem.caption}
              </p>
              <a
                href={activeItem.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-mono-tech shrink-0 no-underline hover:underline"
                style={{ color: '#F4F1EA' }}
              >
                <span>OPEN {CLUB_META.instagram}</span>
                <ArrowUpRight size={13} />
              </a>
            </div>

            {/* Bottom Miniature Contact-Sheet Scrubber */}
            <div className="px-4 py-3 flex items-center gap-2 overflow-x-auto guts-reel-scroller bg-[#0E0D0C]">
              {GUTS_INSTAGRAM_FEED.map((thumb, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <button
                    key={thumb.id}
                    type="button"
                    onClick={() => handleSelectIndex(idx)}
                    aria-label={`Jump to ${thumb.title}`}
                    className="relative shrink-0 w-16 aspect-[4/3] overflow-hidden border p-0 bg-black cursor-pointer transition-opacity duration-150"
                    style={{
                      borderColor: isCurrent ? '#B82929' : 'rgba(244, 241, 234, 0.18)',
                      opacity: isCurrent ? 1 : 0.48,
                    }}
                  >
                    <img
                      src={thumb.poster ?? thumb.src}
                      alt={thumb.title}
                      className="w-full h-full object-cover block"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
