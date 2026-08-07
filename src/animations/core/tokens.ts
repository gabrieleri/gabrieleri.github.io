/**
 * MOTION TOKENS (TypeScript mirror)
 * ─────────────────────────────────────────────────────────────────────────────
 * These values MUST stay in sync with the motion section of `src/styles/tokens.css`.
 *
 * CSS is the source of truth for anything a stylesheet animates; this module is
 * the source of truth for anything GSAP animates. They are duplicated rather than
 * read from `getComputedStyle` on purpose:
 *
 *   • reading custom properties at runtime costs a forced style recalculation on
 *     every module boot, and
 *   • GSAP needs seconds and cubic-bezier *arrays*, not CSS strings, so a
 *     conversion layer would be required regardless.
 *
 * The duplication is small, static, and covered by the comment on both sides.
 */

/** Durations in **seconds** (GSAP's unit), mirroring the ms values in tokens.css. */
export const DURATION = {
  instant: 0.12,
  fast: 0.22,
  base: 0.38,
  slow: 0.62,
  slower: 0.9,
  cinematic: 1.4,
} as const;

/**
 * Easings as cubic-bezier control points, mirroring tokens.css.
 *
 * GSAP accepts the string form `'cubic-bezier(...)'` only via CustomEase (a
 * separate plugin), so the equivalent named eases from the core runtime are used
 * instead. The mapping below is intentional, not approximate:
 *
 *   --ease-out-expo      cubic-bezier(0.16, 1, 0.3, 1)   → 'expo.out'
 *   --ease-out-quart     cubic-bezier(0.25, 1, 0.5, 1)   → 'quart.out'
 *   --ease-in-out-quart  cubic-bezier(0.76, 0, 0.24, 1)  → 'quart.inOut'
 *   --ease-out-soft      cubic-bezier(0.33, 1, 0.68, 1)  → 'cubic.out'
 */
export const EASE = {
  /** House curve: decisive start, long settle. Default for reveals. */
  outExpo: 'expo.out',
  outQuart: 'quart.out',
  inOutQuart: 'quart.inOut',
  outSoft: 'cubic.out',
} as const;

/** Travel distances in **pixels**, mirroring --motion-rise / --motion-rise-lg. */
export const RISE = {
  /** 1.25rem at a 16px root. */
  base: 20,
  /** 2.5rem at a 16px root. */
  large: 40,
} as const;

/** Stagger timings for grouped reveals. */
export const STAGGER = {
  tight: 0.05,
  base: 0.08,
  loose: 0.14,
} as const;

/**
 * Breakpoints in pixels, mirroring the documented table at the foot of tokens.css.
 * Used to build gsap.matchMedia() queries.
 */
export const BREAKPOINT = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  xxl: 1536,
} as const;

/**
 * Media query strings consumed by gsap.matchMedia().
 *
 * `motionOk` is the gate every animated module must respect. `isDesktop` is the
 * boundary at or above which pinned and horizontal sequences are permitted;
 * below it those sequences must degrade to a simple stacked reveal.
 */
export const MEDIA = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  motionReduced: '(prefers-reduced-motion: reduce)',
  isMobile: `(max-width: ${BREAKPOINT.lg - 1}px)`,
  isDesktop: `(min-width: ${BREAKPOINT.lg}px)`,
  isWide: `(min-width: ${BREAKPOINT.xl}px)`,
  hasHover: '(hover: hover) and (pointer: fine)',
} as const;
