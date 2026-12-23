/**
 * Zero-allocation mutable scroll physics bridge.
 * Shared across Lenis telemetry, ChalkDustField canvas, and kinetic velocity effects
 * with ZERO React setState calls inside scroll or rAF loops.
 */
export const scrollPhysics = {
  scrollY: 0,
  progress: 0,
  velocity: 0,
  smoothedVelocity: 0,
  pointerX: 0.5,
  pointerY: 0.5,
};
