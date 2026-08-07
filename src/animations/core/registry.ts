/**
 * MODULE REGISTRY
 * ─────────────────────────────────────────────────────────────────────────────
 * Owns the lifecycle of every animation module: media gating, DOM guards,
 * construction and teardown.
 *
 * All modules are built inside a single `gsap.matchMedia()`. That gives us three
 * things for free:
 *
 *   1. Modules run only when their conditions match.
 *   2. When conditions stop matching (a resize across `lg`, or the user enabling
 *      reduced motion at the OS level *while the page is open*), every tween,
 *      ScrollTrigger and inline style GSAP applied is reverted automatically.
 *   3. Elements return to their CSS-defined state — which, per the motion
 *      contract in base.css, is the fully-visible one.
 *
 * That third point is why reduced motion is safe to toggle live: reverting never
 * strands content in a hidden state.
 */

import { initGsap } from './gsap';
import { MEDIA } from './tokens';
import type { AnimationModule, MotionConditions, MotionEnv } from './types';

/** Default gate: every module honours reduced motion unless it says otherwise. */
const DEFAULT_REQUIRES: readonly (keyof MotionConditions)[] = ['motionOk'];

/**
 * Boots the supplied modules.
 *
 * @param modules Modules to run, in declaration order.
 * @param root    Element to scope DOM queries to. Defaults to `document`.
 * @returns A teardown function that reverts every animation this call created.
 */
export function runModules(
  modules: readonly AnimationModule[],
  root: Document | HTMLElement = document,
): () => void {
  const { gsap, ScrollTrigger } = initGsap();
  const mm = gsap.matchMedia();

  mm.add(
    {
      motionOk: MEDIA.motionOk,
      isMobile: MEDIA.isMobile,
      isDesktop: MEDIA.isDesktop,
      isWide: MEDIA.isWide,
      hasHover: MEDIA.hasHover,
    },
    (self) => {
      const conditions = (self.conditions ?? {}) as unknown as MotionConditions;
      const teardowns: (() => void)[] = [];

      for (const module of modules) {
        const requires = module.requires ?? DEFAULT_REQUIRES;
        if (!requires.every((condition) => conditions[condition])) continue;

        // Skip modules whose targets are not on this page.
        if (module.selector && !root.querySelector(module.selector)) continue;

        const env: MotionEnv = {
          gsap,
          ScrollTrigger,
          conditions,
          context: self,
          root,
        };

        try {
          const teardown = module.setup(env);
          if (teardown) teardowns.push(teardown);
        } catch (error) {
          // One broken module must never prevent the others from running, and
          // must never leave the page unusable — the CSS fallback state is
          // already the readable one.
          if (import.meta.env.DEV) {
            console.error(`[animations] module "${module.id}" failed to set up`, error);
          }
        }
      }

      // Returned to matchMedia: runs when these conditions stop matching.
      return () => {
        for (const teardown of teardowns) {
          try {
            teardown();
          } catch (error) {
            if (import.meta.env.DEV) {
              console.error('[animations] teardown failed', error);
            }
          }
        }
      };
    },
  );

  return () => mm.revert();
}
