/**
 * MOTION TOKENS (TypeScript mirror)
 * ─────────────────────────────────────────────────────────────────────────────
 * These values MUST stay in sync with §6 of `src/styles/tokens.css`.
 *
 * CSS is the source of truth for anything a stylesheet animates; this module is
 * the source of truth for anything GSAP animates. They are duplicated rather
 * than read from `getComputedStyle` on purpose:
 *
 *   • reading custom properties at runtime costs a forced style recalculation on
 *     every module boot, and
 *   • GSAP needs seconds and named eases, not CSS strings, so a conversion layer
 *     would be required regardless.
 *
 * The duplication is small, static, and commented on both sides.
 */

/** Durations in **seconds** (GSAP's unit), mirroring the ms values in tokens.css. */
export const DURATION = {
  instant: 0.12,
  fast: 0.2,
  base: 0.34,
  slow: 0.56,
  deep: 0.9,
  cinematic: 1.4,
  ambient: 6,
} as const;

/**
 * THE MOTION VOCABULARY — five verbs, and every tween is one of them.
 *
 * Each name below is registered as a CustomEase in `core/gsap.ts` from the exact
 * cubic-bezier control points used in tokens.css, so a CSS transition and a GSAP
 * tween of the same verb are indistinguishable. GSAP's built-in named eases are
 * deliberately NOT used here: `expo.out` is close to `cubic-bezier(0.16, 1, 0.3,
 * 1)` but not equal to it, and "close" is exactly what makes a CSS hover state
 * and a scripted reveal feel like two different systems.
 *
 *   ATTRACT    slow ambient loops. The field, and nothing else.
 *   REVEAL     content arriving. The house curve: decisive start, long settle.
 *   TRANSFORM  one state becoming another. Mechanical, symmetrical.
 *   SETTLE     coming to rest. Soft damping, no overshoot.
 *   EXIT       leaving. Accelerates away and does not decelerate.
 */
export const EASE = {
  attract: 'gar-attract',
  reveal: 'gar-reveal',
  transform: 'gar-transform',
  settle: 'gar-settle',
  exit: 'gar-exit',
} as const;

/**
 * Control points, mirroring tokens.css exactly. Consumed only by `core/gsap.ts`
 * when it registers the eases above.
 */
export const EASE_CURVES: Readonly<Record<string, string>> = {
  'gar-attract': '0.37, 0, 0.63, 1',
  'gar-reveal': '0.16, 1, 0.3, 1',
  'gar-transform': '0.65, 0, 0.35, 1',
  'gar-settle': '0.33, 1, 0.68, 1',
  'gar-exit': '0.4, 0, 1, 1',
};

/**
 * Travel distances in **pixels**, mirroring the `--motion-rise-*` tokens at a
 * 16px root. `max` is a hard ceiling: no reveal in the system may travel further,
 * because past roughly 2rem a rise stops reading as arrival and starts reading as
 * the page being assembled in front of the reader.
 */
export const RISE = {
  sm: 8,
  base: 14,
  lg: 24,
  max: 32,
} as const;

/** Stagger timings for grouped reveals, in seconds. */
export const STAGGER = {
  tight: 0.04,
  base: 0.06,
  loose: 0.09,
} as const;

/**
 * Breakpoints in pixels, mirroring the documented table at the foot of
 * tokens.css. Used to build gsap.matchMedia() queries.
 */
export const BREAKPOINT = {
  /** The Surface → Logic → System legibility floor, not a device width. */
  figure: 704,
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
 * boundary at or above which two-column compositions and any pinned sequence are
 * permitted; below it those must degrade to normal flow.
 */
export const MEDIA = {
  motionOk: '(prefers-reduced-motion: no-preference)',
  motionReduced: '(prefers-reduced-motion: reduce)',
  isMobile: `(max-width: ${BREAKPOINT.lg - 1}px)`,
  isDesktop: `(min-width: ${BREAKPOINT.lg}px)`,
  isWide: `(min-width: ${BREAKPOINT.xl}px)`,
  hasHover: '(hover: hover) and (pointer: fine)',
} as const;
