import { useState } from 'react';
import { PROGRESSION_STEPS } from '../data/gutsData';

export function ProgressionSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section id="progression" className="py-20 md:py-28 hairline-b">
      <div className="guts-wrap space-y-12">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>07 / 10</span>
              <span>PROGRESSION</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              180 BPM · 5-STEP FIGHTER PATH
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* Headline Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7">
            <h2
              data-reveal="line"
              className="font-display text-[clamp(2.4rem,4.8vw,4rem)] leading-[1.0] m-0"
            >
              Five steps, one standard.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p
              data-reveal="line"
              className="text-[16px] leading-[1.6] m-0"
              style={{ color: 'var(--muted)' }}
            >
              Beginners never get hit on day one. Every member at Guts Boxing &amp; MMA Saket
              follows five structured stages—moving from 180-inch hand wraps and stance drills to
              coach-cleared sparring only when mechanics hold.
            </p>
          </div>
        </div>

        {/* Scroll-Scrubbed Continuous Architectural Progress Track */}
        <div className="space-y-2">
          <div className="relative h-[2px] w-full" style={{ backgroundColor: 'var(--line)' }}>
            <div
              data-scrub-progression
              aria-hidden="true"
              className="absolute inset-0 origin-left"
              style={{ backgroundColor: 'var(--accent)' }}
            />
          </div>
          <div className="flex justify-between font-mono-tech" style={{ color: 'var(--muted)' }}>
            <span>01 ASSESSMENT</span>
            <span>03 CONDITIONING</span>
            <span>05 FIGHT READINESS</span>
          </div>
        </div>

        {/* Horizontal Hairline Stepper */}
        <div
          data-reveal="stagger-group"
          className="grid grid-cols-1 md:grid-cols-5 border-t border-l"
          style={{ borderColor: 'var(--line-strong)' }}
        >
          {PROGRESSION_STEPS.map((step, idx) => {
            const active = idx === activeIdx;
            return (
              <button
                key={step.num}
                data-reveal="stagger-item"
                data-cursor={`STEP ${step.num}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
                aria-pressed={active}
                className="p-5 md:p-6 text-left border-0 border-r border-b cursor-pointer flex flex-col justify-between gap-6 transition-colors duration-200"
                style={{
                  borderColor: 'var(--line-strong)',
                  backgroundColor: active ? 'var(--ink)' : 'transparent',
                  color: active ? 'var(--bg)' : 'var(--ink)',
                }}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span
                      className="font-mono-tech"
                      style={{ color: active ? 'var(--brass)' : 'var(--accent)' }}
                    >
                      STEP {step.num}
                    </span>
                    <span
                      className="w-2 h-2 rounded-full transition-colors duration-150"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'var(--line-strong)',
                      }}
                      aria-hidden="true"
                    />
                  </div>

                  <div
                    className="h-[1.5px] w-full"
                    style={{
                      backgroundColor: idx <= activeIdx ? 'var(--accent)' : 'var(--line)',
                    }}
                  />

                  <h3 className="font-display text-[25px] leading-[1.12] m-0">{step.title}</h3>
                  <p
                    className="text-[14px] leading-[1.6] m-0"
                    style={{ opacity: active ? 0.82 : 0.72 }}
                  >
                    {step.summary}
                  </p>
                </div>

                <div
                  className="pt-3 border-t font-mono-tech"
                  style={{
                    borderColor: active ? 'rgba(17,16,15,0.2)' : 'var(--line)',
                    color: active ? 'var(--accent)' : 'var(--brass)',
                  }}
                >
                  {step.benchmark}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
