/**
 * Subtle tactile haptic feedback for Android & supported touch browsers.
 * Safely no-ops on desktop and iOS Safari without throwing or logging.
 */
function vibrate(pattern: number | number[]) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    navigator.vibrate(pattern);
  } catch {
    // Ignore restricted/unsupported vibration contexts
  }
}

export const haptics = {
  /** Crisp micro-tick for pills, tabs, and edition swaps */
  tick: () => vibrate(10),
  /** Clean physical click for card flips and drawer toggles */
  tap: () => vibrate(16),
  /** Tactile detent when snapping a carousel slide or filmstrip card */
  snap: () => vibrate([12, 24, 10]),
  /** Punchy heavy-bag / mitt thump for First-Round Simulator pads */
  impact: () => vibrate([24, 28, 16]),
  /** Double-bell confirmation when issuing a Trial Pass */
  confirm: () => vibrate([18, 45, 26]),
};
