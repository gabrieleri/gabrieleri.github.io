/**
 * SIGNATURE — moment 3
 * ─────────────────────────────────────────────────────────────────────────────
 * The exit settle: one charge travels once along the hairline between GAR and
 * RUNTIME, and the second word warms to the accent and stays.
 *
 * QUIETEST OF THE THREE, BY CONTRACT. One line, one traversal, one colour
 * change, about two and a half seconds, never repeated. It rhymes with the depth
 * figure's pulse rather than escalating past the aperture — same vocabulary,
 * lower volume, and that is what makes three separate moments read as one
 * system.
 *
 * IT IS A SETTLE, NOT A SECOND HERO. Nothing here scales, nothing enters from
 * off-screen and nothing is large. The act closes the page; it does not try to
 * reopen it.
 *
 * THE RESOLVED STATE IS THE DEFAULT. In `Exit.astro` the second word is already
 * accented and the rail already carries its gradient. This module de-resolves
 * them for the length of the sequence and hands them back. If it never runs, the
 * signature is simply already resolved — which is the state that carried the
 * meaning anyway.
 */

import { DURATION, EASE } from '../core/tokens';
import type { AnimationModule, MotionEnv } from '../core/types';

export const signatureModule: AnimationModule = {
  id: 'signature',
  selector: '[data-signature]',

  setup({ gsap, ScrollTrigger, root }: MotionEnv) {
    const signature = root.querySelector<HTMLElement>('[data-signature]');
    const charge = root.querySelector<HTMLElement>('[data-signature-charge]');
    const trail = root.querySelector<HTMLElement>('[data-signature-trail]');
    const resolve = root.querySelector<HTMLElement>('[data-signature-resolve]');
    if (!signature || !charge || !trail || !resolve) return;

    const timeline = gsap.timeline({ paused: true });
    const sweep = DURATION.cinematic;

    timeline
      /*
       * De-resolve. The second word drops to the metadata colour it would have
       * had if it were not the resolved one — read from the cascade rather than
       * hard-coded, so it stays correct in both themes.
       */
      .set(resolve, { color: 'var(--color-text-meta)' })
      .set(charge, { opacity: 0, xPercent: -100 })
      .set(trail, { opacity: 0.68, scaleX: 0 })

      // The charge crosses the rail once.
      .to(charge, { opacity: 1, duration: DURATION.base, ease: EASE.reveal })
      .to(
        charge,
        {
          xPercent: 0,
          duration: sweep,
          ease: EASE.transform,
        },
        0,
      )
      .to(trail, { scaleX: 1, duration: sweep, ease: EASE.transform }, 0)

      /*
       * The word warms as the charge reaches it, not after. The overlap is what
       * makes the charge look like it CAUSED the resolution rather than merely
       * preceding it.
       */
      .to(
        resolve,
        { color: 'var(--color-ion)', duration: DURATION.deep, ease: EASE.settle },
        sweep - DURATION.fast,
      )
      .to([charge, trail], { opacity: 0, duration: DURATION.slow, ease: EASE.exit }, sweep);

    const trigger = ScrollTrigger.create({
      trigger: signature,
      start: 'top 85%',
      once: true,
      onEnter: () => timeline.play(),
    });

    return () => {
      trigger.kill();
      timeline.kill();
      /*
       * Hand both elements back to the stylesheet. `clearProps` is safe here
       * precisely because the CSS resting state is the RESOLVED one — clearing
       * lands on accent-coloured text and an invisible charge, which is exactly
       * where the sequence was going.
       */
      gsap.set([charge, trail, resolve], { clearProps: 'opacity,transform,color' });
    };
  },
};
