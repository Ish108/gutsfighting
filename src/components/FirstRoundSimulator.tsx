import { useState } from 'react';
import { ArrowRight, Bell, Flame, Volume2 } from 'lucide-react';
import { gymAudioEngine } from '../utils/gymAudioEngine';
import { haptics } from '../utils/haptics';

type SimDiscipline = 'Boxing' | 'MMA' | 'Muay Thai';

interface PhaseSpec {
  window: string;
  title: string;
  cue: 'bell' | 'jab-cross' | 'hook-burst' | 'heavy-bag';
  cueLabel: string;
  drills: Record<SimDiscipline, string>;
}

const PHASES: PhaseSpec[] = [
  {
    window: '00 – 10 MIN',
    title: 'Warm Up & Wrap Up',
    cue: 'bell',
    cueLabel: 'Ring First Bell',
    drills: {
      Boxing: '180" cotton hand wraps fitted personally by your coach, jump-rope cadence, and joint mobility.',
      MMA: 'Cotton wrap onboarding, hip-escape mobility, level-change footwork, and shoulder warm-up.',
      'Muay Thai': 'Hand wraps, Thai march rhythm, ankle/hip loosening, and stance balance checks.',
    },
  },
  {
    window: '10 – 25 MIN',
    title: 'Technique Breakdown',
    cue: 'jab-cross',
    cueLabel: 'Snap 1–2 Mitt Cue',
    drills: {
      Boxing: 'Orthodox/southpaw stance geometry, chin tuck, snapping the jab, and rear-foot cross rotation.',
      MMA: 'Strikes into collar-tie frames, sprawl timing, and clean cage-wall underhook entries.',
      'Muay Thai': 'Lead teep distance control, shin check mechanics, and hip-turn roundhouse balance.',
    },
  },
  {
    window: '25 – 45 MIN',
    title: 'Pads & Heavy Bag Work',
    cue: 'hook-burst',
    cueLabel: 'Fire 1–2–3 Combo',
    drills: {
      Boxing: 'Live focus-mitt combinations with coach feedback + structured 3-minute heavy leather bag rounds.',
      MMA: '5-minute pad-to-takedown chains, ground-and-pound posture drills, and heavy bag volume.',
      'Muay Thai': 'Thai pad roundhouse combinations, knee entries, and banana-bag rhythm intervals.',
    },
  },
  {
    window: '45 – 60 MIN',
    title: 'Conditioning & Cooldown',
    cue: 'heavy-bag',
    cueLabel: 'Heavy Burnout Shot',
    drills: {
      Boxing: 'Fighter core armor, shadow-breath down-regulation, and shoulder/wrist decompression.',
      MMA: 'Alactic positional burnout intervals, neck durability work, and guided mat stretch.',
      'Muay Thai': '10-kick burnout cadence, rotational core work, and calm diaphragm cooldown.',
    },
  },
];

interface FirstRoundSimulatorProps {
  onLockRound: (discipline: string, experienceIdx: number) => void;
}

/**
 * Interactive "Build Your First Round (0–60 Min)" Simulator.
 * Based on gutsfightclub.com's real minute-by-minute first class, wired to live Web Audio
 * synthesized pad/bag/bell cues and direct pre-fill into TrialDrawer.
 */
export function FirstRoundSimulator({ onLockRound }: FirstRoundSimulatorProps) {
  const [discipline, setDiscipline] = useState<SimDiscipline>('Boxing');
  const [bpm, setBpm] = useState<number>(145);
  const [phaseIdx, setPhaseIdx] = useState<number>(2);
  const [lastCueHit, setLastCueHit] = useState<string>('');
  const [pulseKey, setPulseKey] = useState<number>(0);

  const activePhase = PHASES[phaseIdx];
  const experienceIdx = bpm < 128 ? 0 : bpm < 156 ? 1 : bpm < 176 ? 2 : 3;
  const levelLabel =
    experienceIdx === 0
      ? '01 · First-Timer Pace'
      : experienceIdx === 1
        ? '02 · Technical Rhythm'
        : experienceIdx === 2
          ? '03 · High Output'
          : '04 · Fight Camp Pressure';

  const estCalories = Math.round(380 + (bpm - 115) * 4.4);
  const estRounds = bpm < 135 ? '6 × 3 MIN' : bpm < 165 ? '8 × 3 MIN' : '10 × 3 MIN';

  const triggerCue = (cue: PhaseSpec['cue'], label: string) => {
    gymAudioEngine.playComboCue(cue);
    haptics.impact();
    setLastCueHit(label);
    setPulseKey((k) => k + 1);
    window.setTimeout(() => {
      setLastCueHit((prev) => (prev === label ? '' : prev));
    }, 650);
  };

  return (
    <section
      id="round-simulator"
      aria-label="Interactive First Round Simulator"
      className="py-20 md:py-28 hairline-b"
      style={{ backgroundColor: 'var(--surface)' }}
    >
      <div className="guts-wrap space-y-12">
        {/* Header Bar */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>INTERACTIVE LAB</span>
              <span>BUILD YOUR FIRST ROUND · 00–60 MIN</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--brass)' }}>
              GLOVES &amp; WRAPS PROVIDED · ROUND ONE FREE
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line-strong)' }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Controls: Discipline + BPM Dial + Audio Pads */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h2
                data-reveal="line"
                className="font-display text-[clamp(2.2rem,4.2vw,3.5rem)] leading-[1.02] m-0"
              >
                Your first 60 minutes, calibrated live.
              </h2>
              <p className="text-[15.5px] leading-[1.6] m-0" style={{ color: 'var(--muted)' }}>
                Wondering what happens in your free trial class in Saket? Pick Boxing, MMA, or Muay
                Thai, set your starting pace, and preview the exact 60-minute coached onboarding—with
                zero hard sparring on day one.
              </p>
            </div>

            {/* Discipline Selector */}
            <div className="space-y-2.5">
              <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                01 · CHOOSE DISCIPLINE
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Boxing', 'MMA', 'Muay Thai'] as const).map((item) => {
                  const active = discipline === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setDiscipline(item);
                        gymAudioEngine.playComboCue('jab-cross');
                      }}
                      aria-pressed={active}
                      className="h-11 px-3 border font-mono-tech cursor-pointer transition-colors duration-150 active:scale-[0.97]"
                      style={{
                        borderColor: active ? 'var(--accent)' : 'var(--line-strong)',
                        backgroundColor: active ? 'var(--accent)' : 'var(--bg)',
                        color: active ? '#F4F1EA' : 'var(--ink)',
                      }}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Intensity BPM Scrubber */}
            <div
              className="p-5 border space-y-4"
              style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--bg)' }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                  02 · TARGET ROUND OUTPUT
                </span>
                <span className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
                  {bpm} BPM · {levelLabel}
                </span>
              </div>

              <input
                type="range"
                min={115}
                max={190}
                step={5}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                aria-label="Target first round heart rate in BPM"
                className="guts-range"
              />

              <div className="grid grid-cols-3 gap-3 pt-3 hairline-t font-mono-tech">
                <div>
                  <div style={{ color: 'var(--muted)' }}>ROUNDS</div>
                  <div className="mt-0.5 text-[13px]" style={{ color: 'var(--ink)' }}>
                    {estRounds}
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--muted)' }}>EST. BURN</div>
                  <div className="mt-0.5 text-[13px]" style={{ color: 'var(--ink)' }}>
                    ~{estCalories} KCAL
                  </div>
                </div>
                <div>
                  <div style={{ color: 'var(--muted)' }}>SPARRING</div>
                  <div className="mt-0.5 text-[13px]" style={{ color: 'var(--brass)' }}>
                    {bpm >= 175 ? 'OPTIONAL' : 'ZERO HIT'}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Tactile Sound Pads */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between font-mono-tech" style={{ color: 'var(--muted)' }}>
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 size={12} /> 03 · TEST FLOOR ACOUSTICS (WEB AUDIO)
                </span>
                {lastCueHit && <span style={{ color: 'var(--accent-text)' }}>● {lastCueHit}</span>}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { cue: 'bell' as const, label: 'Ring Bell', icon: Bell },
                  { cue: 'jab-cross' as const, label: '1–2 Mitts', icon: Flame },
                  { cue: 'hook-burst' as const, label: '1–2–3 Hook', icon: Flame },
                  { cue: 'heavy-bag' as const, label: 'Heavy Bag', icon: Flame },
                ].map(({ cue, label, icon: Icon }) => (
                  <button
                    key={cue}
                    type="button"
                    onClick={() => triggerCue(cue, label)}
                    className="relative overflow-hidden h-11 px-2.5 border font-mono-tech inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors duration-150 active:scale-[0.95]"
                    style={{
                      borderColor: lastCueHit === label ? 'var(--accent)' : 'var(--line-strong)',
                      backgroundColor: lastCueHit === label ? 'var(--ink)' : 'var(--bg)',
                      color: lastCueHit === label ? 'var(--bg)' : 'var(--ink)',
                    }}
                  >
                    {lastCueHit === label && (
                      <span
                        key={pulseKey}
                        aria-hidden="true"
                        className="impact-shockwave pointer-events-none absolute top-1/2 left-1/2 w-12 h-12 rounded-full border-2"
                        style={{ borderColor: 'var(--accent)' }}
                      />
                    )}
                    <Icon size={11} className="relative z-10" />
                    <span className="relative z-10">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Live Minute-by-Minute Interactive Timeline Console */}
          <div
            data-perspective-rise
            className="lg:col-span-7 border flex flex-col justify-between"
            style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--bg)' }}
          >
            {/* 4 Minute Blocks */}
            <div
              className="grid grid-cols-2 sm:grid-cols-4 border-b"
              style={{ borderColor: 'var(--line-strong)' }}
            >
              {PHASES.map((phase, idx) => {
                const active = idx === phaseIdx;
                return (
                  <button
                    key={phase.window}
                    type="button"
                    onClick={() => {
                      setPhaseIdx(idx);
                      triggerCue(phase.cue, phase.cueLabel);
                    }}
                    aria-pressed={active}
                    className="p-4 text-left border-0 border-r last:border-r-0 cursor-pointer transition-colors duration-150"
                    style={{
                      borderColor: 'var(--line)',
                      backgroundColor: active ? 'var(--ink)' : 'transparent',
                      color: active ? 'var(--bg)' : 'var(--ink)',
                    }}
                  >
                    <div
                      className="font-mono-tech"
                      style={{ color: active ? 'var(--brass-on-light)' : 'var(--accent-text)' }}
                    >
                      {phase.window}
                    </div>
                    <div className="font-display text-[19px] leading-tight mt-1">
                      {phase.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Minute Block Detail */}
            <div className="p-6 md:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono-tech" style={{ color: 'var(--accent-text)' }}>
                  PHASE 0{phaseIdx + 1} / 04 · {discipline.toUpperCase()} FLOOR PROTOCOL
                </span>
                <button
                  type="button"
                  onClick={() => triggerCue(activePhase.cue, activePhase.cueLabel)}
                  className="btn-ghost h-8 min-h-0 px-3 text-[10.5px]"
                >
                  ▶ {activePhase.cueLabel}
                </button>
              </div>

              <div className="space-y-3">
                <h3 className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.02] m-0">
                  {activePhase.title}
                </h3>
                <p className="text-[16.5px] leading-[1.68] m-0" style={{ color: 'var(--muted)' }}>
                  {activePhase.drills[discipline]}
                </p>
              </div>

              {/* Visual Minute Bar */}
              <div className="space-y-2 pt-2">
                <div
                  className="h-1.5 w-full overflow-hidden"
                  style={{ backgroundColor: 'var(--line)' }}
                >
                  <div
                    className="h-full origin-left transition-transform duration-300 ease-out"
                    style={{
                      backgroundColor: 'var(--accent)',
                      transform: `scaleX(${(phaseIdx + 1) / PHASES.length})`,
                    }}
                  />
                </div>
                <div className="flex justify-between font-mono-tech" style={{ color: 'var(--muted)' }}>
                  <span>00 MIN · WRAPS ON</span>
                  <span>30 MIN · PEAK PADS</span>
                  <span>60 MIN · FINAL BELL</span>
                </div>
              </div>
            </div>

            {/* Lock Blueprint CTA */}
            <div
              className="px-6 md:px-8 py-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              style={{ borderColor: 'var(--line-strong)', backgroundColor: 'var(--surface)' }}
            >
              <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                BLUEPRINT: <span style={{ color: 'var(--ink)' }}>{discipline.toUpperCase()}</span> ·{' '}
                <span style={{ color: 'var(--accent-text)' }}>{bpm} BPM</span> · FREE FIRST CLASS
              </div>
              <button
                type="button"
                data-magnetic="0.24"
                data-cursor="LOCK BLUEPRINT"
                onClick={() => onLockRound(discipline, experienceIdx)}
                className="btn-accent shrink-0"
              >
                <span>Lock into free trial pass</span>
                <ArrowRight size={14} strokeWidth={1.7} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
