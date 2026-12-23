import { useRef, useState } from 'react';
import { RotateCw } from 'lucide-react';
import { CLUB_META } from '../data/gutsData';
import { haptics } from '../utils/haptics';

export type FoilEditionId = 'obsidian' | 'oxblood' | 'titanium';

export interface FoilEdition {
  id: FoilEditionId;
  label: string;
  tier: string;
  serialPrefix: string;
  bg: string;
  border: string;
  ink: string;
  muted: string;
  accent: string;
}

export const FOIL_EDITIONS: FoilEdition[] = [
  {
    id: 'obsidian',
    label: 'Obsidian',
    tier: 'ROUND ONE · CORNER PASS',
    serialPrefix: 'GFC-OBS',
    bg: 'radial-gradient(circle at 18% 15%, #26221e 0%, #12100e 58%, #090807 100%)',
    border: 'rgba(176, 141, 87, 0.55)',
    ink: '#F4F1EA',
    muted: '#9A948C',
    accent: '#B08D57',
  },
  {
    id: 'oxblood',
    label: 'Oxblood',
    tier: 'FIGHT CAMP · COMPETITOR',
    serialPrefix: 'GFC-OXB',
    bg: 'radial-gradient(circle at 20% 18%, #5b1414 0%, #2a0a0a 56%, #130505 100%)',
    border: 'rgba(232, 212, 162, 0.52)',
    ink: '#F7F3EC',
    muted: '#C8A8A2',
    accent: '#E8D4A2',
  },
  {
    id: 'titanium',
    label: 'Steel',
    tier: 'FOUNDING MEMBER · SAKET',
    serialPrefix: 'GFC-STL',
    bg: 'radial-gradient(circle at 22% 16%, #343330 0%, #1d1c1a 58%, #121110 100%)',
    border: 'rgba(244, 241, 234, 0.45)',
    ink: '#F7F4EE',
    muted: '#A8A39B',
    accent: '#D8C39A',
  },
];

interface FoilPassCardProps {
  holderName: string;
  discipline: string;
  batchLabel: string;
  serialCode?: string;
  editionId: FoilEditionId;
  onEditionChange?: (id: FoilEditionId) => void;
  showEditionPicker?: boolean;
}

/**
 * Reusable interactive 3D Metallic Holographic Foil Fighter Pass card.
 * Works on both desktop hover and mobile finger-tilt with zero React setState on pointer move.
 */
export function FoilPassCard({
  holderName,
  discipline,
  batchLabel,
  serialCode = 'GUTS-2026',
  editionId,
  onEditionChange,
  showEditionPicker = false,
}: FoilPassCardProps) {
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const draggedRef = useRef(false);
  const startRef = useRef({ x: 0, y: 0 });
  const [flipped, setFlipped] = useState(false);

  const edition = FOIL_EDITIONS.find((e) => e.id === editionId) ?? FOIL_EDITIONS[0];
  const displayName = holderName.trim() || 'Your Name on Canvas';

  const applyTilt = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    if (e.pointerType === 'touch') {
      const dist = Math.hypot(e.clientX - startRef.current.x, e.clientY - startRef.current.y);
      if (dist > 8) draggedRef.current = true;
    }
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    const rx = (0.5 - py) * 16;
    const ry = (px - 0.5) * 20;
    const angle = 105 + px * 55 + py * 25;

    el.style.setProperty('--foil-rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--foil-ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--foil-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--foil-y', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--foil-bg-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--foil-bg-y', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--foil-angle', `${angle.toFixed(1)}deg`);
    el.style.setProperty('--foil-o', '0.82');
  };

  const resetTilt = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--foil-rx', '0deg');
    el.style.setProperty('--foil-ry', '0deg');
    el.style.setProperty('--foil-bg-x', '50%');
    el.style.setProperty('--foil-bg-y', '50%');
    el.style.setProperty('--foil-o', '0.32');
  };

  const toggleFlip = () => {
    if (draggedRef.current) {
      draggedRef.current = false;
      return;
    }
    haptics.tap();
    setFlipped((prev) => !prev);
  };

  return (
    <div className="space-y-3">
      <div
        className="guts-foil-scene w-full touch-pan-y"
        onPointerDown={(e) => {
          if (e.pointerType === 'touch') {
            draggedRef.current = false;
            startRef.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerMove={applyTilt}
        onPointerUp={resetTilt}
        onPointerCancel={resetTilt}
        onPointerLeave={resetTilt}
      >
        <div ref={tiltRef} className="guts-foil-tilt">
          <div className="guts-foil-flipper" data-flipped={flipped}>
            {/* FRONT METALLIC FOIL FACE */}
            <div
              role="button"
              tabIndex={0}
              onClick={toggleFlip}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleFlip();
                }
              }}
              aria-label="Interactive 3D Metallic Foil Guts Trial Pass. Tap or click to flip."
              className="guts-foil-face aspect-[1.586/1] w-full rounded-[12px] border p-4 sm:p-5 flex flex-col justify-between cursor-pointer select-none"
              style={{
                background: edition.bg,
                borderColor: edition.border,
                color: edition.ink,
                boxShadow:
                  '0 24px 48px -22px rgba(10, 9, 8, 0.78), inset 0 1px 0 rgba(255,255,255,0.16)',
              }}
            >
              <span className="guts-foil-holo" aria-hidden="true" />
              <span className="guts-foil-glare" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-2.5 rounded-[8px] border"
                style={{ borderColor: 'rgba(244, 241, 234, 0.12)' }}
              />

              {/* Header */}
              <div
                className="relative z-10 flex items-start justify-between gap-3"
                style={{ transform: 'translateZ(18px)' }}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-1.5 font-mono-tech text-[9.5px]">
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: '#B82929' }}
                    />
                    <span className="truncate" style={{ color: edition.accent }}>
                      {edition.tier}
                    </span>
                  </div>
                  <div className="font-mono text-[11.5px] tracking-[0.22em] uppercase font-semibold">
                    GUTS TRIAL PASS
                  </div>
                </div>

                <div
                  className="w-9 h-9 rounded-full border p-0.5 shrink-0 overflow-hidden"
                  style={{ borderColor: edition.border, backgroundColor: '#0D0C0B' }}
                >
                  <img
                    src="/images/guts-logo.webp"
                    alt="Guts Fight Club crest"
                    width={32}
                    height={32}
                    className="w-full h-full rounded-full object-cover block"
                  />
                </div>
              </div>

              {/* Embossed Holder Name */}
              <div
                className="relative z-10 my-auto py-1 space-y-0.5"
                style={{ transform: 'translateZ(26px)' }}
              >
                <div className="font-mono-tech text-[9px]" style={{ color: edition.muted }}>
                  CORNER HOLDER
                </div>
                <div className="font-display guts-foil-emboss text-[clamp(1.45rem,4.5vw,2.05rem)] leading-[1.06] truncate">
                  {displayName}
                </div>
              </div>

              {/* Footer Telemetry */}
              <div
                className="relative z-10 pt-2.5 border-t flex items-end justify-between gap-2 font-mono-tech text-[9.5px]"
                style={{
                  borderColor: 'rgba(244, 241, 234, 0.14)',
                  transform: 'translateZ(16px)',
                }}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="min-w-0">
                    <div className="text-[8.5px]" style={{ color: edition.muted }}>
                      DISCIPLINE
                    </div>
                    <div className="truncate mt-0.5">{discipline.toUpperCase()}</div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[8.5px]" style={{ color: edition.muted }}>
                      LEVEL · BATCH
                    </div>
                    <div className="truncate mt-0.5">{batchLabel.toUpperCase()}</div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-[8.5px]" style={{ color: edition.muted }}>
                    PASS
                  </div>
                  <div className="mt-0.5" style={{ color: edition.accent }}>
                    #{serialCode}
                  </div>
                </div>
              </div>
            </div>

            {/* BACK METALLIC SPEC FACE */}
            <div
              role="button"
              tabIndex={0}
              onClick={toggleFlip}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleFlip();
                }
              }}
              aria-label="Back of Guts Trial Pass. Tap or click to return to front."
              className="guts-foil-back aspect-[1.586/1] w-full rounded-[12px] border p-4 sm:p-5 flex flex-col justify-between cursor-pointer select-none"
              style={{
                background: edition.bg,
                borderColor: edition.border,
                color: edition.ink,
                boxShadow:
                  '0 24px 48px -22px rgba(10, 9, 8, 0.78), inset 0 1px 0 rgba(255,255,255,0.14)',
              }}
            >
              <span className="guts-foil-holo" aria-hidden="true" />
              <div
                className="relative z-10 -mx-4 sm:-mx-5 h-7 border-y flex items-center justify-between px-4 sm:px-5 font-mono-tech text-[9px]"
                style={{
                  backgroundColor: 'rgba(8, 7, 7, 0.84)',
                  borderColor: 'rgba(244, 241, 234, 0.14)',
                  color: edition.accent,
                }}
              >
                <span>ROUND ONE FREE · WRAPS &amp; GLOVES INCLUDED</span>
                <span>{CLUB_META.coordinates}</span>
              </div>

              <div className="relative z-10 space-y-2 my-auto py-1">
                <div className="font-mono-tech text-[9px]" style={{ color: edition.muted }}>
                  CHAMPA GALI · SAKET FLOOR ACCESS
                </div>
                <p className="text-[12px] leading-[1.5] m-0" style={{ color: edition.ink }}>
                  {CLUB_META.addressFull}
                </p>
              </div>

              <div
                className="relative z-10 pt-2.5 border-t flex items-center justify-between font-mono-tech text-[9px]"
                style={{ borderColor: 'rgba(244, 241, 234, 0.14)', color: edition.muted }}
              >
                <span>HARSH KAUSHIK · CHANDERBHAN SINGH</span>
                <span style={{ color: edition.accent }}>{CLUB_META.phone}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Finish Picker + Flip Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {showEditionPicker && onEditionChange ? (
          <div className="flex items-center gap-1.5">
            {FOIL_EDITIONS.map((item) => {
              const active = item.id === editionId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    haptics.tick();
                    onEditionChange(item.id);
                  }}
                  aria-pressed={active}
                  className="mobile-press h-7 px-2.5 border font-mono-tech text-[9.5px] cursor-pointer transition-colors"
                  style={{
                    borderColor: active ? item.accent : 'var(--line-strong)',
                    backgroundColor: active ? 'var(--surface-elevated)' : 'transparent',
                    color: active ? 'var(--ink)' : 'var(--muted)',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        ) : (
          <span className="font-mono-tech text-[9.5px]" style={{ color: 'var(--muted)' }}>
            TILT OR TAP TO FLIP 180°
          </span>
        )}

        <button
          type="button"
          onClick={() => {
            haptics.tap();
            setFlipped((prev) => !prev);
          }}
          className="mobile-press h-7 px-2.5 border bg-transparent inline-flex items-center gap-1.5 font-mono-tech text-[9.5px] cursor-pointer"
          style={{ borderColor: 'var(--line-strong)', color: 'var(--ink)' }}
        >
          <RotateCw size={10} />
          <span>{flipped ? 'Front' : 'Flip'}</span>
        </button>
      </div>
    </div>
  );
}
