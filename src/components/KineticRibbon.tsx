interface KineticRibbonProps {
  topText: string;
  bottomText: string;
  dark?: boolean;
}

/**
 * Brutalist counter-moving scroll-scrubbed typographic transition band.
 * Driven strictly by GSAP ScrollTrigger scrub (xPercent) in useScrollChoreography.
 */
export function KineticRibbon({ topText, bottomText, dark = false }: KineticRibbonProps) {
  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden py-7 md:py-9 hairline-b select-none"
      style={{
        backgroundColor: dark ? '#0E0D0C' : 'var(--surface)',
        color: dark ? '#F4F1EA' : 'var(--ink)',
      }}
    >
      <div className="space-y-1.5">
        <div
          data-ribbon-left
          className="flex whitespace-nowrap font-display text-[clamp(2.2rem,5.2vw,4.6rem)] leading-[0.95] tracking-[-0.02em] will-change-transform"
        >
          <span className="pr-10">{topText}</span>
          <span className="pr-10 opacity-35">{topText}</span>
          <span className="pr-10">{topText}</span>
          <span className="pr-10 opacity-35">{topText}</span>
        </div>
        <div
          data-ribbon-right
          className="flex whitespace-nowrap font-mono text-[11px] sm:text-[12px] tracking-[0.22em] uppercase will-change-transform"
          style={{ color: dark ? '#C9A66B' : 'var(--accent-text)' }}
        >
          <span className="pr-10">{bottomText}</span>
          <span className="pr-10">{bottomText}</span>
          <span className="pr-10">{bottomText}</span>
          <span className="pr-10">{bottomText}</span>
        </div>
      </div>
    </div>
  );
}
