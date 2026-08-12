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

    /** Cached document-space offsets, refreshed only when layout can have changed. */
    let offsets: { id: string; top: number }[] = [];
    let docHeight = 0;
    let viewportHeight = 0;

    /*
     * THE MEASUREMENT IS SEPARATED FROM THE ANSWER, AND THAT IS THE WHOLE POINT.
     *
     * `header.ts` writes classes to the masthead on the same scroll tick, and a
     * class write invalidates layout. A `getBoundingClientRect()` in the handler
     * that follows therefore forces the browser to flush that layout
     * synchronously, every tick, on every device — including under reduced
     * motion, where both of these modules deliberately still run.
     *
     * So geometry is read on refresh and the tick does arithmetic. The answer is
     * still derived from position rather than accumulated from events, which is
     * the property that stops it drifting.
     *
     * Every value here forces a layout, so it is done once per event that can
     * actually move an act: setup, any ScrollTrigger refresh (font load, trigger
     * recalculation), and a viewport resize.
     *
     * THE RESIZE LISTENER IS NOT REDUNDANT WITH `onRefresh`, AND REMOVING IT
     * REINTRODUCES A REAL BUG.
     *
     * `core/gsap.ts` sets `autoRefreshEvents` to
     * `visibilitychange,DOMContentLoaded,load` — deliberately WITHOUT `resize`,
     * to stop the mobile URL bar collapsing into a mid-scroll jump. That also
     * sets ScrollTrigger's internal `_ignoreResize`, so `onRefresh` genuinely
     * never fires for a resize here. `matchMedia` rebuilds this module only when
     * a breakpoint band is crossed, so a vertical resize or an orientation change
     * inside one band would otherwise leave these offsets stale — and a stale
     * offset marks the wrong act, which tells a screen-reader user they are
     * somewhere they are not. That is a worse defect than the layout read this
     * caching removes, so the cache is invalidated explicitly.
     *
     * This re-measures a local cache; it does NOT call `ScrollTrigger.refresh()`,
     * so it cannot cause the jump that the `autoRefreshEvents` config prevents.
     */
    const measure = (): void => {
      const scrollY = window.scrollY;
      offsets = acts.map((act) => ({
        id: act.dataset.act ?? '',
        top: act.getBoundingClientRect().top + scrollY,
      }));
      docHeight = document.documentElement.scrollHeight;
      viewportHeight = window.innerHeight;
    };

    /**
     * Recomputed from scroll position rather than accumulated from enter/leave
     * events. Events can be missed — a fast scroll, a programmatic jump, a
     * fragment navigation on load — and a missed event leaves the wrong item
     * marked indefinitely. Deriving the answer from position cannot drift.
     *
     * Pure arithmetic: reads no layout, writes nothing unless the act changed.
     * `top + scrollY` is the act's document-space offset, so comparing it against
     * `scrollY + viewportHeight * READING_LINE` is the same test as comparing a
     * viewport-space `top` against `viewportHeight * READING_LINE`.
     */
    const update = (): void => {
      const line = window.scrollY + viewportHeight * READING_LINE;
      let found: string | null = null;

      for (const entry of offsets) {
        if (entry.top <= line) found = entry.id || null;
      }

      /*
       * At the very bottom of the document the last act may never reach the
       * reading line — a short final act on a tall viewport simply cannot. If
       * the page is scrolled to the end, the last act is the current one by
       * definition.
       */
      if (window.scrollY + viewportHeight >= docHeight - 2) {
        found = offsets[offsets.length - 1]?.id || found;
      }

      mark(found);
    };

    const trigger = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: update,
      onRefresh: () => {
        measure();
        update();
      },
    });

    /*
     * Handled synchronously rather than debounced. The browser already coalesces
     * resize events to at most one per frame, and it is relaying the whole page
     * out anyway — one extra measurement on a frame the reader is actively
     * resizing costs nothing, and it keeps the scroll path free of layout reads,
     * which is the property that matters.
     */
    const remeasure = (): void => {
      measure();
      update();
    };

    window.addEventListener('resize', remeasure);
    window.addEventListener('orientationchange', remeasure);

    measure();
    update();

    return () => {
      window.removeEventListener('resize', remeasure);
      window.removeEventListener('orientationchange', remeasure);
      trigger.kill();
      mark(null);
    };
  },
};
