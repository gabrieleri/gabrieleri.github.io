/**
 * HEADER
 * ─────────────────────────────────────────────────────────────────────────────
 * Scroll state for the site header. Foundational, not cinematic: it toggles two
 * classes and lets CSS own the actual transition.
 *
 *   .is-scrolled  past the hero threshold — header gains its backdrop and rule
 *   .is-hidden    scrolling down, away from the top — header retracts
 *
 * Keeping the visual change in CSS (rather than tweening inline styles) means the
 * header still behaves correctly if this module never runs, and means reduced-
 * motion users get the state change without the transition, courtesy of the
 * global reduced-motion block.
 *
 * NOTE: this module runs regardless of the reduced-motion preference — hence the
 * explicit empty `requires`. Hiding the header on scroll-down is a layout
 * affordance rather than decoration, and the transition itself is already
 * neutralised for those users by base.css.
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

        // Never retract while a descendant has focus — that would move the
        // keyboard user's target out from under them.
        if (header.contains(document.activeElement)) {
          header.classList.remove('is-hidden');
          return;
        }

        const scrollingDown = self.direction === 1;
        const pastThreshold = y > SCROLLED_THRESHOLD + DIRECTION_TOLERANCE;
        header.classList.toggle('is-hidden', scrollingDown && pastThreshold);
      },
    });

    // Reveal the header again whenever focus enters it via keyboard.
    const onFocusIn = () => header.classList.remove('is-hidden');
    header.addEventListener('focusin', onFocusIn);

    return () => {
      header.removeEventListener('focusin', onFocusIn);
      header.classList.remove('is-scrolled', 'is-hidden');
      trigger.kill();
    };
  },
};
