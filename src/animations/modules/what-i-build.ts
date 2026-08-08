/**
 * WHAT I BUILD
 * ─────────────────────────────────────────────────────────────────────────────
 * The first scroll story: the hero's claim is taken apart into mobile, backend
 * and web, then reassembled, and the page hands off to the work index.
 *
 * TWO BEHAVIOURS, ONE MODULE
 *
 * `requires` only gates *whether* the module runs; it cannot express "do this
 * here and that there". The split is therefore made inside `setup`, on the
 * conditions object — which `matchMedia` re-evaluates and re-runs on every
 * breakpoint or pointer change, so the branch is never stale:
 *
 *   desktop + fine pointer → the sticky frame, scrubbed
 *   everything else        → the same list in flow, revealed on entry
 *
 * A wide touch device gets the flow version. A 1024px-wide tablet has the room
 * for the frame but not the input for it: a sticky sequence you drive with a
 * thumb, with no cursor to anchor the eye, reads as the page being stuck.
 *
 * WHY IT DOES NOT USE `data-reveal` FOR THE FLOW CASE
 *
 * `reveal.ts` runs at every viewport, so on desktop it would be revealing the
 * same list items this module is choreographing, and the two would fight over
 * opacity. Owning both cases here costs a dozen lines and removes the conflict
 * entirely — no ordering dependency between modules, which `animations/index.ts`
 * explicitly promises callers.
 *
 * The flow from-state is applied by JavaScript rather than by a CSS rule gated on
 * `.js`, so a failure to load leaves the section fully readable rather than
 * fully invisible. The section sits below the fold, so there is no flash.
 */

import { DURATION, EASE, RISE } from '../core/tokens';
import type { AnimationModule, MotionEnv } from '../core/types';

/**
 * Scrollable distance while the frame is stuck, as a fraction of the viewport.
 *
 * Six transitions share it — the hero's `digital products.` handing over, three
 * capabilities, the return, and the payoff. Below about 2.4 the swaps tread on
 * each other; above about 3.2 the frame stops feeling like it is progressing.
 * The brief's ceiling is 4.
 */
const TRAVEL = 2.8;

/**
 * How much of the story runs *before* the frame sticks, as a fraction of the
 * viewport.
 *
 * Without it there is a hole in the page. The hero finishes leaving well before
 * its section has finished scrolling, so the gap between the last hero frame and
 * the first stuck frame is dead navy — measured at roughly half a viewport, which
 * reads as the page having stopped. Starting the timeline while the frame is
 * still rising means the sentence is already on screen by the time it settles,
 * and the hero's exit overlaps the story's entrance instead of preceding it.
 */
const PREROLL = 0.3;

/** Timeline positions, normalised to a total duration of 1. */
const CUE = {
  handoff: 0.0,
  states: [0.02, 0.32, 0.5, 0.68],
  payoff: 0.84,
  release: 0.94,
} as const;

/** Duration of a single masked swap, in normalised timeline units. */
const SWAP = 0.07;

/**
 * Travel for the masked swap, as a percentage of the moving line's own height.
 *
 * It has to clear the line box *and* the mask's padding. `.build__mask` carries
 * `0.14em` above and `0.12em` below so the serif's ascenders and descenders have
 * somewhere to go, which makes the mask about 1.14× the height of the line
 * sliding through it — so 105% leaves roughly 9% of the outgoing line parked in
 * that padding, and at 1440px that is a visible descender hanging over the
 * incoming phrase. Same reason `intro.ts` travels 115% rather than 100%.
 */
const OUT = -118;
const IN = 118;

/**
 * Fraction of a swap spent fading, at each end of the travel.
 *
 * The mask alone is not enough, and the reason is easy to miss: `overflow` clips
 * the sliding element's *box*, but a serif's descenders and ascenders draw
 * outside that box — which is exactly why the mask carries `0.14em` of padding in
 * the first place. So a line parked one full height above the mask still has the
 * tail of its `p` hanging inside it, and at 1440px that reads as a stray mark
 * floating above the incoming phrase. Measured, not theorised: the outgoing box
 * sat at 267.9px against a mask starting at 271.3px, and the glyph was still
 * visible.
 *
 * Chasing it with a larger percentage would make the number depend on the font's
 * descender depth at every size. Fading the last fifth of the travel is
 * font-independent and leaves the mask doing the visible work — the phrase is at
 * full opacity for the whole part of the movement anyone actually sees.
 */
const FADE = 0.2;

export const whatIBuildModule: AnimationModule = {
  id: 'what-i-build',
  selector: '[data-build-story]',
  requires: ['motionOk'],

  setup({ gsap, ScrollTrigger, conditions, context, root }: MotionEnv) {
    const section = root.querySelector<HTMLElement>('[data-build-story]');
    if (!section) return;

    const one = <T extends HTMLElement>(selector: string): T | null =>
      section.querySelector<T>(selector);
    const all = <T extends HTMLElement>(selector: string): T[] =>
      Array.from(section.querySelectorAll<T>(selector));

    const track = one('[data-build-track]');
    const stage = one('[data-build-stage]');
    const inner = one('[data-build-inner]');
    const anchor = one('[data-build-anchor]');
    const payoff = one('[data-build-payoff]');
    const rule = one('[data-build-rule]');
    const stack = one<HTMLElement>('.build__stack');
    const states = all('[data-build-state]');
    const objects = states.map((state) => state.querySelector<HTMLElement>('[data-build-object]'));
    const metas = states.map((state) => state.querySelector<HTMLElement>('[data-build-meta]'));

    if (states.length === 0) return;

    // ── Flow ────────────────────────────────────────────────────────────────
    // Everything that is not a desktop pointer environment.
    if (!(conditions.isDesktop && conditions.hasHover)) {
      const items: HTMLElement[] = [...states];
      if (payoff) items.push(payoff);

      gsap.set(items, { opacity: 0, y: RISE.base });

      for (const item of items) {
        gsap.to(item, {
          opacity: 1,
          y: 0,
          duration: DURATION.slow,
          ease: EASE.outExpo,
          overwrite: 'auto',
          scrollTrigger: { trigger: item, start: 'top 85%', once: true },
        });
      }

      // Never leave content hidden, whatever caused the teardown.
      return () => gsap.set(items, { clearProps: 'opacity,transform' });
    }

    // ── The sticky frame ────────────────────────────────────────────────────

    if (!track || !stage || !inner || !anchor || !payoff || !stack) return;

    const disposers: (() => void)[] = [];
    let started = false;

    /**
     * Where the hero's headline sits, in the coordinate space the stuck frame
     * will occupy.
     *
     * The hero is the first thing in the document, so its headline's document
     * offset is also its viewport position at rest. The frame sticks at
     * `top: 0`, so the anchor's offset inside the stage is *its* viewport
     * position once stuck. The difference between the two is what the frame has
     * to move by for the sentence to continue on the same line rather than near
     * it. Re-measured on every refresh, because both terms depend on viewport
     * height and on where the type wraps.
     */
    const measure = (): void => {
      const heroLine = document.querySelector<HTMLElement>('[data-hero-line]');
      if (!heroLine) return;

      inner.style.setProperty('--build-shift', '0px');

      const heroTop = heroLine.getBoundingClientRect().top + window.scrollY;
      const stageTop = stage.getBoundingClientRect().top + window.scrollY;
      const anchorTop = anchor.getBoundingClientRect().top + window.scrollY;

      inner.style.setProperty('--build-shift', `${Math.round(heroTop - (anchorTop - stageTop))}px`);
    };

    const start = (): void => {
      if (started) return;
      started = true;

      /*
       * Order matters. The attribute is what switches the section from four
       * stacked-in-flow sentences to one frame, so the layout it produces has to
       * exist before anything is measured against it.
       */
      section.style.setProperty('--build-travel', `${TRAVEL * 100}svh`);
      section.setAttribute('data-build-story-enhanced', '');

      try {
        measure();

        /*
         * EVERYTHING BELOW MUST BE BUILT INSIDE THE CONTEXT, AND `context.add` IS
         * WHAT MAKES THAT TRUE WHEN `start` RUNS LATE.
         *
         * `gsap.matchMedia()` only collects animations created during the
         * synchronous run of its callback. On a first visit this function is
         * invoked from a MutationObserver, minutes of scrolling later in the
         * worst case — so the timelines were being created outside the context
         * and `matchMedia` had nothing to revert. The symptom was not a dead
         * animation but a live one: crossing below `lg`, or switching reduced
         * motion on, removed the enhanced attribute and returned the section to
         * flow while the story timeline kept holding every phrase at opacity 0
         * and 118% offset. Four invisible sentences, in the one layout that is
         * supposed to be the safe one.
         *
         * `context.add` runs the function *as* the context, so what it creates is
         * owned and reverted no matter when it is called.
         */
        context.add(build);
      } catch (error) {
        // Rolling back is not optional: the stacked presentation is unreadable
        // without the code that drives it.
        section.removeAttribute('data-build-story-enhanced');
        section.style.removeProperty('--build-travel');
        inner.style.removeProperty('--build-shift');
        throw error;
      }
    };

    /** Builds every tween. Always invoked through `context.add` — see `start`. */
    function build(): void {
        const heroSection = document.querySelector<HTMLElement>('.hero');
        const heroLines = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-line]'));
        const heroBackdrop = document.querySelector<HTMLElement>('[data-hero-backdrop]');
        const heroSecondary = [
          ...Array.from(document.querySelectorAll<HTMLElement>('[data-hero-actions] [data-intro]')),
          document.querySelector<HTMLElement>('[data-hero-current]'),
          document.querySelector<HTMLElement>('[data-hero-support]'),
          document.querySelector<HTMLElement>('[data-hero-eyebrow]'),
        ].filter((element): element is HTMLElement => element !== null);

        /*
         * ── The hero yields ────────────────────────────────────────────────
         *
         * In reverse order of the intro's arrival: what came last leaves first.
         * The intro wrote the composition in a known sequence, and taking it
         * apart backwards is what makes the departure read as the same gesture
         * running down rather than as a second, unrelated animation.
         *
         * The headline is deliberately last and alone. It is the sentence the
         * next section continues, so it has to be the final thing on screen.
         */
        if (heroSection) {
          const shed = gsap.timeline({
            scrollTrigger: {
              trigger: heroSection,
              start: 'top top',
              end: `+=${PREROLL * 100 + 40}%`,
              scrub: 0.5,
              invalidateOnRefresh: true,
            },
          });

          shed
            .to(heroSecondary, {
              opacity: 0,
              y: -RISE.base,
              stagger: 0.06,
              ease: EASE.outQuart,
            }, 0)
            .to(heroBackdrop, { opacity: 0, ease: 'none' }, 0)
            /*
             * Late, and alone. The headline is the sentence the next section
             * continues, so it has to be the last thing on screen — and it has to
             * still be leaving as the frame's first phrase arrives, or the two
             * read as separate events rather than as a handoff.
             */
            .to(heroLines, { opacity: 0, stagger: 0.05, ease: EASE.outQuart }, 0.55);
        }

        /*
         * ── The story ──────────────────────────────────────────────────────
         *
         * One scrubbed timeline over the frame's stuck range. The frame itself is
         * held by CSS `position: sticky`, so ScrollTrigger neither pins nor
         * inserts a spacer here — see the note in WhatIBuild.astro for why that
         * matters to layout shift and to anchor navigation.
         */
        const story = gsap.timeline({
          defaults: { ease: EASE.outExpo },
          scrollTrigger: {
            trigger: track,
            // Begins while the frame is still rising; ends where the stuck range
            // ends, so the extra distance is spent on the entrance rather than
            // added to the sequence. See PREROLL.
            start: `top ${PREROLL * 100}%`,
            end: () => `+=${window.innerHeight * (TRAVEL + PREROLL)}`,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });

        story.fromTo(anchor, { opacity: 0 }, { opacity: 1, duration: SWAP }, CUE.handoff);

        states.forEach((_, index) => {
          const at = CUE.states[index] ?? CUE.states[CUE.states.length - 1] ?? 0;
          const object = objects[index];
          const meta = metas[index];
          const previousObject = index > 0 ? objects[index - 1] : null;
          const previousMeta = index > 0 ? metas[index - 1] : null;

          if (previousObject) {
            story
              .to(previousObject, { yPercent: OUT, duration: SWAP, ease: EASE.outQuart }, at)
              .to(previousObject, { opacity: 0, duration: SWAP * FADE, ease: 'none' }, at + SWAP * (1 - FADE));
          }
          if (previousMeta) {
            story.to(previousMeta, { opacity: 0, y: -12, duration: SWAP * 0.7 }, at);
          }

          if (object) {
            /*
             * `y: 0` is load-bearing, for the reason documented at length in
             * intro.ts: GSAP seeds a tween from the computed matrix, so any
             * inherited translate comes back as a parsed pixel `y` that
             * `yPercent` would then add a second, independent offset on top of.
             * Stating it puts the whole vertical offset in the one property this
             * tween actually controls.
             */
            story
              .fromTo(
                object,
                { yPercent: IN, y: 0 },
                { yPercent: 0, duration: SWAP },
                at + SWAP * 0.15,
              )
              .fromTo(
                object,
                { opacity: 0 },
                { opacity: 1, duration: SWAP * FADE, ease: 'none' },
                at + SWAP * 0.15,
              );
          }

          // Metadata trails the headline. The offset is the asymmetry — the two
          // are one gesture, not two events.
          if (meta) {
            story.fromTo(
              meta,
              { opacity: 0, y: 12 },
              { opacity: 1, y: 0, duration: SWAP },
              at + SWAP * 0.45,
            );
          }
        });

        /*
         * The payoff. `I build` has anchored every state so far; releasing it
         * here is what says the capability list is over.
         */
        const lastObject = objects[objects.length - 1];
        if (lastObject) {
          story
            .to(lastObject, { yPercent: OUT, duration: SWAP, ease: EASE.outQuart }, CUE.payoff)
            .to(
              lastObject,
              { opacity: 0, duration: SWAP * FADE, ease: 'none' },
              CUE.payoff + SWAP * (1 - FADE),
            );
        }

        story
          .to(anchor, { opacity: 0, duration: SWAP * 0.8 }, CUE.payoff)
          .fromTo(
            payoff,
            { opacity: 0, yPercent: 6 },
            { opacity: 1, yPercent: 0, duration: SWAP * 1.4 },
            CUE.payoff + SWAP * 0.4,
          );

        // The only wayfinding inside a frame that does not scroll.
        if (rule) {
          story.fromTo(
            rule,
            { scaleX: 0 },
            { scaleX: 1, duration: CUE.release, ease: 'none' },
            CUE.handoff,
          );
        }

        // Yielding to the work index.
        story.to(stack, { opacity: 0, y: -RISE.base, duration: 1 - CUE.release }, CUE.release);

        /*
         * The enhanced attribute grew the document by nearly three viewports, so
         * every trigger below this section is now measured against a layout that
         * no longer exists. One refresh, at the one moment the height changes.
         * The central `document.fonts.ready` refresh in core/gsap.ts covers a
         * different event and cannot cover this one.
         */
        ScrollTrigger.refresh();
    }

    /*
     * ── Ownership handoff ───────────────────────────────────────────────────
     *
     * `intro.ts` animates the hero's eyebrow, support copy, current role and
     * actions on a timeline; this module animates the same properties on the same
     * elements from scroll. Both running at once is two owners for one opacity.
     *
     * The intro already publishes its own completion: it strips `.is-intro` from
     * <html> when the timeline finishes, and its watchdog does the same if the
     * module never arrives. Waiting on that class is therefore a read of existing
     * state rather than a new contract between two modules, and it covers the
     * fast-forward path for free — a visitor who scrolls during the intro makes it
     * finish sooner, which makes this start sooner.
     */
    const introRunning = (): boolean =>
      document.documentElement.classList.contains('is-intro');

    if (introRunning()) {
      const observer = new MutationObserver(() => {
        if (introRunning()) return;
        observer.disconnect();
        start();
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });
      disposers.push(() => observer.disconnect());
    } else {
      start();
    }

    return () => {
      for (const dispose of disposers) dispose();

      section.removeAttribute('data-build-story-enhanced');
      section.style.removeProperty('--build-travel');
      inner.style.removeProperty('--build-shift');

      /*
       * Clearing is safe here in a way it is not in reveal.ts: nothing in the
       * cascade hides this section, so falling back to CSS lands on the readable
       * flow layout rather than on a from-state.
       *
       * It is also done twice, deliberately. `context.revert()` is the correct
       * mechanism and it now owns these tweens, but this teardown is the last
       * thing standing between a torn-down module and four invisible sentences —
       * so the properties are also stripped directly, outside GSAP's bookkeeping,
       * on the frame after the revert has finished. A restore that cannot itself
       * be reverted is worth the six lines.
       */
      const targets = [
        anchor,
        payoff,
        rule,
        stack,
        ...states,
        ...objects,
        ...metas,
        ...Array.from(document.querySelectorAll<HTMLElement>('[data-hero-line]')),
        ...Array.from(document.querySelectorAll<HTMLElement>('[data-hero-actions] [data-intro]')),
        document.querySelector<HTMLElement>('[data-hero-current]'),
        document.querySelector<HTMLElement>('[data-hero-support]'),
        document.querySelector<HTMLElement>('[data-hero-eyebrow]'),
        document.querySelector<HTMLElement>('[data-hero-backdrop]'),
      ].filter((element): element is HTMLElement => element != null);

      gsap.set(targets, { clearProps: 'all' });

      const strip = (): void => {
        for (const element of targets) {
          for (const property of ['opacity', 'transform', 'translate', 'rotate', 'scale', 'will-change']) {
            element.style.removeProperty(property);
          }
        }
      };
      strip();
      window.requestAnimationFrame(strip);
    };
  },
};
