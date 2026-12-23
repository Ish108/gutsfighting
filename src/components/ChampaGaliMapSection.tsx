import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Crosshair, Minus, Navigation, Phone, Plus, RotateCcw } from 'lucide-react';
import type { Map as MapLibreMap, Marker as MapLibreMarker, StyleSpecification } from 'maplibre-gl';
import { CLUB_META } from '../data/gutsData';
import 'maplibre-gl/dist/maplibre-gl.css';
import '../styles/champaGaliMap.css';

type MapPhase = 'overview' | 'flying' | 'locked';

const DELHI_CENTER: [number, number] = [77.209, 28.6139];
const CLUB_CENTER: [number, number] = [77.1972, 28.5186];

const WALKING_ROUTE: [number, number][] = [
  [77.2015, 28.5206], // Saket Metro Gate 2
  [77.1994, 28.5197], // Westend Marg entry
  [77.1981, 28.5189], // Champa Gali approach
  [77.1972, 28.5186], // Sultan Sadan, 276 Westend Marg
];

const LANDMARKS = [
  {
    id: 'saket-metro',
    name: 'Saket Metro Station',
    code: 'METRO · YELLOW LINE',
    coords: [77.2015, 28.5206] as [number, number],
  },
  {
    id: 'champa-gali-lane',
    name: 'Champa Gali Lane',
    code: 'LANDMARK · WESTEND MARG',
    coords: [77.1965, 28.5192] as [number, number],
  },
];

const MAP_COPY = {
  eyebrow: 'FIND THE MAT · SOUTH DELHI · 3D TACTICAL MAP',
  heading: 'Champa Gali, New Delhi.',
  subcopy:
    'Four minutes from Saket Metro Gate 2 on Westend Marg. Inspect the 3D walking route to Sultan Sadan—gloves and 180-inch wraps are waiting on the floor for Round One Free.',
  overviewHudTitle: 'NEW DELHI // CLICK MAP TO LOCK CHAMPA GALI',
  overviewPrompt: 'NEW DELHI // ZOOMING TO CHAMPA GALI',
  overviewCta: 'Locate Guts Fight Club',
  flyingHudTitle: 'ACQUIRING TARGET // WESTEND MARG · CHAMPA GALI',
  lockedHudTitle: 'TARGET LOCKED // SULTAN SADAN, 276, WESTEND MARG',
  replayLabel: 'Replay Fly-In',
  openMapsLabel: 'Open in Google Maps',
  markerCallout: 'GUTS FIGHT CLUB // CHAMPA GALI',
  radarLabel: 'SOUTH DELHI SECTOR',
  fallbackBadge: 'TACTICAL VECTOR FALLBACK // SOUTH DELHI',
} as const;

const DARK_RASTER_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    'esri-dark-base': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 16,
      attribution: 'Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap contributors',
    },
    'esri-dark-labels': {
      type: 'raster',
      tiles: [
        'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
      ],
      tileSize: 256,
      maxzoom: 16,
    },
  },
  layers: [
    {
      id: 'esri-dark-base-layer',
      type: 'raster',
      source: 'esri-dark-base',
      minzoom: 0,
      maxzoom: 20,
      paint: {
        'raster-contrast': 0.14,
        'raster-brightness-min': 0.04,
      },
    },
    {
      id: 'esri-dark-labels-layer',
      type: 'raster',
      source: 'esri-dark-labels',
      minzoom: 0,
      maxzoom: 20,
      paint: {
        'raster-opacity': 0.92,
      },
    },
  ],
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

function formatCoords(lat: number, lng: number, zoom: number, pitch: number): string {
  return `${lat.toFixed(4)}° N · ${lng.toFixed(4)}° E · Z ${zoom.toFixed(1)} · P ${Math.round(pitch)}°`;
}

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl'),
    );
  } catch {
    return false;
  }
}

/**
 * Interactive 3D MapLibre GL section (#location-map) ported from the Guts Fight Club prototype.
 * Lazily boots MapLibre GL only when scrolled near viewport (zero initial hero load cost),
 * drives coordinate telemetry & 3D orbit strictly via refs (zero React setState in rAF),
 * pauses off-screen and in hidden tabs, and degrades cleanly to a 3D-tilted tactical SVG fallback.
 */
export function ChampaGaliMapSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const coordsTextRef = useRef<HTMLSpanElement | null>(null);
  const markerElsRef = useRef<HTMLElement[]>([]);
  const markersRef = useRef<MapLibreMarker[]>([]);

  const mapReadyRef = useRef(false);
  const phaseRef = useRef<MapPhase>('overview');
  const inViewRef = useRef(false);
  const hasAutoFlownRef = useRef(false);
  const pendingAutoFlyRef = useRef(false);
  const userInteractedRef = useRef(false);
  const orbitRafRef = useRef<number | null>(null);
  const orbitLastTimeRef = useRef(0);
  const autoFlyTimerRef = useRef<number | null>(null);
  const replayTimerRef = useRef<number | null>(null);
  const flyGuardTimerRef = useRef<number | null>(null);

  const [phase, setPhase] = useState<MapPhase>('overview');
  const [is3D, setIs3D] = useState(true);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [shouldBootMap, setShouldBootMap] = useState(false);

  const fallbackRef = useRef(false);
  fallbackRef.current = fallbackMode;
  const is3DRef = useRef(true);
  is3DRef.current = is3D;

  const updateCoordsDom = useCallback((lat: number, lng: number, zoom: number, pitch: number) => {
    if (coordsTextRef.current) {
      coordsTextRef.current.textContent = formatCoords(lat, lng, zoom, pitch);
    }
  }, []);

  const setMapPhase = useCallback((next: MapPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const setMarkersVisible = useCallback((visible: boolean) => {
    const val = visible ? 'true' : 'false';
    markerElsRef.current.forEach((el) => el.setAttribute('data-visible', val));
  }, []);

  const stopOrbit = useCallback(() => {
    if (orbitRafRef.current !== null) {
      window.cancelAnimationFrame(orbitRafRef.current);
      orbitRafRef.current = null;
    }
    orbitLastTimeRef.current = 0;
  }, []);

  const startOrbit = useCallback(() => {
    stopOrbit();
    if (
      fallbackRef.current ||
      userInteractedRef.current ||
      phaseRef.current !== 'locked' ||
      !inViewRef.current ||
      document.hidden ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !mapRef.current
    ) {
      return;
    }

    const degPerSec = 2.4;
    const step = (now: number) => {
      if (
        phaseRef.current !== 'locked' ||
        !inViewRef.current ||
        document.hidden ||
        userInteractedRef.current ||
        !mapRef.current
      ) {
        stopOrbit();
        return;
      }
      if (orbitLastTimeRef.current === 0) orbitLastTimeRef.current = now;
      const dt = Math.min((now - orbitLastTimeRef.current) / 1000, 0.08);
      orbitLastTimeRef.current = now;
      if (dt > 0) {
        mapRef.current.setBearing(mapRef.current.getBearing() + degPerSec * dt);
      }
      orbitRafRef.current = window.requestAnimationFrame(step);
    };
    orbitRafRef.current = window.requestAnimationFrame(step);
  }, [stopOrbit]);

  const clearTimers = useCallback(() => {
    if (autoFlyTimerRef.current !== null) {
      window.clearTimeout(autoFlyTimerRef.current);
      autoFlyTimerRef.current = null;
    }
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
    if (flyGuardTimerRef.current !== null) {
      window.clearTimeout(flyGuardTimerRef.current);
      flyGuardTimerRef.current = null;
    }
  }, []);

  const flyToClub = useCallback(() => {
    clearTimers();
    stopOrbit();
    hasAutoFlownRef.current = true;
    pendingAutoFlyRef.current = false;
    userInteractedRef.current = false;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const flyDuration = prefersReduced ? 0 : 3200;
    const targetPitch = is3DRef.current ? 48 : 0;
    const map = mapRef.current;

    if (fallbackRef.current || !map) {
      if (prefersReduced) {
        setMapPhase('locked');
        updateCoordsDom(CLUB_CENTER[1], CLUB_CENTER[0], 15.8, targetPitch);
        return;
      }
      setMapPhase('flying');
      flyGuardTimerRef.current = window.setTimeout(() => {
        setMapPhase('locked');
        updateCoordsDom(CLUB_CENTER[1], CLUB_CENTER[0], 15.8, targetPitch);
      }, 720);
      return;
    }

    if (prefersReduced) {
      map.stop();
      map.jumpTo({
        center: [...CLUB_CENTER],
        zoom: 15.8,
        pitch: targetPitch,
        bearing: -12,
      });
      setMarkersVisible(true);
      setMapPhase('locked');
      updateCoordsDom(CLUB_CENTER[1], CLUB_CENTER[0], 15.8, targetPitch);
      return;
    }

    map.stop();
    setMapPhase('flying');
    setMarkersVisible(false);

    const onLock = () => {
      if (phaseRef.current !== 'flying') return;
      if (flyGuardTimerRef.current !== null) {
        window.clearTimeout(flyGuardTimerRef.current);
        flyGuardTimerRef.current = null;
      }
      setMarkersVisible(true);
      setMapPhase('locked');
      startOrbit();
    };

    map.once('moveend', onLock);
    map.easeTo({
      center: [...CLUB_CENTER],
      zoom: 15.8,
      pitch: targetPitch,
      bearing: -12,
      duration: flyDuration,
      easing: easeInOutCubic,
      essential: true,
    });
    flyGuardTimerRef.current = window.setTimeout(onLock, flyDuration + 280);
  }, [clearTimers, setMapPhase, setMarkersVisible, startOrbit, stopOrbit, updateCoordsDom]);

  const scheduleAutoFly = useCallback(() => {
    if (autoFlyTimerRef.current !== null) return;
    hasAutoFlownRef.current = true;
    autoFlyTimerRef.current = window.setTimeout(() => {
      autoFlyTimerRef.current = null;
      if (phaseRef.current === 'overview' && inViewRef.current) {
        flyToClub();
      }
    }, 220);
  }, [flyToClub]);

  const handleLocateClick = useCallback(() => {
    if (phaseRef.current !== 'flying') {
      flyToClub();
    }
  }, [flyToClub]);

  const handleReplay = useCallback(() => {
    clearTimers();
    stopOrbit();
    userInteractedRef.current = false;
    setIs3D(true);
    is3DRef.current = true;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const map = mapRef.current;

    if (fallbackRef.current || !map) {
      setMarkersVisible(false);
      setMapPhase('overview');
      updateCoordsDom(DELHI_CENTER[1], DELHI_CENTER[0], 10.2, 0);
      if (prefersReduced) {
        setMapPhase('locked');
        return;
      }
      replayTimerRef.current = window.setTimeout(() => flyToClub(), 480);
      return;
    }

    map.stop();
    setMarkersVisible(false);
    setMapPhase('overview');

    if (prefersReduced) {
      map.jumpTo({ center: [...DELHI_CENTER], zoom: 10.2, pitch: 0, bearing: 0 });
      replayTimerRef.current = window.setTimeout(() => flyToClub(), 80);
      return;
    }

    map.easeTo({
      center: [...DELHI_CENTER],
      zoom: 10.2,
      pitch: 0,
      bearing: 0,
      duration: 900,
      easing: easeInOutCubic,
      essential: true,
    });
    replayTimerRef.current = window.setTimeout(() => {
      replayTimerRef.current = null;
      flyToClub();
    }, 1120);
  }, [clearTimers, flyToClub, setMapPhase, setMarkersVisible, stopOrbit, updateCoordsDom]);

  const handleZoom = useCallback(
    (delta: number) => {
      const map = mapRef.current;
      if (!map || fallbackRef.current) return;
      userInteractedRef.current = true;
      stopOrbit();
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const targetZoom = Math.max(9.2, Math.min(18.6, map.getZoom() + 0.85 * delta));
      if (prefersReduced) {
        map.jumpTo({ zoom: targetZoom });
      } else {
        map.easeTo({ zoom: targetZoom, duration: 480, easing: easeOutQuart, essential: true });
      }
    },
    [stopOrbit],
  );

  const handleToggle3D = useCallback(() => {
    const next = !is3DRef.current;
    is3DRef.current = next;
    setIs3D(next);
    const map = mapRef.current;
    if (!map || fallbackRef.current) return;
    userInteractedRef.current = true;
    stopOrbit();
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targetPitch = next ? 48 : 0;
    if (prefersReduced) {
      map.jumpTo({ pitch: targetPitch });
    } else {
      map.easeTo({ pitch: targetPitch, duration: 480, easing: easeOutQuart, essential: true });
    }
  }, [stopOrbit]);

  const handleRecenter = useCallback(() => {
    if (phaseRef.current === 'overview') {
      flyToClub();
      return;
    }
    const map = mapRef.current;
    if (!map || fallbackRef.current) {
      handleReplay();
      return;
    }
    stopOrbit();
    userInteractedRef.current = false;
    const targetPitch = is3DRef.current ? 48 : 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      map.stop();
      map.jumpTo({ center: [...CLUB_CENTER], zoom: 15.8, pitch: targetPitch, bearing: -12 });
      setMarkersVisible(true);
      setMapPhase('locked');
      return;
    }
    map.stop();
    map.once('moveend', () => {
      if (phaseRef.current === 'locked') startOrbit();
    });
    map.easeTo({
      center: [...CLUB_CENTER],
      zoom: 15.8,
      pitch: targetPitch,
      bearing: -12,
      duration: 720,
      easing: easeInOutCubic,
      essential: true,
    });
  }, [flyToClub, handleReplay, setMapPhase, setMarkersVisible, startOrbit, stopOrbit]);

  // Pause 3D orbit when browser tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        stopOrbit();
      } else if (phaseRef.current === 'locked' && inViewRef.current && !userInteractedRef.current) {
        startOrbit();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [startOrbit, stopOrbit]);

  // Lazy-boot observer: only download MapLibre GL when user scrolls near #location-map
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldBootMap(true);
      return;
    }
    const bootObs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setShouldBootMap(true);
          bootObs.disconnect();
        }
      },
      { rootMargin: '420px 0px' },
    );
    bootObs.observe(el);
    return () => bootObs.disconnect();
  }, []);

  // Viewport observer: trigger auto fly-in & pause/resume 3D orbit off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        const visible = entry.isIntersecting;
        inViewRef.current = visible;
        if (!visible) {
          stopOrbit();
          return;
        }
        if (phaseRef.current === 'locked' && !userInteractedRef.current) {
          startOrbit();
        }
        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (
          entry.intersectionRatio >= 0.35 &&
          !hasAutoFlownRef.current &&
          phaseRef.current === 'overview' &&
          !prefersReduced
        ) {
          if (mapReadyRef.current || fallbackRef.current) {
            scheduleAutoFly();
          } else {
            pendingAutoFlyRef.current = true;
          }
        }
      },
      { threshold: [0, 0.15, 0.35, 0.65] },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [scheduleAutoFly, startOrbit, stopOrbit]);

  // Dynamically initialize MapLibre GL once shouldBootMap flips true
  useEffect(() => {
    if (!shouldBootMap || !canvasHostRef.current) return;
    updateCoordsDom(DELHI_CENTER[1], DELHI_CENTER[0], 10.2, 0);

    if (!hasWebGLSupport()) {
      setFallbackMode(true);
      return;
    }

    let cancelled = false;
    let resizeObs: ResizeObserver | null = null;
    const onUserDrag = () => {
      if (phaseRef.current === 'locked') {
        userInteractedRef.current = true;
        stopOrbit();
      }
    };

    void (async () => {
      try {
        const maplibregl = await import('maplibre-gl');
        if (cancelled || !canvasHostRef.current) return;

        const map = new maplibregl.Map({
          container: canvasHostRef.current,
          style: DARK_RASTER_STYLE,
          center: [...DELHI_CENTER],
          zoom: 10.2,
          pitch: 0,
          bearing: 0,
          fadeDuration: 0,
          maxTileCacheSize: 160,
          canvasContextAttributes: { antialias: true },
          renderWorldCopies: false,
          scrollZoom: false,
          attributionControl: false,
        });

        mapRef.current = map;
        map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');

        map.on('move', () => {
          const c = map.getCenter();
          updateCoordsDom(c.lat, c.lng, map.getZoom(), map.getPitch());
        });
        map.on('mousedown', onUserDrag);
        map.on('touchstart', onUserDrag);
        map.on('dragstart', onUserDrag);

        const initOverlay = () => {
          if (cancelled || mapReadyRef.current) return;
          mapReadyRef.current = true;

          try {
            if (!map.getSource('guts-walking-route')) {
              map.addSource('guts-walking-route', {
                type: 'geojson',
                data: {
                  type: 'FeatureCollection',
                  features: [
                    {
                      type: 'Feature',
                      properties: { role: 'route' },
                      geometry: {
                        type: 'LineString',
                        coordinates: WALKING_ROUTE.map((pt) => [pt[0], pt[1]]),
                      },
                    },
                    {
                      type: 'Feature',
                      properties: { role: 'origin' },
                      geometry: {
                        type: 'Point',
                        coordinates: [WALKING_ROUTE[0][0], WALKING_ROUTE[0][1]],
                      },
                    },
                  ],
                },
              });

              map.addLayer({
                id: 'guts-route-glow',
                type: 'line',
                source: 'guts-walking-route',
                filter: ['==', ['get', 'role'], 'route'],
                layout: { 'line-join': 'round', 'line-cap': 'round' },
                paint: {
                  'line-color': 'rgba(184, 41, 41, 0.5)',
                  'line-width': 9,
                  'line-blur': 4,
                  'line-opacity': 0.9,
                },
              });

              map.addLayer({
                id: 'guts-route-line',
                type: 'line',
                source: 'guts-walking-route',
                filter: ['==', ['get', 'role'], 'route'],
                layout: { 'line-join': 'round', 'line-cap': 'round' },
                paint: {
                  'line-color': '#B82929',
                  'line-width': 3,
                  'line-dasharray': [2.2, 1.4],
                  'line-opacity': 1,
                },
              });

              map.addLayer({
                id: 'guts-route-origin',
                type: 'circle',
                source: 'guts-walking-route',
                filter: ['==', ['get', 'role'], 'origin'],
                paint: {
                  'circle-radius': 5,
                  'circle-color': '#C9A66B',
                  'circle-stroke-color': '#B82929',
                  'circle-stroke-width': 2,
                },
              });
            }
          } catch {
            // Keep markers active even if custom route layer cannot attach
          }

          // Club target marker
          const clubEl = document.createElement('div');
          clubEl.className = 'map-club-marker';
          clubEl.setAttribute('data-visible', 'false');
          clubEl.setAttribute('role', 'img');
          clubEl.setAttribute('aria-label', MAP_COPY.markerCallout);

          const pulse = document.createElement('span');
          pulse.className = 'map-club-marker-pulse';
          const core = document.createElement('span');
          core.className = 'map-club-marker-core';
          const callout = document.createElement('span');
          callout.className = 'map-club-marker-callout';
          callout.textContent = MAP_COPY.markerCallout;
          clubEl.append(pulse, core, callout);

          const clubMarker = new maplibregl.Marker({ element: clubEl, anchor: 'center' })
            .setLngLat([...CLUB_CENTER])
            .addTo(map);

          const domEls: HTMLElement[] = [clubEl];
          const instances: MapLibreMarker[] = [clubMarker];

          // Saket Metro landmark marker
          const metro = LANDMARKS[0];
          if (metro) {
            const lmEl = document.createElement('div');
            lmEl.className = 'map-landmark-marker';
            lmEl.setAttribute('data-visible', 'false');

            const tick = document.createElement('span');
            tick.className = 'map-landmark-tick';
            const label = document.createElement('span');
            label.className = 'map-landmark-label';
            const nameEl = document.createElement('span');
            nameEl.className = 'map-landmark-name';
            nameEl.textContent = metro.name;
            const codeEl = document.createElement('span');
            codeEl.className = 'map-landmark-code';
            codeEl.textContent = metro.code;
            label.append(nameEl, codeEl);
            lmEl.append(tick, label);

            const lmMarker = new maplibregl.Marker({ element: lmEl, anchor: 'left' })
              .setLngLat([...metro.coords])
              .addTo(map);
            domEls.push(lmEl);
            instances.push(lmMarker);
          }

          markerElsRef.current = domEls;
          markersRef.current = instances;

          if (phaseRef.current === 'locked') {
            setMarkersVisible(true);
            startOrbit();
          } else if (
            pendingAutoFlyRef.current &&
            inViewRef.current &&
            !hasAutoFlownRef.current &&
            !window.matchMedia('(prefers-reduced-motion: reduce)').matches
          ) {
            scheduleAutoFly();
          }
        };

        map.on('style.load', initOverlay);
        map.on('load', initOverlay);
        map.on('click', () => {
          if (phaseRef.current === 'overview') {
            flyToClub();
          } else if (phaseRef.current === 'locked') {
            onUserDrag();
          }
        });

        if (typeof ResizeObserver !== 'undefined' && canvasHostRef.current) {
          resizeObs = new ResizeObserver(() => {
            if (!cancelled && mapRef.current) mapRef.current.resize();
          });
          resizeObs.observe(canvasHostRef.current);
        }
      } catch {
        if (!cancelled) setFallbackMode(true);
      }
    })();

    return () => {
      cancelled = true;
      clearTimers();
      stopOrbit();
      resizeObs?.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      markerElsRef.current = [];
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      mapReadyRef.current = false;
    };
  }, [
    shouldBootMap,
    clearTimers,
    flyToClub,
    scheduleAutoFly,
    setMarkersVisible,
    startOrbit,
    stopOrbit,
    updateCoordsDom,
  ]);

  const isOverview = phase === 'overview';
  const isFlying = phase === 'flying';
  const isLocked = phase === 'locked';
  const hudTitle = isLocked
    ? MAP_COPY.lockedHudTitle
    : isFlying
      ? MAP_COPY.flyingHudTitle
      : MAP_COPY.overviewPrompt;

  const renderDockContent = () =>
    isLocked ? (
      <div className="map-locked-card">
        <div className="space-y-1.5">
          <span className="block font-mono-tech" style={{ color: 'var(--accent-text)' }}>
            {MAP_COPY.lockedHudTitle}
          </span>
          <span className="map-route-pill tabular-nums">
            <span className="map-route-pill-swatch" aria-hidden="true" />
            <span>SAKET METRO → CHAMPA GALI WALKING ROUTE</span>
          </span>
        </div>

        <address className="not-italic space-y-1 text-[13.5px] leading-[1.45]" style={{ color: 'var(--muted)' }}>
          <strong className="block font-mono text-[12px] tracking-[0.14em] uppercase" style={{ color: 'var(--ink)' }}>
            Guts Fight Club (Guts Boxing &amp; MMA)
          </strong>
          <span>{CLUB_META.addressFull}</span>
        </address>

        <div
          className="flex flex-wrap items-center gap-4 py-2 border-y"
          style={{ borderColor: 'var(--line)' }}
        >
          <a
            href={CLUB_META.phoneHref}
            className="inline-flex items-center gap-1.5 font-mono-tech no-underline hover:underline"
            style={{ color: 'var(--ink)' }}
          >
            <Phone size={13} style={{ color: 'var(--accent-text)' }} aria-hidden="true" />
            <span>{CLUB_META.phone}</span>
          </a>
          <a
            href={CLUB_META.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono-tech no-underline hover:underline"
            style={{ color: 'var(--brass)' }}
          >
            <span>{CLUB_META.instagram}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
          <button
            type="button"
            onClick={handleReplay}
            className="btn-ghost h-9 min-h-0 px-3.5 text-[11px]"
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>{MAP_COPY.replayLabel}</span>
          </button>
          <a
            href={CLUB_META.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-accent h-9 min-h-0 px-4 text-[11px] no-underline"
          >
            <span>{MAP_COPY.openMapsLabel}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    ) : (
      <div className="map-overview-bar">
        <div className="space-y-1">
          <span className="block font-mono-tech" style={{ color: 'var(--accent-text)' }}>
            GUTS FIGHT CLUB · CHAMPA GALI
          </span>
          <p className="m-0 font-mono text-[12.5px] tracking-[0.12em] uppercase" style={{ color: 'var(--ink)' }}>
            {MAP_COPY.overviewPrompt}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLocateClick}
          disabled={isFlying}
          className="btn-accent h-10 min-h-0 px-5 text-[11px] shrink-0"
        >
          <Navigation size={13} aria-hidden="true" />
          <span>{MAP_COPY.overviewCta}</span>
        </button>
      </div>
    );

  return (
    <section
      ref={sectionRef}
      id="location-map"
      aria-labelledby="champa-gali-map-heading"
      className="map-section py-16 md:py-24 hairline-b"
    >
      <div className="guts-wrap space-y-8">
        {/* Header Row */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-[66ch]">
            <p className="m-0 font-mono-tech" style={{ color: 'var(--brass)' }}>
              {MAP_COPY.eyebrow}
            </p>
            <h2
              id="champa-gali-map-heading"
              className="font-display text-[clamp(2.2rem,4.5vw,3.8rem)] leading-[1.0] m-0"
            >
              {MAP_COPY.heading}
            </h2>
            <p className="m-0 text-[15.5px] leading-[1.6]" style={{ color: 'var(--muted)' }}>
              {MAP_COPY.subcopy}
            </p>
          </div>

          <div className="map-header-telemetry shrink-0" aria-live="polite">
            <span
              className="map-telemetry-dot"
              data-locked={isLocked ? 'true' : 'false'}
              aria-hidden="true"
            />
            <span
              ref={coordsTextRef}
              className="font-mono-tech tabular-nums"
              style={{ color: 'var(--ink)' }}
            >
              {formatCoords(DELHI_CENTER[1], DELHI_CENTER[0], 10.2, 0)}
            </span>
          </div>
        </header>

        {/* Interactive 3D Map Viewport Frame */}
        <div
          className="map-viewport-frame"
          data-phase={phase}
          data-fallback={fallbackMode ? 'true' : 'false'}
        >
          <span className="map-bracket map-bracket-tl" aria-hidden="true" />
          <span className="map-bracket map-bracket-tr" aria-hidden="true" />
          <span className="map-bracket map-bracket-bl" aria-hidden="true" />
          <span className="map-bracket map-bracket-br" aria-hidden="true" />

          {fallbackMode ? (
            <div
              className="map-fallback-stage"
              data-phase={phase}
              onClick={() => isOverview && handleLocateClick()}
              role="region"
              aria-label="Tactical map of South Delhi and Champa Gali showing Guts Fight Club"
            >
              <div className="map-fallback-plane" data-phase={phase}>
                <svg
                  viewBox="0 0 1200 640"
                  preserveAspectRatio="xMidYMid slice"
                  className="map-fallback-svg"
                  aria-hidden="true"
                >
                  <g className="map-svg-grid">
                    <line x1="0" y1="128" x2="1200" y2="128" />
                    <line x1="0" y1="256" x2="1200" y2="256" />
                    <line x1="0" y1="384" x2="1200" y2="384" />
                    <line x1="0" y1="512" x2="1200" y2="512" />
                    <line x1="200" y1="0" x2="200" y2="640" />
                    <line x1="400" y1="0" x2="400" y2="640" />
                    <line x1="600" y1="0" x2="600" y2="640" />
                    <line x1="800" y1="0" x2="800" y2="640" />
                    <line x1="1000" y1="0" x2="1000" y2="640" />
                  </g>
                  <g className="map-svg-arterials">
                    <path d="M 40 165 L 490 218 L 910 248 L 1180 278" />
                    <path d="M 540 40 L 585 224 L 610 412 L 642 620" />
                    <path d="M 290 540 L 602 365 L 945 318" />
                  </g>
                  <g className="map-svg-blocks">
                    <rect x="488" y="266" width="84" height="58" />
                    <rect x="628" y="256" width="96" height="62" />
                    <rect x="506" y="346" width="76" height="68" />
                    <rect x="634" y="340" width="92" height="70" />
                    <rect x="748" y="272" width="110" height="52" />
                  </g>
                  <path
                    d="M 1180 148 L 830 226 L 610 230 L 310 185"
                    className="map-svg-metro"
                  />
                  <path
                    d="M 768 232 L 690 276 L 635 304 L 600 320"
                    className="map-svg-route-glow"
                  />
                  <path
                    d="M 768 232 L 690 276 L 635 304 L 600 320"
                    className="map-svg-route-line"
                  />
                  <g className="map-svg-crosshair">
                    <line x1="600" y1="240" x2="600" y2="400" />
                    <line x1="520" y1="320" x2="680" y2="320" />
                    <circle cx="600" cy="320" r="68" />
                  </g>
                </svg>

                <div
                  className="map-fallback-pin map-fallback-pin-club"
                  data-visible={isLocked ? 'true' : 'false'}
                >
                  <span className="map-club-marker-pulse" aria-hidden="true" />
                  <span className="map-club-marker-core" aria-hidden="true" />
                  <span className="map-club-marker-callout">{MAP_COPY.markerCallout}</span>
                </div>

                <div
                  className="map-fallback-pin map-fallback-pin-metro"
                  data-visible={isLocked ? 'true' : 'false'}
                >
                  <span className="map-landmark-tick" aria-hidden="true" />
                  <span className="map-landmark-label">
                    <span className="map-landmark-name">{LANDMARKS[0].name}</span>
                    <span className="map-landmark-code">{LANDMARKS[0].code}</span>
                  </span>
                </div>
              </div>
              <span className="map-fallback-badge">{MAP_COPY.fallbackBadge}</span>
            </div>
          ) : (
            <div
              ref={canvasHostRef}
              className="map-canvas-host"
              role="application"
              aria-label="Interactive 3D dark map of New Delhi smoothly zooming to Guts Fight Club in Champa Gali"
            />
          )}

          {isOverview && (
            <button
              type="button"
              onClick={handleLocateClick}
              className="map-radar-trigger"
              aria-label="SOUTH DELHI SECTOR — Zoom smoothly into Champa Gali to locate Guts Fight Club"
            >
              <span className="map-radar-ring" aria-hidden="true" />
              <span className="map-radar-pulse" aria-hidden="true" />
              <span className="map-radar-center-dot" aria-hidden="true" />
              <span className="map-radar-caption">{MAP_COPY.radarLabel}</span>
            </button>
          )}

          <div className="map-top-hud" aria-live="polite">
            <Crosshair className="map-hud-icon" aria-hidden="true" />
            <span className="map-top-hud-text tabular-nums">{hudTitle}</span>
          </div>

          {!fallbackMode && (
            <div className="map-ctrl-rail" role="group" aria-label="3D map camera controls">
              <button
                type="button"
                onClick={() => handleZoom(1)}
                className="map-ctrl-btn"
                aria-label="Zoom in map"
                title="Zoom in"
              >
                <Plus size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(-1)}
                className="map-ctrl-btn"
                aria-label="Zoom out map"
                title="Zoom out"
              >
                <Minus size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleToggle3D}
                data-active={is3D ? 'true' : 'false'}
                className="map-ctrl-btn map-ctrl-btn-text tabular-nums"
                aria-label={is3D ? '3D view active — switch to 2D top-down view' : '2D view active — switch to 3D tilted view'}
                aria-pressed={is3D}
                title={is3D ? '3D Tilt Active (48°)' : '2D Top-Down View (0°)'}
              >
                {is3D ? '3D' : '2D'}
              </button>
              <button
                type="button"
                onClick={handleRecenter}
                className="map-ctrl-btn"
                aria-label="Recenter camera on Guts Fight Club Champa Gali"
                title="Recenter on Champa Gali"
              >
                <RotateCcw size={14} aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Desktop Dock Overlay */}
          <div className="map-hud-dock-desktop" data-phase={phase}>
            {renderDockContent()}
          </div>
        </div>

        {/* Mobile Dock Below Frame */}
        <div className="map-hud-dock-mobile" data-phase={phase}>
          {renderDockContent()}
        </div>
      </div>
    </section>
  );
}
