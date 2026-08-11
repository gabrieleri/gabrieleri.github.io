/**
 * HEADER
 * ─────────────────────────────────────────────────────────────────────────────
 * Scroll state for the masthead. Foundational, not cinematic: it toggles two
 * classes and lets CSS own the actual transition.
 *
 *   .is-scrolled  past the threshold — the header gains its backdrop and rule
 *   .is-hidden    scrolling down, away from the top — the header retracts
 *
 * Keeping the visual change in CSS rather than tweening inline styles means the
 * header still behaves correctly if this module never runs, and means a
 * reduced-motion reader gets the state change without the transition, courtesy
 * of the global reduced-motion block.
 *
 * THIS MODULE RUNS REGARDLESS OF THE REDUCED-MOTION PREFERENCE — hence the
 * explicit empty `requires`. Retracting the header on scroll-down is a layout
 * affordance that gives a small screen its full height back, not decoration, and
 * the transition itself is already neutralised for those readers in base.css.
 */

import type { AnimationModule, MotionEnv } from '../core/types';

/** Distance scrolled before the header switches to its condensed state. */
const SCROLLED_THRESHOLD = 80;

/**
 * Scroll distance that must accumulate in one direction before the header
 * reacts. Prevents the header flickering on trackpad jitter.
 */
const DIRECTION_TOLERANCE = 12;

export const headerModule: AnimationModule = {
  id: 'header',
  selector: '[data-site-header]',
  requires: [],

  setup({ ScrollTrigger, root }: MotionEnv) {
    const header = root.querySelector<HTMLElement>('[data-site-header]');
    if (!header) return;

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        const y = self.scroll();

        header.classList.toggle('is-scrolled', y > SCROLLED_THRESHOLD);

        /*
         * Never retract while a descendant has focus, or while the Act Index is
         * open. The first would move a keyboard user's target out from under
         * them; the second would hide the only control that closes the dialog.
         */
        if (
          header.contains(document.activeElement) ||
          document.documentElement.classList.contains('has-open-index')
        ) {
          header.classList.remove('is-hidden');
          return;
        }

        const scrollingDown = self.direction === 1;
        const pastThreshold = y > SCROLLED_THRESHOLD + DIRECTION_TOLERANCE;
        header.classList.toggle('is-hidden', scrollingDown && pastThreshold);
      },
    });

    // Bring the header back whenever focus enters it via keyboard.
    const onFocusIn = (): void => header.classList.remove('is-hidden');
    header.addEventListener('focusin', onFocusIn);

    return () => {
      header.removeEventListener('focusin', onFocusIn);
      header.classList.remove('is-scrolled', 'is-hidden');
      trigger.kill();
    };
  },
};
