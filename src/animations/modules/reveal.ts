/**
 * REVEAL
 * ─────────────────────────────────────────────────────────────────────────────
 * The foundational scroll reveal, and the vocabulary every other sequence is
 * built on top of.
 *
 * This module is **load-bearing for correctness**, not decoration: `base.css`
 * hides `[data-reveal]` elements whenever `.js` and `.is-revealing` are both
 * present, so this module is what brings them back. `.is-revealing` is armed by
 * the inline boot script in `BaseLayout.astro`, which also arms a watchdog that
 * strips it if nothing claims the contract — so this module MUST claim that
 * contract on successful setup and release it on teardown. The claim is not dead
 * code; it is the thing that stops a three-second recovery firing over a working
 * page. Two further invariants follow, and neither is negotiable:
 *
 *   • It must never leave an element hidden. Every code path ends at opacity 1.
 *   • It must never `clearProps` the properties it animates *while the contract
 *     is still armed*. The CSS rule that hid the element still matches; clearing
 *     the inline style would re-hide it. The recovery path below is the one
 *     place that clears them, and it releases the contract first, in that order,
 *     for exactly this reason.
 *
 * FAILING MID-SETUP
 * The inline watchdog covers the case where this module never runs: it strips
 * `.is-revealing` and the CSS from-states go with it. It cannot cover the case
 * where this module runs, initialises some tweens, and *then* throws — GSAP has
 * by then written its own inline `opacity: 0` and `transform` onto the elements
 * those tweens own, and no amount of removing a class takes an inline style off.
 * `recover()` below is what covers that: one idempotent fail-open path that
 * releases the contract, kills the pending work, and removes the inline
 * properties this module — and only this module — put there.
 *
 * MARKUP CONTRACT
 *
 *   <p data-reveal>              fade only
 *   <p data-reveal="rise">       fade + 14px rise   (default vocabulary)
 *   <p data-reveal="rise-lg">    fade + 24px rise   (act openings)
 *   <p data-reveal data-reveal-delay="0.2">
 *
 *   <div data-reveal-group>      children reveal together, staggered, triggered
 *     <p data-reveal>            by the group's own scroll position
 *     <p data-reveal>
 *   </div>
 *
 * READING STATES STAY CALM. The travel ceiling is 32px, the stagger is 60ms
 * and the duration is 560ms — a reveal should confirm that content has
 * arrived, not perform its arrival. `DURATION.deep` is deliberately NOT used
 * here: it is the budget for the three moments, and a vocabulary that fires
 * thirty-two times a page must not borrow from it.
 */

import { DURATION, EASE, STAGGER } from '../core/tokens';
import type { AnimationModule, MotionEnv } from '../core/types';

/** The contract published by the boot script in BaseLayout.astro. */
interface RevealController {
  /** Cancels the watchdog. */
  claim(): void;
  /** Strips the `.is-revealing` arming class. Idempotent. */
  release(): void;
}

declare global {
  interface Window {
    __garReveal?: RevealController;
  }
}

/** Viewport position at which a reveal begins. 88% ≈ just inside the fold. */
const START = 'top 88%';

/**
 * THE INLINE PROPERTIES THIS MODULE OWNS.
 *
 * Every tween below animates `opacity` and `y`, and GSAP writes exactly two
 * inline declarations for that pair: `opacity`, and a composited `transform`
 * (plus the discrete `translate`/`rotate`/`scale` longhands GSAP may use in
 * their place, which `clearProps: 'transform'` covers as one unit). `willChange`
 * is listed defensively: the promotion hint is normally CSS, driven by the
 * `data-reveal-active` attribute, but a hint that ever reached the inline style
 * would outlive the tween that justified it.
 *
 * This list is deliberately NOT `all`. Recovery must not become a licence to
 * strip authored inline styles it never wrote — an element may legitimately
 * carry its own inline state, and a reveal failure is not a reason to lose it.
 */
const OWNED_PROPS = 'opacity,transform,willChange';

/** A tween this module created. */
type RevealTween = ReturnType<MotionEnv['gsap']['to']>;

/** A ScrollTrigger this module created. */
type RevealTrigger = InstanceType<MotionEnv['ScrollTrigger']>;

/** Marks an element as finished. Consumed by the safety net and by depth.ts. */
function markDone(elements: Element[]): void {
  for (const element of elements) element.setAttribute('data-reveal-done', '');
}

/** Promotes an element for the length of its tween. See base.css. */
function markActive(elements: Element[]): void {
  for (const element of elements) element.setAttribute('data-reveal-active', '');
}

/** Releases the compositor hint. */
function clearActive(elements: Element[]): void {
  for (const element of elements) element.removeAttribute('data-reveal-active');
}

function readDelay(element: Element): number {
  const raw = element.getAttribute('data-reveal-delay');
  if (!raw) return 0;
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * DEV-ONLY FAULT INJECTION.
 *
 * A recovery path that cannot be triggered on demand is a recovery path nobody
 * has actually seen work. `?gar-fault=reveal` makes setup throw *after* the
 * tweens have been initialised, which is the one failure mode the inline
 * watchdog cannot cover on its own; `?gar-fault=reveal-norecover` throws at the
 * same point with the recovery suppressed, so the hazard and its fix can be
 * observed on the same page in the same browser.
 *
 * Behind `import.meta.env.DEV`, like the GSAP console handles in `core/gsap.ts`,
 * so the whole thing — flag, branch and throw — is stripped from the production
 * bundle rather than shipped as a switch a visitor could find.
 */
type FaultMode = 'recover' | 'norecover';

function injectedFault(): FaultMode | null {
  if (!import.meta.env.DEV) return null;
  try {
    const flag = new URLSearchParams(window.location.search).get('gar-fault');
    if (flag === 'reveal') return 'recover';
    if (flag === 'reveal-norecover') return 'norecover';
  } catch {
    // A browser that cannot parse its own location is not a browser this
    // dev-only affordance needs to work in.
  }
  return null;
}

export const revealModule: AnimationModule = {
  id: 'reveal',
  selector: '[data-reveal]',

  setup({ gsap, ScrollTrigger, root }: MotionEnv) {
    /**
     * WHAT THIS SETUP HAS TOUCHED SO FAR.
     *
     * Recovery is only allowed to clean up after itself, so it has to know what
     * "itself" is. These three collections are the record: the elements handed
     * to a tween — the only ones that can be carrying a GSAP-written inline
     * from-state — and the tweens and triggers still owed work on them.
     */
    const owned = new Set<HTMLElement>();
    const tweens: RevealTween[] = [];
    const triggers: RevealTrigger[] = [];
    let safetyNet = 0;
    let recovered = false;

    const own = (elements: readonly HTMLElement[]): void => {
      for (const element of elements) owned.add(element);
    };

    /* ── THE RECOVERY PATH ──────────────────────────────────────────────────
     * One idempotent, fail-open exit, shared by the two ways this module can
     * stop early: a throw part-way through setup, and an ordinary teardown.
     *
     * It exists because the inline watchdog in BaseLayout can only remove a
     * class. That is a complete recovery for a module that never ran, and an
     * incomplete one for a module that ran, initialised tweens — GSAP writes
     * `opacity: 0` and a `transform` inline the moment a from-state is
     * rendered — and then failed. Removing `.is-revealing` does not remove an
     * inline style, so those elements would stay invisible on a page the
     * watchdog had already declared recovered.
     *
     * The four steps are ordered, and the order is the whole trick:
     *
     *   1. Release the contract FIRST. While `.is-revealing` is on <html> the
     *      stylesheet is still hiding these elements; clearing their inline
     *      styles under it would hand them straight back to the rule that hid
     *      them. Released first, the same clear lands on a visible default.
     *   2. Kill the pending work, so nothing renders a from-state after the
     *      clear and re-hides what was just recovered.
     *   3. Drop the active flag, which is what the promotion hint hangs off.
     *   4. Remove the inline properties this module owns — those, and no
     *      others, on the elements it touched, and no others.
     */
    const recover = (): void => {
      if (recovered) return;
      recovered = true;

      window.clearTimeout(safetyNet);

      // 1 ─ The contract. `release()` is idempotent and cancels the watchdog's
      // own timer on the way out. The follow-up check is not paranoia about the
      // contract: step 4 is only safe once the rule that hid these elements has
      // genuinely stopped matching, so this verifies that rather than assuming
      // it.
      window.__garReveal?.release();
      document.documentElement.classList.remove('is-revealing');

      // 2 ─ Pending work. Triggers first: a live trigger would otherwise be
      // free to build a replacement tween for a batch that has just been
      // cleaned. `kill()` here means "stop", not "revert" — the elements are
      // put right by step 4, deliberately, and with a known property list.
      for (const trigger of triggers) trigger.kill();
      for (const tween of tweens) tween.kill();

      // 3 & 4 ─ The elements themselves.
      const elements = Array.from(owned);
      if (elements.length === 0) return;
      clearActive(elements);
      gsap.set(elements, { clearProps: OWNED_PROPS });
    };

    try {
      const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-group]'));

      /* ── Grouped reveals ──────────────────────────────────────────────────
       * The group element is the trigger; its descendants animate as one
       * staggered unit. This reads as a single deliberate gesture rather than as
       * N independent elements each crossing the fold at their own moment.
       */
      for (const group of groups) {
        const children = Array.from(group.querySelectorAll<HTMLElement>('[data-reveal]'));
        if (children.length === 0) continue;

        /*
         * Recorded before the tween is built, not after. ScrollTrigger renders
         * the from-state as part of construction, so by the time `gsap.to()`
         * returns these elements may already be carrying inline `opacity: 0` —
         * and anything that can be carrying it has to be recoverable.
         */
        own(children);

        const tween = gsap.to(children, {
          opacity: 1,
          y: 0,
          duration: DURATION.slow,
          ease: EASE.reveal,
          stagger: STAGGER.base,
          delay: readDelay(group),
          overwrite: 'auto',
          scrollTrigger: {
            trigger: group,
            start: START,
            once: true,
          },
          onStart: () => markActive(children),
          onComplete: () => {
            markDone(children);
            clearActive(children);
          },
        });

        tweens.push(tween);
        if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
      }

      /* ── Standalone reveals ───────────────────────────────────────────────
       * Anything not owned by a group. `ScrollTrigger.batch` coalesces elements
       * that enter the viewport in the same frame into one tween, which keeps the
       * trigger count low on a long page.
       */
      const standalone = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
        (element) => !element.closest('[data-reveal-group]'),
      );

      if (standalone.length > 0) {
        triggers.push(
          ...ScrollTrigger.batch(standalone, {
            start: START,
            once: true,
            onEnter: (batch) => {
              // Recovery has already put these elements right; building a tween
              // now would only re-render a from-state onto them. Triggers are
              // killed there too, so this is the belt to that braces.
              if (recovered) return;

              const elements = batch as HTMLElement[];
              own(elements);

              tweens.push(
                gsap.to(elements, {
                  opacity: 1,
                  y: 0,
                  duration: DURATION.slow,
                  ease: EASE.reveal,
                  stagger: STAGGER.tight,
                  delay: readDelay(batch[0] ?? standalone[0] ?? document.body),
                  overwrite: 'auto',
                  onStart: () => markActive(elements),
                  onComplete: () => {
                    markDone(elements);
                    clearActive(elements);
                  },
                }),
              );
            },
          }),
        );
      }

      if (import.meta.env.DEV && injectedFault()) {
        // Deliberately after both blocks above: the tweens exist and their
        // from-states are rendered, which is precisely the state the inline
        // watchdog cannot recover on its own.
        throw new Error('[animations] injected reveal fault (dev only)');
      }

      /* ── Safety net ───────────────────────────────────────────────────────
       * If anything above silently failed to attach — a ScrollTrigger that never
       * fires because its trigger has zero height, for instance — content must
       * not stay invisible. Once the page has settled, force-reveal anything still
       * at opacity 0 that is already within the viewport.
       */
      safetyNet = window.setTimeout(() => {
        const stranded = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
          (element) => {
            if (element.hasAttribute('data-reveal-done')) return false;
            const rect = element.getBoundingClientRect();
            return rect.top < window.innerHeight && rect.bottom > 0;
          },
        );

        if (stranded.length > 0) {
          own(stranded);
          tweens.push(
            gsap.to(stranded, {
              opacity: 1,
              y: 0,
              duration: DURATION.base,
              overwrite: 'auto',
              // No `onStart` promotion: this is a recovery path, and promoting a
              // 340ms fade on content that is already stranded buys nothing. It must
              // still clear any stale flag.
              onComplete: () => {
                markDone(stranded);
                clearActive(stranded);
              },
            }),
          );
        }
      }, 2000);

      /*
       * Claimed LAST, not first. Everything above has now successfully attached, so
       * this module is genuinely able to reveal what `.is-revealing` hid. If any
       * line above had thrown, `recover()` has already put the page right and the
       * contract is released rather than claimed.
       */
      window.__garReveal?.claim();

      /*
       * Teardown is the same exit, not a second one. A matchMedia revert (reduced
       * motion enabled mid-session, a breakpoint crossed) must leave exactly what
       * a failure leaves: no armed contract, no pending tween, no inline
       * from-state — content, readable.
       */
      return recover;
    } catch (error) {
      // `reveal-norecover` is the control condition: the same throw, at the same
      // point, with the recovery suppressed, so the pre-fix behaviour can be
      // measured rather than described. DEV only — see `injectedFault()`.
      if (!(import.meta.env.DEV && injectedFault() === 'norecover')) recover();
      // Rethrown so the registry still names the module that failed in DEV. The
      // page has already been recovered by the time it does.
      throw error;
    }
  },
};
