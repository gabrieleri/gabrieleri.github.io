import type { AnimationModule } from '../core/types';

const selector = '[data-exploded-system]';

export const explodedSystemModule: AnimationModule = {
  id: 'exploded-system',
  selector,
  requires: [],

  setup({ root, ScrollTrigger, conditions }) {
    const figure = root.querySelector<HTMLElement>(selector);
    const toggle = figure?.querySelector<HTMLButtonElement>('[data-exploded-toggle]');
    const hero = figure?.closest<HTMLElement>('[data-exploded-hero]');
    if (!figure || !toggle || !hero) return;

    const setSeparation = (progress: number): void => {
      figure.style.setProperty('--separation', String(progress));
      const pressed = String(progress >= 0.5);
      if (toggle.getAttribute('aria-pressed') !== pressed) {
        toggle.setAttribute('aria-pressed', pressed);
      }
    };

    let scroll: ReturnType<typeof ScrollTrigger.create> | undefined;
    if (conditions.isDesktop && conditions.motionOk && !figure.hasAttribute('data-manual')) {
      scroll = ScrollTrigger.create({
        trigger: hero,
        start: 'top top',
        end: '+=220',
        onUpdate: ({ progress }) => setSeparation(progress),
        onRefresh: ({ progress }) => setSeparation(progress),
      });
      setSeparation(scroll.progress);
    } else {
      setSeparation(figure.dataset.manual === 'assembled' ? 0 : 1);
    }

    const chooseView = (): void => {
      const expand = toggle.getAttribute('aria-pressed') !== 'true';
      // Once the visitor chooses a view, keep it under their control.
      scroll?.kill();
      figure.dataset.manual = expand ? 'exploded' : 'assembled';
      setSeparation(expand ? 1 : 0);
    };

    toggle.hidden = false;
    toggle.addEventListener('click', chooseView);

    return () => {
      scroll?.kill();
      toggle.removeEventListener('click', chooseView);
      figure.style.removeProperty('--separation');
    };
  },
};
