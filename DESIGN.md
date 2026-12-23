# Guts Boxing & MMA — Design System (`DESIGN.md`)

## Concept Thesis
The architecture of grit and discipline: Swiss-editorial restraint, 1px hairline grids, live physiological heart-rate telemetry (`64 BPM` → `190 BPM`), and 35mm dark-rafter editorial photography for Saket, New Delhi's old-school boxing and MMA club founded by Chanderbhan Singh.

## Color System

### Morning Canvas (`data-theme="canvas"`, Default)
- `--bg`: `#F4F1EA` (Unbleached Ring Canvas)
- `--surface`: `#EBE6DC` (Worn Mat Surface)
- `--surface-elevated`: `#F9F7F2` (Warm Chalk Paper)
- `--ink`: `#141312` (Carbon Iron)
- `--muted`: `#5C5852` (Chalked Slate)
- `--accent`: `#8B1E1E` (Oxblood Glove Leather)
- `--accent-hover`: `#701616`
- `--brass`: `#B08D57` (Aged Ring Brass)
- `--line`: `rgba(20, 19, 18, 0.12)`
- `--line-strong`: `rgba(20, 19, 18, 0.24)`

### Sparring Night (`data-theme="night"`)
- `--bg`: `#11100F` (Smoked Rafters)
- `--surface`: `#191715` (Canvas Shadow)
- `--surface-elevated`: `#211E1B` (Ring Post Charcoal)
- `--ink`: `#F4F1EA` (Unbleached Canvas)
- `--muted`: `#9A948C` (Dust Ash)
- `--accent`: `#B82929` (Lit Oxblood)
- `--accent-hover`: `#CC3434`
- `--brass`: `#C5A068` (Warm Ring Brass)
- `--line`: `rgba(244, 241, 234, 0.12)`
- `--line-strong`: `rgba(244, 241, 234, 0.24)`

## Typography
- **Display:** `Instrument Serif`, serif (`-0.03em` tracking, optical editorial sizing via `clamp()`)
- **Body:** `Plus Jakarta Sans`, sans-serif (`16px–18px`, `1.6` line-height)
- **Telemetry / Stamps:** `JetBrains Mono`, monospace (`11px–12px`, uppercase, `0.08em` tracking, `tabular-nums`)

## Motion & 60fps Guardrails
- Single GSAP + Lenis ticker (`autoRaf: false`, `gsap.ticker.lagSmoothing(0)`).
- Zero `setState` in scroll or pointermove listeners: BPM readout, active chapter stamp, progress bar, and parallax are updated directly via DOM refs.
- GPU-composited properties only (`transform`, `opacity`, `clip-path`). No `transition: all`, no `<feTurbulence>` fixed SVG overlays, no stacked `backdrop-filter: blur()`.
- Full `prefers-reduced-motion: reduce` support.

