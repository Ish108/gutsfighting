import { useCallback, useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import * as turf from '@turf/turf';
import { Check, Compass, Copy, ExternalLink, Navigation, RotateCcw } from 'lucide-react';
import { CLUB_META } from '../data/gutsData';
import { haptics } from '../utils/haptics';
import 'maplibre-gl/dist/maplibre-gl.css';

maplibregl.setWorkerUrl(maplibreWorkerUrl);

interface TacticalStage {
  id: number;
  code: string;
  label: string;
  center: [number, number];
  zoom: number;
  mobileZoom: number;
  pitch: number;
  bearing: number;
  altitudeLabel: string;
  statusText: string;
}

// MapLibre & Turf use [longitude, latitude] order
const INDIA_ORIGIN: [number, number] = [78.9629, 21.5937];
const CLUB_COORDS: [number, number] = [77.1972, 28.5186]; // Sultan Sadan, 276 Westend Marg, Champa Gali

const STAGES: TacticalStage[] = [
  {
    id: 0,
    code: '01',
    label: 'INDIA',
    center: INDIA_ORIGIN,
    zoom: 3.85,
    mobileZoom: 3.15,
    pitch: 0,
    bearing: 0,
    altitudeLabel: '3,200 KM ORBIT',
    statusText: 'SUBCONTINENT ACQUISITION · LOCKING NORTH VECTOR',
  },
  {
    id: 1,
    code: '02',
    label: 'DELHI NCR',
    center: [77.209, 28.6139],
    zoom: 7.2,
    mobileZoom: 6.5,
    pitch: 34,
    bearing: -10,
    altitudeLabel: '180 KM DESCENT',
    statusText: 'NATIONAL CAPITAL REGION · ENTERING SOUTH DELHI CORRIDOR',
  },
  {
    id: 2,
    code: '03',
    label: 'SAKET',
    center: [77.2015, 28.5206],
    zoom: 12.1,
    mobileZoom: 11.4,
    pitch: 46,
    bearing: -18,
    altitudeLabel: '12 KM APPROACH',
    statusText: 'SOUTH DELHI SECTOR · 4 MIN FROM SAKET METRO GATE 2',
  },
  {
    id: 3,
    code: '04',
    label: 'CHAMPA GALI',
    center: CLUB_COORDS,
    zoom: 16.2,
    mobileZoom: 15.6,
    pitch: 54,
    bearing: -24,
    altitudeLabel: '140M · TARGET LOCKED',
    statusText: 'TARGET LOCKED · SULTAN SADAN, 276 WESTEND MARG',
  },
];

const DARK_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';
const FALLBACK_STYLE = 'https://demotiles.maplibre.org/style.json';

function getStageZoom(stage: TacticalStage): number {
  if (typeof window !== 'undefined' && window.innerWidth < 640) {
    return stage.mobileZoom;
  }
  return stage.zoom;
}

export function GamifiedLocationMap() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const timersRef = useRef<number[]>([]);
  const hasAutoDroppedRef = useRef<boolean>(false);
  const mapReadyRef = useRef<boolean>(false);

  const [activeStage, setActiveStage] = useState<number>(0);
  const [mapReady, setMapReady] = useState<boolean>(false);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [isFlying, setIsFlying] = useState<boolean>(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const flyToStage = useCallback((stageIndex: number, duration = 1700) => {
    const map = mapRef.current;
    const st = STAGES[stageIndex];
    if (!map || !st) return;

    map.resize();
    setActiveStage(stageIndex);
    setIsFlying(stageIndex < 3);

    const targetZoom = getStageZoom(st);
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      map.jumpTo({
        center: st.center,
        zoom: targetZoom,
        pitch: st.pitch,
        bearing: st.bearing,
      });
      setIsFlying(false);
      return;
    }

    try {
      map.flyTo({
        center: st.center,
        zoom: targetZoom,
        pitch: st.pitch,
        bearing: st.bearing,
        duration,
        essential: true,
      });
    } catch {
      map.jumpTo({
        center: st.center,
        zoom: targetZoom,
        pitch: st.pitch,
        bearing: st.bearing,
      });
    }
  }, []);

  const runGamifiedDropSequence = useCallback(() => {
    clearTimers();
    const map = mapRef.current;
    if (!map) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      const target = STAGES[3];
      map.resize();
      setActiveStage(3);
      setIsFlying(false);
      map.jumpTo({
        center: target.center,
        zoom: getStageZoom(target),
        pitch: target.pitch,
        bearing: target.bearing,
      });
      return;
    }

    map.resize();
    setActiveStage(0);
    setIsFlying(true);
    map.jumpTo({
      center: STAGES[0].center,
      zoom: getStageZoom(STAGES[0]),
      pitch: STAGES[0].pitch,
      bearing: STAGES[0].bearing,
    });

    const t1 = window.setTimeout(() => flyToStage(1, 1600), 900);
    const t2 = window.setTimeout(() => flyToStage(2, 1600), 2650);
    const t3 = window.setTimeout(() => {
      flyToStage(3, 1800);
      const t4 = window.setTimeout(() => setIsFlying(false), 1800);
      timersRef.current.push(t4);
    }, 4400);

    timersRef.current.push(t1, t2, t3);
  }, [clearTimers, flyToStage]);

  // Initialize MapLibre GL + Turf.js GeoJSON tactical layers
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    let cancelled = false;
    let fallbackApplied = false;
    let map: maplibregl.Map;

    try {
      map = new maplibregl.Map({
        container,
        style: DARK_STYLE,
        center: INDIA_ORIGIN,
        zoom: getStageZoom(STAGES[0]),
        pitch: 0,
        bearing: 0,
        scrollZoom: false, // Prevents hijacking desktop wheel scroll
        cooperativeGestures: true, // Prevents 1-finger touch scroll hijacking on mobile/tablet
        touchZoomRotate: true,
        touchPitch: true,
        attributionControl: false,
      });
    } catch {
      setWebglFailed(true);
      setActiveStage(3);
      return;
    }

    mapRef.current = map;

    const handleResize = () => map.resize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    window.addEventListener('orientationchange', handleResize);

    const setupTacticalLayers = () => {
      if (cancelled) return;
      map.resize();

      // Guts Fight Club Night Mode palette: Aged Ring Brass + Lit Oxblood + Unbleached Canvas
      const lineStroke = '#C9A66B'; // Warm Ring Brass flight arc
      const primaryStroke = '#B82929'; // Lit Oxblood perimeter & halo
      const coreFill = '#F4F1EA'; // Unbleached Canvas center node
      const ringFill = 'rgba(184, 41, 41, 0.18)';

      try {
        // 1. Dashed Great-Circle Flight Arc from India Origin to Champa Gali
        const routeLine = turf.greatCircle(INDIA_ORIGIN, CLUB_COORDS, { npoints: 80 });
        if (!map.getSource('guts-vector')) {
          map.addSource('guts-vector', { type: 'geojson', data: routeLine });
          map.addLayer({
            id: 'guts-vector-line',
            type: 'line',
            source: 'guts-vector',
            paint: {
              'line-color': lineStroke,
              'line-width': 2,
              'line-dasharray': [3, 3],
              'line-opacity': 0.85,
            },
          });
        }

        // 2. 140-Meter GeoJSON Target Perimeter Ring around Sultan Sadan
        const targetPerimeter = turf.circle(CLUB_COORDS, 0.14, {
          steps: 48,
          units: 'kilometers',
        });
        if (!map.getSource('guts-perimeter')) {
          map.addSource('guts-perimeter', { type: 'geojson', data: targetPerimeter });
          map.addLayer({
            id: 'guts-perimeter-fill',
            type: 'fill',
            source: 'guts-perimeter',
            paint: {
              'fill-color': primaryStroke,
              'fill-opacity': 0.14,
            },
          });
          map.addLayer({
            id: 'guts-perimeter-stroke',
            type: 'line',
            source: 'guts-perimeter',
            paint: {
              'line-color': '#EC6B6B',
              'line-width': 1.8,
              'line-opacity': 0.82,
            },
          });
        }

        // 3. Glowing Origin & Venue Marker Nodes
        const markers = turf.featureCollection([
          turf.point(INDIA_ORIGIN, { title: 'INDIA SECTOR' }),
          turf.point(CLUB_COORDS, { title: 'GUTS FIGHT CLUB · CHAMPA GALI' }),
        ]);
        if (!map.getSource('guts-points')) {
          map.addSource('guts-points', { type: 'geojson', data: markers });
          map.addLayer({
            id: 'guts-points-outer',
            type: 'circle',
            source: 'guts-points',
            paint: {
              'circle-radius': 11,
              'circle-color': ringFill,
              'circle-stroke-color': primaryStroke,
              'circle-stroke-width': 1.8,
            },
          });
          map.addLayer({
            id: 'guts-points-core',
            type: 'circle',
            source: 'guts-points',
            paint: {
              'circle-radius': 4.5,
              'circle-color': coreFill,
            },
          });
        }
      } catch {
        // Non-fatal if style fallback reloads
      }

      setMapReady(true);
      mapReadyRef.current = true;

      if (mapContainerRef.current) {
        const rect = mapContainerRef.current.getBoundingClientRect();
        if (
          rect.top < window.innerHeight * 0.9 &&
          rect.bottom > 0 &&
          !hasAutoDroppedRef.current
        ) {
          hasAutoDroppedRef.current = true;
          runGamifiedDropSequence();
        }
      }
    };

    map.once('load', setupTacticalLayers);
    map.on('error', () => {
      if (!cancelled && !fallbackApplied && !mapReadyRef.current) {
        fallbackApplied = true;
        try {
          map.setStyle(FALLBACK_STYLE);
          map.once('styledata', setupTacticalLayers);
        } catch {
          setMapReady(true);
        }
      }
    });

    return () => {
      cancelled = true;
      window.removeEventListener('orientationchange', handleResize);
      ro.disconnect();
      clearTimers();
      map.remove();
      mapRef.current = null;
      mapReadyRef.current = false;
    };
  }, [clearTimers, runGamifiedDropSequence]);

  // Auto-trigger 4-stage drop once when user scrolls down to the Map viewport (works across mobile portrait, landscape & desktop)
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasAutoDroppedRef.current && mapReadyRef.current) {
          hasAutoDroppedRef.current = true;
          runGamifiedDropSequence();
        }
      },
      { threshold: 0.2 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [runGamifiedDropSequence]);

  const handleCopyAddress = async () => {
    haptics.tick();
    try {
      await navigator.clipboard.writeText(CLUB_META.addressFull);
      setCopied(true);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = CLUB_META.addressFull;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
    }
    window.setTimeout(() => setCopied(false), 2600);
  };

  const currentStage = STAGES[activeStage] || STAGES[0];

  return (
    <div ref={wrapperRef} className="w-full flex flex-col gap-3.5 sm:gap-4">
      {/* 1. Stage Checkpoints Bar + Replay Button (2x2 thumb grid on mobile, inline on sm+) */}
      <div
        className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 border p-2.5 sm:p-3"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5">
          {STAGES.map((stage, idx) => {
            const active = activeStage === idx;
            const passed = activeStage > idx;
            return (
              <button
                key={stage.code}
                type="button"
                onClick={() => {
                  haptics.tick();
                  clearTimers();
                  flyToStage(idx, 1250);
                }}
                aria-pressed={active}
                className="font-mono-tech flex items-center justify-center sm:justify-start gap-1.5 border px-2.5 min-h-[40px] sm:min-h-[34px] text-[10.5px] sm:text-[11px] tracking-[0.12em] sm:tracking-[0.14em] uppercase transition-colors duration-200 cursor-pointer"
                style={{
                  borderColor: active
                    ? 'var(--accent)'
                    : passed
                      ? 'var(--line-strong)'
                      : 'var(--line)',
                  backgroundColor: active ? 'var(--surface-elevated)' : 'transparent',
                  color: active ? 'var(--ink)' : passed ? 'var(--brass)' : 'var(--muted)',
                }}
              >
                <span
                  style={{
                    color: active ? 'var(--accent-text)' : 'inherit',
                    opacity: active ? 1 : 0.7,
                  }}
                >
                  {stage.code}
                </span>
                <span className="truncate">{stage.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            haptics.tick();
            runGamifiedDropSequence();
          }}
          className="font-mono-tech inline-flex w-full sm:w-auto items-center justify-center gap-1.5 border px-3 min-h-[40px] sm:min-h-[34px] text-[11px] tracking-[0.14em] uppercase transition-opacity duration-200 hover:opacity-85 cursor-pointer"
          style={{
            borderColor: 'var(--line-strong)',
            backgroundColor: 'var(--surface-elevated)',
            color: 'var(--ink)',
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" style={{ color: 'var(--brass)' }} />
          <span>Replay Drop</span>
        </button>
      </div>

      {/* 2. WebGL Map Viewport + Dead-Center Radar Crosshair + Telemetry HUD */}
      <div
        className="relative w-full h-[360px] sm:h-[440px] lg:h-[500px] overflow-hidden border"
        style={{
          borderColor: 'var(--line-strong)',
          backgroundColor: '#0E0D0C',
        }}
      >
        {webglFailed ? (
          <div className="h-full w-full flex flex-col items-center justify-center text-center p-6 space-y-3">
            <span className="font-mono-tech text-[10px]" style={{ color: 'var(--accent-text)' }}>
              SOUTH DELHI SECTOR · 28.5186° N, 77.1972° E
            </span>
            <p className="font-display text-2xl sm:text-3xl m-0" style={{ color: 'var(--ink)' }}>
              Sultan Sadan, 276 Westend Marg
            </p>
            <p className="text-xs sm:text-sm max-w-sm m-0" style={{ color: 'var(--muted)' }}>
              Champa Gali, Saket · 4 minutes from Saket Metro Gate 2. Tap below to open turn-by-turn
              directions.
            </p>
          </div>
        ) : (
          <div ref={mapContainerRef} className="h-full w-full" />
        )}

        {/* Dead-Center Crosshair & Radar Ping */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center">
            <div
              className="radar-ping absolute inset-2 rounded-full border"
              style={{ borderColor: 'var(--accent)' }}
            />
            <div
              className="absolute inset-4 sm:inset-5 rounded-full border"
              style={{ borderColor: 'var(--line-strong)' }}
            />
            <div
              className="h-2.5 w-2.5 rounded-full"
              style={{
                backgroundColor: 'var(--accent)',
                boxShadow: '0 0 14px rgba(184, 41, 41, 0.9)',
              }}
            />
            <span
              className="absolute top-0 left-0 h-2.5 w-2.5 sm:h-3 sm:w-3 border-t border-l"
              style={{ borderColor: 'var(--brass)' }}
            />
            <span
              className="absolute top-0 right-0 h-2.5 w-2.5 sm:h-3 sm:w-3 border-t border-r"
              style={{ borderColor: 'var(--brass)' }}
            />
            <span
              className="absolute bottom-0 left-0 h-2.5 w-2.5 sm:h-3 sm:w-3 border-b border-l"
              style={{ borderColor: 'var(--brass)' }}
            />
            <span
              className="absolute right-0 bottom-0 h-2.5 w-2.5 sm:h-3 sm:w-3 border-r border-b"
              style={{ borderColor: 'var(--brass)' }}
            />
          </div>
        </div>

        {/* Top-Left Live Altitude & Status HUD */}
        <div
          className="pointer-events-none absolute top-2.5 left-2.5 sm:top-3 sm:left-3 max-w-[calc(100%-20px)] sm:max-w-[72%] border px-2.5 py-1.5 sm:px-3 sm:py-2"
          style={{
            backgroundColor: 'rgba(17, 16, 15, 0.9)',
            borderColor: 'var(--line-strong)',
          }}
        >
          <div
            className="font-mono-tech flex items-center gap-1.5 sm:gap-2 text-[9.5px] sm:text-[10px] tracking-[0.16em] sm:tracking-[0.18em] uppercase"
            style={{ color: 'var(--brass)' }}
          >
            <Compass className={`h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 ${isFlying ? 'animate-spin' : ''}`} />
            <span>{currentStage.altitudeLabel}</span>
          </div>
          <p
            className="font-mono-tech mt-0.5 sm:mt-1 text-[10px] sm:text-[11px] tracking-[0.06em] sm:tracking-[0.08em] leading-snug m-0"
            style={{ color: 'var(--ink)' }}
          >
            {currentStage.statusText}
          </p>
        </div>

        {/* Bottom-Right GPS Coordinate Pill */}
        <div
          className="pointer-events-none absolute right-2.5 bottom-2.5 sm:right-3 sm:bottom-3 max-w-[calc(100%-20px)] border px-2.5 py-1 sm:px-3 sm:py-1.5"
          style={{
            backgroundColor: 'rgba(17, 16, 15, 0.9)',
            borderColor: 'var(--line)',
          }}
        >
          <span
            className="font-mono-tech text-[9.5px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.16em] whitespace-nowrap"
            style={{ color: 'var(--muted)' }}
          >
            28.5186° N · 77.1972° E ·{' '}
            <strong
              style={{
                color: mapReady ? 'var(--accent-text)' : 'var(--brass)',
                fontWeight: 500,
              }}
            >
              {webglFailed ? 'STATIC SECTOR' : mapReady ? 'LIVE VECTOR' : 'INITIALIZING'}
            </strong>
          </span>
        </div>
      </div>

      {/* 3. Verified Address Card + 1-Click Copy + Google Maps Link */}
      <div
        className="grid gap-4 border p-4 sm:p-5 sm:grid-cols-[1fr_auto] sm:items-center"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <div className="text-left space-y-1.5">
          <div
            className="font-mono-tech flex items-center gap-2 text-[10.5px] sm:text-[11px] tracking-[0.16em] uppercase"
            style={{ color: 'var(--brass)' }}
          >
            <Navigation className="h-3.5 w-3.5 shrink-0" />
            <span>Verified Floor Address · 4 Min from Saket Metro Gate 2</span>
          </div>
          <p
            className="text-sm sm:text-base leading-relaxed font-medium m-0"
            style={{ color: 'var(--ink)' }}
          >
            {CLUB_META.addressFull}
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:min-w-[225px]">
          <button
            type="button"
            onClick={handleCopyAddress}
            className="font-mono-tech inline-flex w-full items-center justify-center gap-2 border px-4 min-h-[44px] text-[11px] font-medium tracking-[0.14em] uppercase transition-opacity duration-200 hover:opacity-90 cursor-pointer"
            style={{
              backgroundColor: 'var(--accent)',
              color: '#F4F1EA',
              borderColor: 'var(--accent)',
            }}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Address Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Exact Address</span>
              </>
            )}
          </button>

          <a
            href={CLUB_META.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono-tech inline-flex w-full items-center justify-center gap-2 border px-4 min-h-[44px] text-[11px] tracking-[0.14em] uppercase transition-opacity duration-200 hover:opacity-85"
            style={{
              borderColor: 'var(--line-strong)',
              color: 'var(--ink)',
              backgroundColor: 'var(--surface-elevated)',
            }}
          >
            <span>Open in Google Maps</span>
            <ExternalLink className="h-3.5 w-3.5" style={{ color: 'var(--brass)' }} />
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * Editorial section wrapper (#location-map) matching Guts Fight Club's Swiss-editorial grid.
 */
export function GamifiedLocationMapSection() {
  return (
    <section
      id="location-map"
      aria-label="Interactive 3D tactical map of Guts Fight Club in Champa Gali, Saket"
      className="py-16 sm:py-24 lg:py-28 hairline-b"
      style={{ backgroundColor: 'var(--bg)' }}
    >
      <div className="guts-wrap space-y-8 sm:space-y-10">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>04B / 10</span>
              <span style={{ color: 'var(--ink)' }}>3D TACTICAL MAP</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              152 BPM · ORBITAL DROP TO CHAMPA GALI
            </div>
          </div>
          <div className="h-px w-full" style={{ backgroundColor: 'var(--line)' }} />
        </div>

        {/* Section Intro */}
        <div className="grid gap-3.5 sm:gap-4 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <h2
            className="font-display text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[1.0] m-0"
            style={{ color: 'var(--ink)' }}
          >
            Champa Gali, New Delhi.
          </h2>
          <p className="text-sm sm:text-base leading-relaxed m-0" style={{ color: 'var(--muted)' }}>
            Four minutes from Saket Metro Gate 2 on Westend Marg. Watch the 4-stage 3D drop from
            India orbit straight onto Sultan Sadan, or tap any checkpoint below to inspect the
            corridor.
          </p>
        </div>

        <GamifiedLocationMap />
      </div>
    </section>
  );
}
