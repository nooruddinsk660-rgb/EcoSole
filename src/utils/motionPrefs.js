// Returns true if the user prefers reduced motion. Used to disable
// continuous/infinite framer-motion animations for accessibility.
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
