import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, RotateCw, Sparkles } from 'lucide-react';
import { CLUB_META } from '../data/gutsData';
import { haptics } from '../utils/haptics';

type FoilEditionId = 'obsidian' | 'oxblood' | 'titanium';

interface FoilEdition {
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

const FOIL_EDITIONS: FoilEdition[] = [
  {
    id: 'obsidian',
    label: 'Obsidian & Brass',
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
    label: 'Oxblood Leather',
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
    label: 'Brushed Steel',
    tier: 'FOUNDING MEMBER · SAKET',
    serialPrefix: 'GFC-STL',
    bg: 'radial-gradient(circle at 22% 16%, #343330 0%, #1d1c1a 58%, #121110 100%)',
    border: 'rgba(244, 241, 234, 0.45)',
    ink: '#F7F4EE',
    muted: '#A8A39B',
    accent: '#D8C39A',
  },
];

const CARD_DISCIPLINES = ['Boxing', 'MMA', 'Muay Thai'] as const;

interface FoilPassSectionProps {
  onClaimPass: (discipline: string) => void;
}

/**
 * Interactive 3D Holographic Metallic Foil Fighter Pass Showcase.
 * Pointer tilt, prismatic foil angle, and specular glare mutate CSS custom properties
 * directly on the card DOM ref (ZERO React setState on mousemove).
 */
export function FoilPassSection({ onClaimPass }: FoilPassSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const isTouchingCardRef = useRef(false);
  const cardDraggedRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const [editionId, setEditionId] = useState<FoilEditionId>('obsidian');
  const [discipline, setDiscipline] = useState<(typeof CARD_DISCIPLINES)[number]>('Boxing');
  const [holderName, setHolderName] = useState('');
  const [flipped, setFlipped] = useState(false);
  const [gyroActive, setGyroActive] = useState(false);

  const edition = FOIL_EDITIONS.find((e) => e.id === editionId) ?? FOIL_EDITIONS[0];
  const displayName = holderName.trim() || 'Your Name on Canvas';

  const applyTilt = (px: number, py: number, opacity = 0.78) => {
    const el = tiltRef.current;
    if (!el) return;
    const rx = (0.5 - py) * 18;
    const ry = (px - 0.5) * 22;
    const angle = 105 + px * 55 + py * 25;

    el.style.setProperty('--foil-rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--foil-ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--foil-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--foil-y', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--foil-bg-x', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--foil-bg-y', `${(py * 100).toFixed(1)}%`);
    el.style.setProperty('--foil-angle', `${angle.toFixed(1)}deg`);
    el.style.setProperty('--foil-o', String(opacity));
  };

  // Mobile continuous scroll-driven metallic sheen (zero setState, pauses off-screen)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const section = sectionRef.current;
    if (!section) return;

    let visible = false;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(section);

    const onScroll = () => {
      if (!visible || isTouchingCardRef.current || gyroActive) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const t = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height)));
      const px = 0.15 + 0.7 * t;
      const py = 0.5 + 0.28 * Math.sin(t * Math.PI * 2);
      applyTilt(px, py, 0.72);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [gyroActive]);

  // Optional mobile gyroscope tilt listener (zero setState)
  useEffect(() => {
    if (!gyroActive) return;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (isTouchingCardRef.current) return;
      const gamma = Math.max(-35, Math.min(35, e.gamma ?? 0));
      const beta = Math.max(5, Math.min(75, e.beta ?? 40));
      const px = (gamma + 35) / 70;
      const py = (beta - 5) / 70;
      applyTilt(px, py, 0.85);
    };
    window.addEventListener('deviceorientation', onOrient, { passive: true });
    return () => window.removeEventListener('deviceorientation', onOrient);
  }, [gyroActive]);

  const handleToggleGyro = async () => {
    haptics.tick();
    if (gyroActive) {
      setGyroActive(false);
      return;
    }
    const DevOrient = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    if (typeof DevOrient?.requestPermission === 'function') {
      try {
        const res = await DevOrient.requestPermission();
        if (res === 'granted') setGyroActive(true);
      } catch {
        // User denied or insecure context
      }
    } else if ('DeviceOrientationEvent' in window) {
      setGyroActive(true);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') return;
    isTouchingCardRef.current = true;
    cardDraggedRef.current = false;
    touchStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    if (e.pointerType === 'touch') {
      const dist = Math.hypot(e.clientX - touchStartRef.current.x, e.clientY - touchStartRef.current.y);
      if (dist > 8) cardDraggedRef.current = true;
    }
    const rect = el.getBoundingClientRect();
    const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / Math.max(1, rect.height)));
    applyTilt(px, py, 0.82);
  };

  const handlePointerLeave = () => {
    isTouchingCardRef.current = false;
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--foil-rx', '0deg');
    el.style.setProperty('--foil-ry', '0deg');
    el.style.setProperty('--foil-bg-x', '50%');
    el.style.setProperty('--foil-bg-y', '50%');
    el.style.setProperty('--foil-o', '0.26');
  };

  const handleFlip = () => {
    if (cardDraggedRef.current) {
      cardDraggedRef.current = false;
      return;
    }
    haptics.tap();
    setFlipped((prev) => !prev);
  };

  return (
    <section
      ref={sectionRef}
      id="foil-pass"
      aria-label="Interactive Metallic Foil Fighter Pass"
      className="py-20 md:py-28 hairline-b"
      style={{ backgroundColor: 'var(--surface)' }}
    >
      <div className="guts-wrap space-y-12">
        {/* Header Bar */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>COLLECTOR CREDENTIAL</span>
              <span>METALLIC FOIL FIGHTER PASS</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              TILT TO CATCH LIGHT · CLICK TO FLIP 180°
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line-strong)' }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Interactive 3D Metallic Foil Card Stage */}
          <div className="lg:col-span-7 flex flex-col items-center gap-5">
            <div
              className="guts-foil-scene w-full max-w-[540px] touch-pan-y"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={() => {
                isTouchingCardRef.current = false;
              }}
              onPointerCancel={handlePointerLeave}
              onPointerLeave={handlePointerLeave}
            >
              <div ref={tiltRef} className="guts-foil-tilt">
                <div className="guts-foil-flipper" data-flipped={flipped}>
                  {/* FRONT FOIL FACE */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={handleFlip}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleFlip();
                      }
                    }}
                    data-cursor="TILT · FLIP FOIL"
                    className="guts-foil-face aspect-[1.586/1] w-full rounded-[14px] border p-6 sm:p-8 flex flex-col justify-between cursor-pointer select-none"
                    style={{
                      background: edition.bg,
                      borderColor: edition.border,
                      color: edition.ink,
                      boxShadow:
                        '0 34px 64px -26px rgba(10, 9, 8, 0.72), inset 0 1px 0 rgba(255,255,255,0.16)',
                    }}
                  >
                    <span className="sr-only">Interactive 3D Guts Fighter Pass — click to flip</span>
                    {/* Prismatic Foil & Overhead Specular Glare */}
                    <span className="guts-foil-holo" aria-hidden="true" />
                    <span className="guts-foil-glare" aria-hidden="true" />

                    {/* Inner Architectural Brass Registration Frame */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3 rounded-[9px] border"
                      style={{ borderColor: 'rgba(244, 241, 234, 0.12)' }}
                    />

                    {/* Card Header Row */}
                    <div
                      className="relative z-10 flex items-start justify-between gap-4"
                      style={{ transform: 'translateZ(22px)' }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-mono-tech">
                          <span
                            className="inline-block w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: '#B82929' }}
                          />
                          <span style={{ color: edition.accent }}>{edition.tier}</span>
                        </div>
                        <div className="font-mono text-[13px] tracking-[0.26em] uppercase font-semibold">
                          GUTS FIGHT CLUB
                        </div>
                      </div>

                      {/* Official Guts Fight Club Crest Emblem */}
                      <div
                        className="w-12 h-12 rounded-full border p-0.5 flex items-center justify-center shrink-0 overflow-hidden"
                        style={{
                          borderColor: edition.border,
                          backgroundColor: '#0D0C0B',
                        }}
                      >
                        <img
                          src="/images/guts-logo.webp"
                          alt="Guts Fight Club crest"
                          width={44}
                          height={44}
                          className="w-full h-full rounded-full object-cover block"
                        />
                      </div>
                    </div>

                    {/* Center Embossed Foil Holder Name */}
                    <div
                      className="relative z-10 my-auto py-2 space-y-1.5"
                      style={{ transform: 'translateZ(34px)' }}
                    >
                      <div className="font-mono-tech text-[10px]" style={{ color: edition.muted }}>
                        CORNER CREDENTIAL HOLDER
                      </div>
                      <div className="font-display guts-foil-emboss text-[clamp(1.75rem,3.6vw,2.7rem)] leading-[1.04] truncate">
                        {displayName}
                      </div>
                    </div>

                    {/* Card Footer Telemetry */}
                    <div
                      className="relative z-10 pt-3.5 border-t flex items-end justify-between gap-3"
                      style={{
                        borderColor: 'rgba(244, 241, 234, 0.14)',
                        transform: 'translateZ(20px)',
                      }}
                    >
                      <div className="flex items-center gap-5 font-mono-tech">
                        <div>
                          <div className="text-[9.5px]" style={{ color: edition.muted }}>
                            TRACK
                          </div>
                          <div className="mt-0.5">{discipline.toUpperCase()}</div>
                        </div>
                        <div>
                          <div className="text-[9.5px]" style={{ color: edition.muted }}>
                            FLOOR
                          </div>
                          <div className="mt-0.5">CHAMPA GALI</div>
                        </div>
                      </div>

                      <div className="text-right font-mono-tech">
                        <div className="text-[9.5px]" style={{ color: edition.muted }}>
                          SERIAL
                        </div>
                        <div className="mt-0.5" style={{ color: edition.accent }}>
                          {edition.serialPrefix}-2026
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BACK FOIL FACE */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setFlipped((prev) => !prev)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFlipped((prev) => !prev);
                      }
                    }}
                    data-cursor="FLIP FRONT"
                    className="guts-foil-back rounded-[14px] border p-6 sm:p-8 flex flex-col justify-between cursor-pointer select-none"
                    style={{
                      background: edition.bg,
                      borderColor: edition.border,
                      color: edition.ink,
                      boxShadow:
                        '0 34px 64px -26px rgba(10, 9, 8, 0.72), inset 0 1px 0 rgba(255,255,255,0.16)',
                    }}
                  >
                    <span className="sr-only">Back of Guts Fighter Pass — click to flip front</span>
                    <span className="guts-foil-holo" aria-hidden="true" />
                    <span className="guts-foil-glare" aria-hidden="true" />

                    {/* Magnetic Stripe */}
                    <div
                      className="relative z-10 -mx-6 sm:-mx-8 h-9 border-y flex items-center justify-between px-6 sm:px-8 font-mono-tech"
                      style={{
                        backgroundColor: 'rgba(5, 5, 5, 0.82)',
                        borderColor: 'rgba(176, 141, 87, 0.35)',
                        color: edition.accent,
                      }}
                    >
                      <span>AUTHORIZED CORNER ACCESS · ROUND ONE FREE</span>
                      <span>5.0 ★</span>
                    </div>

                    <div className="relative z-10 grid grid-cols-12 gap-4 items-center my-auto">
                      <div className="col-span-8 space-y-2 text-[12.5px] leading-[1.5]">
                        <div className="font-mono-tech" style={{ color: edition.accent }}>
                          FLOOR RULES · ZERO EGO
                        </div>
                        <p className="m-0" style={{ color: edition.muted }}>
                          Present this credential at Sultan Sadan, 276 Westend Marg, Champa Gali,
                          Saket. 180&quot; cotton wraps &amp; intro gloves included on Round One.
                        </p>
                      </div>
                      {/* Minimalist Architectural Barcode Graphic */}
                      <div className="col-span-4 flex flex-col items-end gap-1.5">
                        <div className="flex items-stretch gap-[2px] h-11 opacity-85">
                          {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2].map((w, i) => (
                            <span
                              key={i}
                              style={{
                                width: `${w * 2}px`,
                                backgroundColor: i % 5 === 0 ? edition.accent : edition.ink,
                              }}
                            />
                          ))}
                        </div>
                        <span className="font-mono-tech text-[9.5px]" style={{ color: edition.muted }}>
                          {CLUB_META.phone}
                        </span>
                      </div>
                    </div>

                    <div
                      className="relative z-10 pt-3 border-t flex items-center justify-between font-mono-tech text-[10px]"
                      style={{ borderColor: 'rgba(244, 241, 234, 0.14)', color: edition.muted }}
                    >
                      <span>HARSH KAUSHIK · CHANDERBHAN SINGH</span>
                      <span style={{ color: edition.accent }}>HEAD COACH · HARSH KAUSHIK</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  haptics.tap();
                  setFlipped((prev) => !prev);
                }}
                className="btn-ghost h-9 min-h-0 px-4 text-[11px]"
              >
                <RotateCw size={12} />
                <span>{flipped ? 'Flip to Front Foil' : 'Flip to Back Spec'}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleToggleGyro()}
                aria-pressed={gyroActive}
                className="md:hidden btn-ghost h-9 min-h-0 px-3.5 text-[11px]"
                style={
                  gyroActive
                    ? { borderColor: 'var(--accent)', color: 'var(--accent-text)' }
                    : undefined
                }
              >
                <Compass size={12} />
                <span>{gyroActive ? 'Tilt Sensor ON' : 'Enable Tilt Sensor'}</span>
              </button>
            </div>
          </div>

          {/* Right: Live Foil Edition & Name Personalizer */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 font-mono-tech" style={{ color: 'var(--brass)' }}>
                <Sparkles size={12} />
                <span>LIVE METALLIC EMBOSSING</span>
              </div>
              <h2
                data-reveal="line"
                className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-[1.02] m-0"
              >
                Stamp your name onto the floor.
              </h2>
              <p className="text-[15.5px] leading-[1.6] m-0" style={{ color: 'var(--muted)' }}>
                Emboss your name on a Round One Free pass for Guts Fight Club Saket—includes a full
                coached Boxing, MMA, or Muay Thai session with introductory gloves and 180-inch
                cotton wraps provided on arrival.
              </p>
            </div>

            {/* Live Name Input */}
            <div className="space-y-1.5">
              <label
                htmlFor="foil-holder-name"
                className="block font-mono-tech"
                style={{ color: 'var(--muted)' }}
              >
                01 · EMBOSS YOUR NAME
              </label>
              <input
                id="foil-holder-name"
                type="text"
                maxLength={28}
                value={holderName}
                onChange={(e) => setHolderName(e.target.value)}
                placeholder="Type your name (e.g. Kabir Verma)"
                className="w-full h-11 px-3.5 border text-[15px]"
                style={{
                  backgroundColor: 'var(--bg)',
                  borderColor: 'var(--line-strong)',
                  color: 'var(--ink)',
                }}
              />
            </div>

            {/* Foil Finish Picker */}
            <div className="space-y-2">
              <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                02 · SELECT FOIL FINISH
              </div>
              <div className="grid grid-cols-3 gap-2">
                {FOIL_EDITIONS.map((item) => {
                  const active = item.id === editionId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setEditionId(item.id)}
                      aria-pressed={active}
                      className="h-10 px-2 border font-mono-tech text-[10.5px] cursor-pointer transition-colors duration-150"
                      style={{
                        borderColor: active ? 'var(--ink)' : 'var(--line-strong)',
                        backgroundColor: active ? 'var(--ink)' : 'var(--bg)',
                        color: active ? 'var(--bg)' : 'var(--ink)',
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Discipline Stamp */}
            <div className="space-y-2">
              <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                03 · DISCIPLINE STAMP
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CARD_DISCIPLINES.map((disc) => {
                  const active = disc === discipline;
                  return (
                    <button
                      key={disc}
                      type="button"
                      onClick={() => setDiscipline(disc)}
                      aria-pressed={active}
                      className="h-10 px-2 border font-mono-tech cursor-pointer transition-colors duration-150"
                      style={{
                        borderColor: active ? 'var(--accent)' : 'var(--line-strong)',
                        backgroundColor: active ? 'var(--accent)' : 'var(--bg)',
                        color: active ? '#F4F1EA' : 'var(--ink)',
                      }}
                    >
                      {disc}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              data-magnetic="0.24"
              data-cursor="CLAIM FOIL PASS"
              onClick={() => onClaimPass(discipline)}
              className="btn-accent w-full min-h-[48px]"
            >
              <span>Claim {discipline} Round One Free</span>
              <ArrowRight size={14} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
