import type { AnimationModule } from '../core/types';

export const apertureModule: AnimationModule = {
  id: 'aperture',
  selector: '[data-identity-portal]',
  requires: ['motionOk', 'isDesktop', 'hasHover'],

  setup({ gsap, root }) {
    const portal = root.querySelector<HTMLElement>('[data-identity-portal]');
    const identity = root.querySelector<HTMLElement>('[data-act="identity"]');
    if (!portal || !identity) return;

    // Let ScrollTrigger ease the actual animation playhead. Reading its raw
    // progress in onUpdate instead would bypass numeric scrub.
    gsap.fromTo(portal, { '--p': 0.21 }, {
      '--p': 1,
      ease: 'none',
      scrollTrigger: {
        trigger: identity,
        start: 'top top',
        end: 'top -32%',
        scrub: 0.32,
      },
    });
  },
};
