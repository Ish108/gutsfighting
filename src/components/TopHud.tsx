import type { RefObject } from 'react';
import { VolumeX } from 'lucide-react';

interface TopHudProps {
  visible: boolean;
  bpmRef: RefObject<HTMLSpanElement | null>;
  chapterRef: RefObject<HTMLSpanElement | null>;
  progressRef: RefObject<HTMLDivElement | null>;
  istTime: string;
  soundOn: boolean;
  onToggleSound: () => void;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onNavigate: (selector: string) => void;
}

const NAV_LINKS = [
  { label: 'Programs', href: '#disciplines' },
  { label: 'Location', href: '#location-map' },
  { label: 'Coaches', href: '#founder' },
  { label: 'FAQs', href: '#faq' },
] as const;

export function TopHud({
  visible,
  bpmRef,
  chapterRef,
  progressRef,
  istTime,
  soundOn,
  onToggleSound,
  menuOpen,
  onToggleMenu,
  onNavigate,
}: TopHudProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-14 hairline-b"
      style={{
        backgroundColor: 'var(--hud-bg)',
        transform: visible || menuOpen ? 'translate3d(0, 0, 0)' : 'translate3d(0, -100%, 0)',
        transition: 'transform 320ms var(--ease-out)',
      }}
    >
      <div className="guts-wrap h-full flex items-center justify-between gap-3">
        {/* Left: Official Crest + Wordmark + Location Tag */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('#hero');
          }}
          className="flex items-center gap-2.5 shrink-0 no-underline text-current"
          aria-label="Guts Fight Club — Return to top"
        >
          <img
            src="/images/guts-logo.webp"
            alt="Guts Fight Club crest"
            width={26}
            height={26}
            className="w-[26px] h-[26px] rounded-full object-cover shrink-0"
          />
          <span className="font-mono text-[13px] font-medium tracking-[0.18em] uppercase">
            GUTS
          </span>
          <span className="hidden 2xl:inline font-mono-tech" style={{ color: 'var(--muted)' }}>
            Boxing &amp; MMA · Saket
          </span>
        </a>

        {/* Center: Section Links */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.href);
              }}
              className="font-mono-tech no-underline transition-opacity duration-150 hover:opacity-100 opacity-75"
              style={{ color: 'var(--ink)' }}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Live Telemetry HUD */}
        <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
          {/* Dynamic Heart-Rate Readout (DOM-mutated via ref, zero React re-renders) */}
          <div
            className="flex items-center gap-2 pr-2.5 sm:pr-3.5 border-r"
            style={{ borderColor: 'var(--line)' }}
            title="Live session intensity telemetry"
          >
            <span className="bpm-dot shrink-0" aria-hidden="true" />
            <span className="font-mono-tech hidden xl:inline" style={{ color: 'var(--muted)' }}>
              <span ref={chapterRef}>00 / 10</span>
              {' · '}
            </span>
            <span className="font-mono-tech whitespace-nowrap">
              <span style={{ color: 'var(--muted)' }} className="hidden sm:inline">
                Now:{' '}
              </span>
              <span ref={bpmRef} className="tabular-nums font-medium">
                64 BPM
              </span>
            </span>
          </div>

          {/* Live IST Clock */}
          <div
            className="hidden md:flex items-center gap-1.5 pr-3.5 border-r font-mono-tech whitespace-nowrap"
            style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}
          >
            <span>Saket · {istTime} IST</span>
          </div>

          {/* Ambient Audio Pill with Live Micro Equalizer */}
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-2 h-8 px-2.5 border font-mono-tech cursor-pointer transition-colors duration-150 active:scale-[0.97]"
            style={{
              borderColor: soundOn ? 'var(--accent)' : 'var(--line-strong)',
              color: soundOn ? '#F4F1EA' : 'var(--ink)',
              backgroundColor: soundOn ? 'var(--accent)' : 'transparent',
            }}
            aria-pressed={soundOn}
            aria-label={soundOn ? 'Turn ambient gym audio off' : 'Turn ambient gym audio on'}
          >
            {soundOn ? (
              <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
                <span className="eq-bar eq-1" />
                <span className="eq-bar eq-2" />
                <span className="eq-bar eq-3" />
                <span className="eq-bar eq-4" />
              </span>
            ) : (
              <VolumeX size={13} strokeWidth={1.75} />
            )}
            <span className="hidden sm:inline">{soundOn ? 'Sound on' : 'Sound off'}</span>
          </button>

          {/* Editorial Menu Trigger */}
          <button
            type="button"
            onClick={onToggleMenu}
            aria-expanded={menuOpen}
            aria-controls="editorial-menu"
            className="inline-flex items-center justify-center h-8 px-3 border font-mono-tech cursor-pointer transition-colors duration-150 active:scale-[0.97]"
            style={{
              borderColor: 'var(--ink)',
              backgroundColor: menuOpen ? 'var(--ink)' : 'transparent',
              color: menuOpen ? 'var(--bg)' : 'var(--ink)',
            }}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {/* GPU-composited scroll progress hairline */}
      <div
        ref={progressRef}
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[1.5px] origin-left pointer-events-none"
        style={{
          backgroundColor: 'var(--accent)',
          transform: 'scaleX(0)',
        }}
      />
    </header>
  );
}
