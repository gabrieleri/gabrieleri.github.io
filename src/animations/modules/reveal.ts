/**
 * REVEAL
 * ─────────────────────────────────────────────────────────────────────────────
 * The foundational scroll reveal, and the vocabulary every other sequence is
 * built on top of.
 *
 * This module is **load-bearing for correctness**, not decoration: `base.css`
 * hides `[data-reveal]` elements whenever `.js` and `.is-revealing` are both
 * present, so this module is what brings them back. `.is-revealing` is armed by
 * the inline boot script in `BaseLayout.astro`, which also arms a watchdog that
 * strips it if nothing claims the contract — so this module MUST claim that
 * contract on successful setup and release it on teardown. The claim is not dead
 * code; it is the thing that stops a three-second recovery firing over a working
 * page. Two further invariants follow, and neither is negotiable:
 *
 *   • It must never leave an element hidden. Every code path ends at opacity 1.
 *   • It must never `clearProps` the properties it animates. The CSS rule that
 *     hid the element still matches; clearing the inline style would re-hide it.
 *
 * MARKUP CONTRACT
 *
 *   <p data-reveal>              fade only
 *   <p data-reveal="rise">       fade + 14px rise   (default vocabulary)
 *   <p data-reveal="rise-lg">    fade + 24px rise   (act openings)
 *   <p data-reveal data-reveal-delay="0.2">
 *
 *   <div data-reveal-group>      children reveal together, staggered, triggered
 *     <p data-reveal>            by the group's own scroll position
 *     <p data-reveal>
 *   </div>
 *
 * READING STATES STAY CALM. The travel ceiling is 32px, the stagger is 60ms
 * and the duration is 560ms — a reveal should confirm that content has
 * arrived, not perform its arrival. `DURATION.deep` is deliberately NOT used
 * here: it is the budget for the three moments, and a vocabulary that fires
 * thirty-two times a page must not borrow from it.
 */

import { DURATION, EASE, STAGGER } from '../core/tokens';
import type { AnimationModule, MotionEnv } from '../core/types';

/** The contract published by the boot script in BaseLayout.astro. */
interface RevealController {
  /** Cancels the watchdog. */
  claim(): void;
  /** Strips the `.is-revealing` arming class. Idempotent. */
  release(): void;
}

declare global {
  interface Window {
    __garReveal?: RevealController;
  }
}

/** Viewport position at which a reveal begins. 88% ≈ just inside the fold. */
const START = 'top 88%';

/** Marks an element as finished. Consumed by the safety net and by depth.ts. */
function markDone(elements: Element[]): void {
  for (const element of elements) element.setAttribute('data-reveal-done', '');
}

/** Promotes an element for the length of its tween. See base.css. */
function markActive(elements: Element[]): void {
  for (const element of elements) element.setAttribute('data-reveal-active', '');
}

/** Releases the compositor hint. */
function clearActive(elements: Element[]): void {
  for (const element of elements) element.removeAttribute('data-reveal-active');
}

function readDelay(element: Element): number {
  const raw = element.getAttribute('data-reveal-delay');
  if (!raw) return 0;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export const revealModule: AnimationModule = {
  id: 'reveal',
  selector: '[data-reveal]',

  setup({ gsap, ScrollTrigger, root }: MotionEnv) {
    const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-group]'));

    /* ── Grouped reveals ────────────────────────────────────────────────────
     * The group element is the trigger; its descendants animate as one
     * staggered unit. This reads as a single deliberate gesture rather than as
     * N independent elements each crossing the fold at their own moment.
     */
    for (const group of groups) {
      const children = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
      if (children.length === 0) continue;

      gsap.to(children, {
        opacity: 1,
        y: 0,
        duration: DURATION.slow,
        ease: EASE.reveal,
        stagger: STAGGER.base,
        delay: readDelay(group),
        overwrite: 'auto',
        scrollTrigger: {
          trigger: group,
          start: START,
          once: true,
        },
        onStart: () => markActive(children),
        onComplete: () => {
          markDone(children);
          clearActive(children);
        },
      });
    }

    /* ── Standalone reveals ─────────────────────────────────────────────────
     * Anything not owned by a group. `ScrollTrigger.batch` coalesces elements
     * that enter the viewport in the same frame into one tween, which keeps the
     * trigger count low on a long page.
     */
    const standalone = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
      (element) => !element.closest('[data-reveal-group]'),
    );

    if (standalone.length > 0) {
      ScrollTrigger.batch(standalone, {
        start: START,
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: DURATION.slow,
            ease: EASE.reveal,
            stagger: STAGGER.tight,
            delay: readDelay(batch[0] ?? standalone[0] ?? document.body),
            overwrite: 'auto',
            onStart: () => markActive(batch as Element[]),
            onComplete: () => {
              markDone(batch as Element[]);
              clearActive(batch as Element[]);
            },
          });
        },
      });
    }

    /* ── Safety net ─────────────────────────────────────────────────────────
     * If anything above silently failed to attach — a ScrollTrigger that never
     * fires because its trigger has zero height, for instance — content must
     * not stay invisible. Once the page has settled, force-reveal anything still
     * at opacity 0 that is already within the viewport.
     */
    const safetyNet = window.setTimeout(() => {
      const stranded = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
        (element) => {
          if (element.hasAttribute('data-reveal-done')) return false;
          const rect = element.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0;
        },
      );

      if (stranded.length > 0) {
        gsap.to(stranded, {
          opacity: 1,
          y: 0,
          duration: DURATION.base,
          overwrite: 'auto',
          // No `onStart` promotion: this is a recovery path, and promoting a
          // 340ms fade on content that is already stranded buys nothing. It must
          // still clear any stale flag.
          onComplete: () => {
            markDone(stranded);
            clearActive(stranded);
          },
        });
      }
    }, 2000);

    /*
     * Claimed LAST, not first. Everything above has now successfully attached, so
     * this module is genuinely able to reveal what `.is-revealing` hid. If any
     * line above had thrown, the registry would have caught it and the inline
     * watchdog would still be armed to recover the page.
     */
    window.__garReveal?.claim();

    return () => {
      window.clearTimeout(safetyNet);
      // Never leave content armed-but-unowned: if this module is torn down (a
      // matchMedia revert, reduced motion enabled mid-session), the from-states
      // must come off with it.
      window.__garReveal?.release();
    };
  },
};
