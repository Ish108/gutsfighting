import { CLUB_NUMBERS } from '../data/gutsData';
import { OdometerValue } from './OdometerValue';

export function NumbersSection() {
  return (
    <section
      id="numbers"
      className="py-20 md:py-24 hairline-b"
      style={{ backgroundColor: 'var(--surface)' }}
    >
      <div className="guts-wrap space-y-10">
        {/* Chapter Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3 font-mono-tech">
              <span style={{ color: 'var(--accent-text)' }}>09 / 10</span>
              <span>CLUB IN NUMBERS</span>
            </div>
            <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
              190 BPM · FLOOR SPECIFICATION
            </div>
          </div>
          <div
            data-reveal="hairline"
            className="h-px w-full"
            style={{ backgroundColor: 'var(--line)' }}
          />
        </div>

        {/* 4-Column Architectural Counter Bar */}
        <div
          data-reveal="stagger-group"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l"
          style={{ borderColor: 'var(--line-strong)' }}
        >
          {CLUB_NUMBERS.map((item) => (
            <div
              key={item.label}
              data-reveal="stagger-item"
              className="p-6 md:p-8 border-r border-b flex flex-col justify-between gap-6"
              style={{
                borderColor: 'var(--line-strong)',
                backgroundColor: 'var(--bg)',
              }}
            >
              <OdometerValue
                target={item.target}
                padZero={item.padZero}
                unit={item.unit}
                className="font-display text-[clamp(3.6rem,6vw,5.2rem)] leading-none"
              />
              <div className="space-y-1 pt-4 hairline-t">
                <div className="text-[16px] font-medium">{item.label}</div>
                <div className="font-mono-tech" style={{ color: 'var(--muted)' }}>
                  {item.sublabel}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
