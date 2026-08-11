/**
 * ACT SPY
 * ─────────────────────────────────────────────────────────────────────────────
 * Marks the act the reader is currently in, in the masthead navigation and in
 * the mobile Act Index.
 *
 * THIS IS NOT DECORATION, WHICH IS WHY IT IGNORES REDUCED MOTION.
 * `requires: []` is deliberate. Knowing where you are in a five-act document is
 * an orientation affordance, not an effect — a reader who has asked for reduced
 * motion still needs the index to tell them which act they are in. Nothing here
 * animates; it writes one attribute.
 *
 * `aria-current="location"` RATHER THAN `"page"`.
 * These are positions WITHIN the current document, not separate pages. `page` is
 * reserved for the masthead's own home link, which really does point at the page
 * you are on. Using `page` for both would tell a screen-reader user that four
 * different links are all "the current page".
 *
 * ONE ACT IS CURRENT AT A TIME.
 * Sections overlap the viewport constantly, so "is it visible" is the wrong
 * question — at any moment two or three acts are partly on screen. The rule here
 * is: the current act is the LAST one whose top has passed the reading line.
 * That matches how a reader experiences a long page, and it never leaves two
 * items marked at once.
 */

import type { AnimationModule, MotionEnv } from '../core/types';

/**
 * Where the "reading line" sits, as a fraction of viewport height. A third of
 * the way down rather than the middle: a reader considers themselves to be in a
 * section once its heading is comfortably on screen, which happens well before
 * the section occupies half the viewport.
 */
const READING_LINE = 0.33;

export const actSpyModule: AnimationModule = {
  id: 'act-spy',
  selector: '[data-act]',
  requires: [],

  setup({ ScrollTrigger, root }: MotionEnv) {
    const acts = Array.from(root.querySelectorAll<HTMLElement>('[data-act]'));
    if (acts.length === 0) return;

    /**
     * Every link that can be marked, grouped by the act it points at. Both the
     * masthead and the Act Index are collected in one pass so they can never
     * disagree — a state that is written twice is a state that eventually
     * diverges.
     */
    const links = new Map<string, HTMLAnchorElement[]>();
    for (const link of Array.from(
      document.querySelectorAll<HTMLAnchorElement>('[data-nav-link], [data-act-link]'),
    )) {
      const id = link.dataset.navLink ?? link.dataset.actLink;
      if (!id) continue;
      const group = links.get(id);
      if (group) group.push(link);
      else links.set(id, [link]);
    }

    if (links.size === 0) return;

    let currentId: string | null = null;

    const mark = (id: string | null): void => {
      if (id === currentId) return;

      if (currentId) {
        for (const link of links.get(currentId) ?? []) {
          link.removeAttribute('aria-current');
        }
      }

      currentId = id;

      if (currentId) {
        for (const link of links.get(currentId) ?? []) {
          link.setAttribute('aria-current', 'location');
        }
      }
    };

    /**
     * Recomputed from scroll position rather than accumulated from enter/leave
     * events. Events can be missed — a fast scroll, a programmatic jump, a
     * fragment navigation on load — and a missed event leaves the wrong item
     * marked indefinitely. Deriving the answer from position cannot drift.
     */
    const update = (): void => {
      const line = window.innerHeight * READING_LINE;
      let found: string | null = null;

      for (const act of acts) {
        const { top } = act.getBoundingClientRect();
        if (top <= line) found = act.dataset.act ?? null;
      }

      /*
       * At the very bottom of the document the last act may never reach the
       * reading line — a short final act on a tall viewport simply cannot. If
       * the page is scrolled to the end, the last act is the current one by
       * definition.
       */
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atEnd) found = acts[acts.length - 1]?.dataset.act ?? found;

      mark(found);
    };

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: update,
      onRefresh: update,
    });

    update();

    return () => {
      trigger.kill();
      mark(null);
    };
  },
};
