/**
 * ANIMATION TYPES
 * ─────────────────────────────────────────────────────────────────────────────
 * The contract every animation module implements.
 */

import type gsap from 'gsap';

/**
 * Conditions evaluated by gsap.matchMedia() and handed to each module.
 * Keys correspond to entries in MEDIA (see ./tokens.ts).
 */
export interface MotionConditions {
  /** False when the user has requested reduced motion. Modules MUST honour this. */
  readonly motionOk: boolean;
  /** Viewport is below the `lg` breakpoint. Simplify or skip pinned sequences. */
  readonly isMobile: boolean;
  /** Viewport is at or above the `lg` breakpoint. */
  readonly isDesktop: boolean;
  /** Viewport is at or above the `xl` breakpoint. */
  readonly isWide: boolean;
  /** Device has a precise pointer capable of true hover. */
  readonly hasHover: boolean;
}

/**
 * The environment passed to a module's `setup`.
 *
 * `gsap` and `ScrollTrigger` are injected rather than imported directly by each
 * module so that plugin registration happens exactly once, in one place, and so
 * modules stay trivially testable.
 */
export interface MotionEnv {
  readonly gsap: typeof gsap;
  readonly ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger;
  readonly conditions: MotionConditions;
  /**
   * The gsap.Context owning every tween created during this `setup` call.
   * Animations created inside `setup` are registered automatically; use this only
   * to add manual cleanup via `context.add(() => ...)`.
   */
  readonly context: gsap.Context;
  /** Root the module should query within. Defaults to `document`. */
  readonly root: Document | HTMLElement;
}

/**
 * A single, self-contained piece of motion behaviour.
 *
 * Modules are pure setup functions: they are invoked when their media conditions
 * match and are torn down automatically when those conditions stop matching.
 * A module must never assume it runs exactly once — matchMedia will re-invoke it
 * on viewport changes that cross a breakpoint.
 */
export interface AnimationModule {
  /** Stable identifier, used in dev warnings. */
  readonly id: string;

  /**
   * Optional CSS selector guard. When present, the module is skipped entirely if
   * nothing matches — this keeps per-page cost proportional to what is on the page.
   */
  readonly selector?: string;

  /**
   * Media conditions under which this module should run.
   * Defaults to `['motionOk']`. Listed conditions are ANDed.
   */
  readonly requires?: readonly (keyof MotionConditions)[];

  /**
   * Build the animation. Any cleanup beyond killing tweens (event listeners,
   * observers) should be returned as a teardown function or registered via
   * `env.context.add`.
   */
  setup(env: MotionEnv): void | (() => void);
}
