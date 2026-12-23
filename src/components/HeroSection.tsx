import { useEffect, useState } from 'react';
import { ArrowDown, ArrowRight, Bell } from 'lucide-react';
import { CLUB_META, HERO_FRAMES } from '../data/gutsData';
import { gymAudioEngine } from '../utils/gymAudioEngine';

interface HeroSectionProps {
  onOpenTrial: () => void;
  onExploreDisciplines: () => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function HeroSection({ onOpenTrial, onExploreDisciplines }: HeroSectionProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [roundActive, setRoundActive] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);

  const currentFrame = HERO_FRAMES[activeIdx];

  useEffect(() => {
    if (!roundActive) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          gymAudioEngine.ringBell(0.24);
          setRoundActive(false);
          return 180;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [roundActive]);

  const handleToggleRound = () => {
    gymAudioEngine.ringBell(0.24);
    setRoundActive((prev) => {
      if (prev) return false;
      if (secondsLeft <= 1) setSecondsLeft(180);
      return true;
    });
  };

  return (
    <section
      id="hero"
      className="pt-14 min-h-screen flex flex-col justify-between hairline-b"
    >
      <div className="guts-wrap flex-1 flex flex-col justify-between py-6 md:py-9 gap-6">
        {/* Top Telemetry Line + Interactive Brass Round Bell */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 hairline-b hero-enter">
          <div className="flex items-center gap-3 font-mono-tech">
            <span style={{ color: 'var(--accent-text)' }}>64 BPM · RESTING</span>
            <span style={{ color: 'var(--muted)' }} className="hidden sm:inline">
              · FOUNDED BY CHANDERBHAN SINGH
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleRound}
              data-cursor={roundActive ? 'PAUSE ROUND' : 'RING BELL'}
              className="inline-flex items-center gap-2 h-7 px-2.5 border font-mono-tech cursor-pointer transition-colors duration-150 active:scale-[0.97]"
              style={{
                borderColor: roundActive ? 'var(--accent)' : 'var(--line-strong)',
                backgroundColor: roundActive ? 'var(--accent)' : 'transparent',
                color: roundActive ? '#F4F1EA' : 'var(--ink)',
              }}
              title="Ring the Saket brass bell and start a 3-minute boxing round timer"
            >
              <Bell size={11} strokeWidth={1.8} />
              <span>
                {roundActive ? `ROUND 01 · ${formatTimer(secondsLeft)}` : 'RING BELL · 03:00'}
              </span>
            </button>
            <span className="hidden md:inline font-mono-tech" style={{ color: 'var(--muted)' }}>
              {currentFrame.stamp}
            </span>
          </div>
        </div>

        {/* Main Asymmetric Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto">
          {/* Left Copy Column */}
          <div className="lg:col-span-5 space-y-6 hero-enter-delay-1">
            <h1 className="font-display text-[clamp(3.1rem,6.4vw,5.4rem)] leading-[0.95] m-0">
              Combat, stripped to the bone.
            </h1>

            <p
              className="text-[16.5px] md:text-[18px] leading-[1.6] max-w-[44ch] m-0"
              style={{ color: 'var(--muted)' }}
            >
              Old-school boxing and mixed martial arts in Saket. No mirrors, no ego—just
              footwork, timing, and honest rounds.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onOpenTrial}
                data-cursor="BOOK TRIAL"
                className="btn-primary"
              >
                <span>Book a trial round</span>
                <ArrowRight size={14} strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={onExploreDisciplines}
                data-cursor="EXPLORE"
                className="btn-ghost"
              >
                <span>Explore disciplines</span>
                <ArrowDown size={14} strokeWidth={1.6} />
              </button>
            </div>
          </div>

          {/* Right Framed Editorial Photograph — Clickable Filmstrip Cycle + Scrubbed Scroll Depth */}
          <div className="lg:col-span-7 hero-enter-delay-2">
            <button
              type="button"
              onClick={() => setActiveIdx((prev) => (prev + 1) % HERO_FRAMES.length)}
              data-cursor="NEXT FRAME"
              aria-label={`Current photograph: ${currentFrame.label}. Click to cycle archival frames.`}
              className="block w-full p-0 text-left bg-transparent relative overflow-hidden border photo-frame-zoom cursor-pointer"
              style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
            >
              <div data-hero-scrub className="will-change-transform">
                <img
                  key={currentFrame.id}
                  src={currentFrame.src}
                  alt={currentFrame.alt}
                  width={1280}
                  height={800}
                  fetchPriority="high"
                  className="w-full aspect-[16/10] object-cover block hero-frame-swap"
                />
              </div>
              <div
                className="absolute top-3 left-3 px-2.5 py-1 font-mono-tech"
                style={{
                  backgroundColor: 'rgba(17, 16, 15, 0.8)',
                  color: '#F4F1EA',
                }}
              >
                {currentFrame.stamp} · 0{activeIdx + 1}/0{HERO_FRAMES.length}
              </div>
              <div
                className="absolute bottom-3 right-3 px-2.5 py-1 font-mono-tech"
                style={{
                  backgroundColor: 'rgba(17, 16, 15, 0.8)',
                  color: '#F4F1EA',
                }}
              >
                {currentFrame.label}
              </div>
            </button>
          </div>
        </div>

        {/* Bottom Metadata & Filmstrip Strip */}
        <div className="pt-5 hairline-t flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-tech"
            style={{ color: 'var(--muted)' }}
          >
            <span>{CLUB_META.ringSpec}</span>
            <span aria-hidden="true">·</span>
            <span>Saket, South Delhi</span>
            <span aria-hidden="true">·</span>
            <span>{CLUB_META.coordinates}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Hero archival frames">
              {HERO_FRAMES.map((frame, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveIdx(idx)}
                    className="h-8 px-2.5 border font-mono-tech cursor-pointer transition-colors duration-150 active:scale-[0.97]"
                    style={{
                      borderColor: active ? 'var(--ink)' : 'var(--line)',
                      backgroundColor: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--bg)' : 'var(--muted)',
                    }}
                  >
                    {frame.stamp}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                const next = document.getElementById('manifesto');
                next?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono-tech bg-transparent border-0 cursor-pointer pl-3 border-l"
              style={{ borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              <span>Scroll</span>
              <ArrowDown size={12} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
