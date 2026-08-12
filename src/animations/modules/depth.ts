/**
 * DEPTH — moment 2
 * ─────────────────────────────────────────────────────────────────────────────
 * Surface → Logic → System, assembling once as the figure arrives.
 *
 * THE SHAPE OF THE SEQUENCE
 * A coherent product separates into what a person touches; the rules underneath
 * appear while that separation is still settling; the relationships between them
 * resolve; the structure beneath becomes legible; and one path is drawn through
 * all three. Then it stops.
 *
 * OVERLAPPING PHASES, NOT THREE FADES
 * Every phase begins before the previous one has finished. That overlap is the
 * entire difference between a diagram assembling and three groups of shapes
 * taking turns to appear — and it is where the perceived complexity comes from,
 * rather than from adding more things that move. The phase table below is the
 * specification; the timeline positions are read straight off it.
 *
 *     phase                       start    end
 *     A  decomposition             0.00    0.90
 *     B  surface resolves          0.35    1.25
 *     C  logic arrives             0.70    1.70
 *     D  relationships + system    1.10    2.20
 *     E  the trace descends        1.55    2.95
 *     F  one pulse, then rest      2.60    3.60
 *
 * PLAYED ONCE, NOT SCRUBBED, NOT PINNED — AND PLAYED AFTER ITS CONTAINER HAS
 * ARRIVED
 * A pin was budgeted for this act and is not spent — see the note in
 * `Depth.astro`. Playing once also guarantees the property a scrub cannot: a
 * reader who stops anywhere lands on a COMPLETE, legible diagram rather than a
 * half-drawn one. This figure is an explanation, and a half-drawn explanation is
 * just wrong. The sequence also waits for the container's own `[data-reveal]` to
 * finish, so the explanation never begins while its subject is still sliding up.
 *
 * THE DEFAULT STATE IS ASSEMBLED
 * Nothing in `SlsFigure.astro` is hidden by CSS. This module establishes the
 * from-states itself, immediately before playing them, and only ever under
 * `motionOk`. A failure here — a missing chunk, a thrown error, a reduced-motion
 * preference — leaves the finished figure on screen. It can only ever animate
 * something that was already there.
 */

import { DURATION, EASE, RISE, STAGGER } from '../core/tokens';
import type { AnimationModule, MotionEnv } from '../core/types';

/** Phase start times, in seconds. See the table in the file comment. */
const PHASE = {
  decompose: 0,
  surface: 0.35,
  logic: 0.7,
  system: 1.1,
  trace: 1.55,
  pulse: 2.6,
} as const;

/** The trace's travel, in user units — matches the y span in SlsFigure.astro. */
const TRACE_LENGTH = 316;

export const depthModule: AnimationModule = {
  id: 'depth',
  selector: '[data-sls-svg]',

  setup({ gsap, root }: MotionEnv) {
    const svg = root.querySelector<SVGSVGElement>('[data-sls-svg]');
    if (!svg) return;

    /*
     * No observer, no from-states. If this browser cannot tell us when the
     * figure arrives, the right answer is to leave the finished diagram alone
     * rather than to hide it and hope.
     *
     * `MutationObserver` deliberately gets NO hard return: it is only needed to
     * wait for the container's arrival, and a browser without it should play
     * immediately rather than not at all. That case is handled in `start()`.
     */
    if (typeof IntersectionObserver === 'undefined') return;

    /*
     * Below the figure's legibility floor the horizontal SVG is `display: none`
     * and the stacked interpretation is showing instead. Animating a hidden
     * element wastes work and, worse, ScrollTrigger would compute a zero-height
     * trigger and fire immediately. The stacked version reveals through the
     * ordinary `[data-reveal]` vocabulary, which is all its ordering needs.
     */
    if (svg.getClientRects().length === 0) return;

    /** Observers and listeners this setup owns, all released in the teardown. */
    const cleanups: (() => void)[] = [];

    const q = gsap.utils.selector(svg);

    const seed = q('[data-sls-seed]');
    const rules = q('[data-sls-rule]');
    const labels = q('[data-sls-label]');
    const captions = q('[data-sls-caption]');
    const surfaceUnits = q('[data-sls-unit="1"]');
    const logicUnits = q('[data-sls-unit="2"]');
    const systemUnits = q('[data-sls-unit="3"]');
    const link = q('[data-sls-link]');
    const ticks = q('[data-sls-tick]');
    const trace = q('[data-sls-trace]');
    const spurs = q('[data-sls-spur]');
    const nodes = q('[data-sls-node]');
    const pulse = q('[data-sls-pulse]');

    const timeline = gsap.timeline({
      paused: true,
      defaults: { ease: EASE.reveal },
    });

    /* ── FROM-STATES ──────────────────────────────────────────────────────
     * Established here, in script, one frame before they are animated away.
     * They are deliberately NOT in the stylesheet: a from-state in CSS is a
     * promise that something will undo it, and this figure makes no such
     * promise — it is complete without this module.
     */
    timeline
      .set([...surfaceUnits, ...logicUnits, ...systemUnits], { opacity: 0 })
      .set([...labels, ...captions], { opacity: 0 })
      .set(rules, { scaleX: 0 })
      .set([...link, ...ticks, ...spurs, ...nodes], { opacity: 0 })
      .set(trace, { strokeDasharray: TRACE_LENGTH, strokeDashoffset: TRACE_LENGTH })
      .set(pulse, { opacity: 0, y: 0 });

    /* ── PHASE A · DECOMPOSITION ──────────────────────────────────────────
     * The coherent product separates. The three Surface units start converged
     * on the seed's centre and move out to their own positions as the seed
     * dissolves — so the eye reads one object dividing, not one object leaving
     * and three arriving.
     */
    timeline
      .fromTo(
        surfaceUnits,
        { x: (i: number) => [85, 0, -85][i] ?? 0, opacity: 0 },
        { x: 0, opacity: 1, duration: DURATION.deep, ease: EASE.transform },
        PHASE.decompose,
      )
      /*
       * `fromTo`, not `set` + `to`. The seed's resting state in CSS is
       * `opacity: 0` — it must not exist for a reader who never sees this
       * sequence — so it has to be switched on for the length of the
       * decomposition and off again. A `.set()` at position 0 followed by a
       * later `.to()` did not survive: only `fromTo` renders its from-value
       * immediately AND owns the property for the whole tween, so the seed is
       * reliably visible from the first frame of the sequence.
       */
      .fromTo(
        seed,
        { opacity: 1 },
        { opacity: 0, duration: DURATION.slow },
        PHASE.decompose + 0.2,
      );

    /* ── PHASE B · SURFACE RESOLVES ───────────────────────────────────────
     * Its rule draws and its label lands while the units are still settling.
     */
    timeline
      .to(rules[0] ?? [], { scaleX: 1, duration: DURATION.deep }, PHASE.surface)
      .to(
        [labels[0], labels[1], captions[0]].filter(Boolean),
        { opacity: 1, duration: DURATION.slow, stagger: STAGGER.base },
        PHASE.surface + 0.12,
      );

    /* ── PHASE C · LOGIC ARRIVES ──────────────────────────────────────────── */
    timeline
      .to(rules[1] ?? [], { scaleX: 1, duration: DURATION.deep }, PHASE.logic)
      .fromTo(
        logicUnits,
        { opacity: 0, y: RISE.sm },
        { opacity: 1, y: 0, duration: DURATION.slow, stagger: STAGGER.loose },
        PHASE.logic + 0.1,
      )
      .to(
        [labels[2], labels[3], captions[1]].filter(Boolean),
        { opacity: 1, duration: DURATION.slow, stagger: STAGGER.base },
        PHASE.logic + 0.2,
      );

    /* ── PHASE D · RELATIONSHIPS, THEN STRUCTURE ──────────────────────────
     * The link between the two Logic units is the only relationship the figure
     * asserts. It is briefly accented as it draws and then RETURNS TO NEUTRAL —
     * the accent indicates an active relationship, it does not permanently
     * decorate one. That return is the reason the figure rests quiet.
     */
    timeline
      .fromTo(
        link,
        { opacity: 0, scaleX: 0, transformOrigin: 'left center' },
        { opacity: 1, scaleX: 1, duration: DURATION.slow, ease: EASE.transform },
        PHASE.system - 0.15,
      )
      .fromTo(
        link,
        { '--link-accent': 1 },
        { '--link-accent': 0, duration: DURATION.deep, ease: EASE.settle },
        PHASE.system + 0.25,
      )
      .to(rules[2] ?? [], { scaleX: 1, duration: DURATION.deep }, PHASE.system)
      .fromTo(
        systemUnits,
        { opacity: 0, scaleX: 0.94 },
        { opacity: 1, scaleX: 1, duration: DURATION.deep, ease: EASE.transform },
        PHASE.system + 0.1,
      )
      .to(
        ticks,
        { opacity: 1, duration: DURATION.base, stagger: STAGGER.tight },
        PHASE.system + 0.45,
      )
      .to(
        [labels[4], labels[5], captions[2]].filter(Boolean),
        { opacity: 1, duration: DURATION.slow, stagger: STAGGER.base },
        PHASE.system + 0.2,
      );

    /* ── PHASE E · THE TRACE ──────────────────────────────────────────────
     * One path connecting what is seen to what is running. The nodes light as
     * the line reaches them, which is why their delays are derived from the
     * trace's own duration rather than being three more magic numbers.
     */
    const traceDuration = DURATION.cinematic;
    timeline.to(
      trace,
      { strokeDashoffset: 0, duration: traceDuration, ease: EASE.transform },
      PHASE.trace,
    );

    nodes.forEach((node, index) => {
      const arrival = PHASE.trace + traceDuration * ((index + 0.5) / nodes.length);
      timeline.to(node, { opacity: 1, duration: DURATION.base }, arrival);
      if (spurs[index]) {
        timeline.to(spurs[index], { opacity: 1, duration: DURATION.base }, arrival + 0.08);
      }
    });

    /* ── PHASE F · ONE PULSE, THEN REST ───────────────────────────────────
     * The same vocabulary the exit signature uses: one traversal, then it
     * stops. Nothing in this figure loops.
     */
    timeline
      .to(pulse, { opacity: 1, duration: DURATION.fast }, PHASE.pulse)
      .to(
        pulse,
        { y: TRACE_LENGTH, duration: DURATION.cinematic, ease: EASE.transform },
        PHASE.pulse,
      )
      .to(pulse, { opacity: 0, duration: DURATION.base }, PHASE.pulse + DURATION.cinematic - 0.2);

    /*
     * AN INTERSECTION OBSERVER, NOT A SCROLLTRIGGER.
     *
     * This sequence plays once when the figure arrives and is never scrubbed, so
     * it needs one question answered — "is it on screen yet?" — which is exactly
     * what IntersectionObserver answers, natively and without measuring
     * anything. ScrollTrigger earns its place where a scroll POSITION drives a
     * value; here it would only be a heavier way to ask the same question.
     *
     * It also removes the failure this module previously had. The earlier
     * version paired a ScrollTrigger with a blind two-second timeout that forced
     * the figure to its finished state if the timeline had not started. Two
     * seconds after page load nobody has scrolled to the third act yet — so the
     * net fired every single time, the diagram was silently completed while it
     * was still far below the fold, and the sequence never played for any reader
     * moving at a human pace. The net was not protecting the animation; it was
     * pre-empting it.
     *
     * The observer cannot make that mistake: it fires on visibility, whenever
     * that happens, and disconnects itself afterwards.
     */
    /*
     * THE FIGURE ASSEMBLES ONLY AFTER ITS CONTAINER HAS FINISHED ARRIVING.
     *
     * Both are triggered by scroll and their order was previously a race: on a
     * tall viewport the IntersectionObserver won, and Phase A played while the
     * whole figure was still translating and fading. An explanation must not
     * begin before its subject has landed.
     *
     * `data-reveal-done` is written by `modules/reveal.ts` on completion, so it is
     * the exact signal for "the container has arrived". The coupling is through
     * that attribute and through the `is-revealing` class on <html> ONLY — this
     * module imports nothing from the reveal module, which is what keeps the two
     * independent.
     */
    const container = svg.closest('[data-reveal]');

    /** True while the reveal contract is still armed and can still complete. */
    const revealArmed = (): boolean =>
      document.documentElement.classList.contains('is-revealing');

    /** Set by the first of `play`/`settle`/teardown to win. Keeps both idempotent. */
    let resolved = false;

    const play = (): void => {
      if (resolved) return;
      resolved = true;
      timeline.play();
    };

    /*
     * THE RECOVERY PATH.
     *
     * The from-states above are established with `fromTo()`, which renders its
     * from-value immediately — so by the time this module is waiting for anything,
     * the figure is ALREADY decomposed and largely invisible. A paused timeline
     * waiting on a signal that will never arrive is therefore not visually
     * harmless: it is a permanently half-drawn explanation.
     *
     * That is what this covers. If the reveal contract is released without ever
     * completing — the inline watchdog in BaseLayout stripped `is-revealing`
     * because the reveal module failed to claim it, so `data-reveal-done` will
     * never be written — the answer is NOT to start a four-second assembly on top
     * of a subsystem that has already failed. It is to put the figure straight
     * into its finished state, which is also its resting state, and stop.
     *
     * `progress(1)` renders the completed composition; it is not a blind timeout
     * and it never pre-empts a sequence that could still play normally, because it
     * is driven by the contract's own release rather than by a clock.
     */
    const settle = (): void => {
      if (resolved) return;
      resolved = true;
      timeline.progress(1).pause();
    };

    const start = (): void => {
      // Nothing to wait for: no container, it has already arrived, or this
      // browser cannot tell us when it does.
      if (
        !container ||
        container.hasAttribute('data-reveal-done') ||
        typeof MutationObserver === 'undefined'
      ) {
        play();
        return;
      }

      // The contract was already released without completing — there is no
      // arrival still coming.
      if (!revealArmed()) {
        settle();
        return;
      }

      const done = new MutationObserver(() => {
        if (!container.hasAttribute('data-reveal-done')) return;
        done.disconnect();
        released.disconnect();
        play();
      });

      const released = new MutationObserver(() => {
        if (revealArmed()) return;
        released.disconnect();
        done.disconnect();
        settle();
      });

      done.observe(container, { attributes: true, attributeFilter: ['data-reveal-done'] });
      released.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });

      cleanups.push(() => done.disconnect());
      cleanups.push(() => released.disconnect());
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect();
          start();
        }
      },
      // A fifth of the figure on screen. Enough that the reader is looking at
      // it, early enough that the opening phase is not missed.
      { threshold: 0.2 },
    );
    observer.observe(svg);

    return () => {
      resolved = true;
      for (const cleanup of cleanups) cleanup();
      observer.disconnect();
      // Land on the assembled figure, never on a from-state.
      timeline.progress(1).kill();
      gsap.set(
        [
          ...seed,
          ...surfaceUnits,
          ...logicUnits,
          ...systemUnits,
          ...labels,
          ...captions,
          ...rules,
          ...link,
          ...ticks,
          ...spurs,
          ...nodes,
          ...pulse,
          ...trace,
        ],
        { clearProps: 'all' },
      );
    };
  },
};
