/**
 * HERO POINTER LIGHT
 * ─────────────────────────────────────────────────────────────────────────────
 * A very soft radial light that trails the cursor across the hero.
 *
 * The brief sets a hard ceiling on this: barely perceptible, large and soft,
 * interpolated rather than tracking, and gone entirely on touch and under
 * reduced motion. The gate is declared rather than hand-rolled — `requires`
 * hands the whole lifecycle to `gsap.matchMedia()`, so on a phone this module is
 * never constructed at all, and if the window is dragged onto a touch screen or
 * the motion preference changes, it is torn down automatically.
 *
 * COST
 * The light is a fixed-size element carrying a static gradient. Nothing repaints
 * as it moves: `quickTo` writes a transform, which the compositor handles, and
 * the gradient itself is rasterised once. The alternative — feeding pointer
 * coordinates into a custom property inside a viewport-sized
 * `radial-gradient()` — repaints a full-screen gradient every frame, which is
 * the version of this effect that shows up in performance traces.
 *
 * There is no cursor replacement, no canvas and no particle system, and there is
 * no per-frame layout read: the hero's document position is measured once and
 * re-measured only on resize.
 */

import type { AnimationModule, MotionEnv } from '../core/types';

/**
 * Seconds for the light to catch up with the pointer. Long enough that the light
 * visibly lags rather than tracks — the lag is the entire effect. Direct
 * tracking would read as a cursor accessory.
 */
const FOLLOW = 0.9;

/** Fade timings for the light entering and leaving the hero. */
const FADE_IN = 1.2;
const FADE_OUT = 0.5;

export const heroPointerModule: AnimationModule = {
  id: 'hero-pointer',
  selector: '[data-hero-light]',
  requires: ['motionOk', 'hasHover', 'isDesktop'],

  setup({ gsap, root }: MotionEnv) {
    const light = root.querySelector<HTMLElement>('[data-hero-light]');
    const hero = light?.closest<HTMLElement>('[data-section="hero"]');
    if (!light || !hero) return;

    /*
     * The hero's position in *document* space, not viewport space. Document
     * coordinates are invariant under scroll, so pairing them with `pageX/pageY`
     * means a scroll never invalidates the measurement and the pointer handler
     * never has to touch the layout.
     */
    let originX = 0;
    let originY = 0;

    const measure = (): void => {
      const rect = hero.getBoundingClientRect();
      originX = rect.left + window.scrollX;
      originY = rect.top + window.scrollY;
    };
    measure();

    const moveX = gsap.quickTo(light, 'x', { duration: FOLLOW, ease: 'power3.out' });
    const moveY = gsap.quickTo(light, 'y', { duration: FOLLOW, ease: 'power3.out' });

    let visible = false;

    const onMove = (event: PointerEvent): void => {
      moveX(event.pageX - originX);
      moveY(event.pageY - originY);

      if (visible) return;
      visible = true;
      // The light must never *arrive* at the cursor — it fades up where the
      // pointer already is, so the first frame is not a streak across the hero.
      gsap.set(light, { x: event.pageX - originX, y: event.pageY - originY });
      gsap.to(light, { opacity: 1, duration: FADE_IN, ease: 'power2.out' });
    };

    const onLeave = (): void => {
      visible = false;
      gsap.to(light, { opacity: 0, duration: FADE_OUT, ease: 'power2.out' });
    };

    hero.addEventListener('pointermove', onMove, { passive: true });
    hero.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', measure, { passive: true });

    return () => {
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', measure);
      // Leaves no inline state behind: the element's CSS opacity is 0, so if the
      // conditions stop matching the light simply is not there.
      gsap.set(light, { clearProps: 'all' });
    };
  },
};
