/**
 * APERTURE — moment 1
 * ─────────────────────────────────────────────────────────────────────────────
 * GAR admits the flagship. The loudest of the three moments, and the only one
 * driven continuously by scroll position rather than played once.
 *
 * ONE VARIABLE
 * This module animates exactly one thing: `--p`, from 0 to 1, on the portal. The
 * entire composition — the frame's charge, the mark's recession to 28%, the
 * flagship resolving — is expressed in `Identity.astro` as functions of that
 * value. So the choreography lives with the design, this file only drives a
 * clock, and the moment can be inspected at any state by setting one property in
 * devtools.
 *
 * THE PIN WAS BUDGETED AND IS NOT SPENT
 * The approved direction allowed a pinned hero of 160vh for this moment. It is
 * deliberately not taken. A pin here would capture more than a viewport and a
 * half of the reader's scrolling before the page could move at all, on the very
 * first interaction they have with the site — and the test a pin has to pass is
 * whether it teaches something the unpinned version does not. It does not: the
 * aperture opening *as the identity act scrolls* says the same thing, in the
 * same order, while the reader keeps control of the page. Native scrolling is
 * preserved and the moment costs zero extra travel.
 *
 * The moment therefore completes early — within the first 40% of a viewport of
 * scrolling — so that the peak lands while the hero is still substantially on
 * screen, rather than resolving into empty space after the composition has left.
 *
 * THE FROM-STATE IS NOT HERE
 * `--p` rests at 0.82 (the open composition) and is only set to 0 by a CSS rule
 * scoped to exactly this module's capability gate. Read the note in
 * `Identity.astro` before changing either side: they are one contract, and the
 * point of it is that a failure of this module leaves the aperture open and the
 * flagship readable.
 */

import type { AnimationModule, MotionEnv } from '../core/types';

export const apertureModule: AnimationModule = {
  id: 'aperture',
  selector: '[data-identity-portal]',

  /*
   * The capability gate, and it MUST match the media query in Identity.astro
   * that establishes the closed from-state. If these two drift apart, either the
   * moment never opens (the CSS closed it and no module runs) or it never plays
   * (the module runs against an already-open composition). They are commented on
   * both sides for that reason.
   *
   *   isDesktop  there are two columns for the moment to happen in
   *   hasHover   a scrubbed opening on a touch device competes with the reader's
   *              own scrolling; touch gets the substrate composition instead
   *   motionOk   implied by the default, and this is the loudest motion here
   */
  requires: ['motionOk', 'isDesktop', 'hasHover'],

  setup({ ScrollTrigger, root }: MotionEnv) {
    const portal = root.querySelector<HTMLElement>('[data-identity-portal]');
    const identity = root.querySelector<HTMLElement>('[data-act="identity"]');
    if (!portal || !identity) return;

    const trigger = ScrollTrigger.create({
      trigger: identity,
      start: 'top top',
      // Completes after 40% of a viewport of scrolling, while the hero is still
      // mostly visible. See the note above on why this is not a pin.
      end: 'top -40%',
      scrub: 0.6,
      onUpdate: (self) => {
        portal.style.setProperty('--p', self.progress.toFixed(4));
      },
      onRefresh: (self) => {
        // After a resize the scroll position may already be past the range; sync
        // immediately rather than waiting for the next scroll event, which would
        // otherwise leave the aperture closed on a page loaded mid-scroll.
        portal.style.setProperty('--p', self.progress.toFixed(4));
      },
    });

    /*
     * `scrub: 0.6` rather than `true`. The eased catch-up is what stops the
     * aperture feeling welded to the scroll wheel — it lags very slightly and
     * then arrives, which is the difference between a scrubbed effect and a
     * mechanism being operated.
     */

    return () => {
      trigger.kill();
      /*
       * Hand the property back to the stylesheet rather than pinning it at
       * whatever value it held. Removing the inline value lets `--p` fall back to
       * its CSS resting state of 0.82 — the open composition — so a teardown
       * (a resize across the breakpoint, or the reader enabling reduced motion
       * mid-session) can never strand the flagship invisible.
       */
      portal.style.removeProperty('--p');
    };
  },
};
