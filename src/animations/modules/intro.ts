/**
 * INTRO
 * ─────────────────────────────────────────────────────────────────────────────
 * The opening GAR → hero sequence. One timeline, not two.
 *
 * The brief is explicit that this must not read as an intro animation, a pause,
 * and then a separate homepage animation. So the monogram's exit, the header's
 * entrance and the hero's reveal are all positions on a single timeline and they
 * deliberately overlap: the centred mark is still fading when the header mark is
 * already arriving, which is what sells the handoff as one continuous movement
 * rather than two events.
 *
 * WHAT THIS MODULE DOES NOT OWN
 *
 *   • The from-states. They live in `base.css` and in `BrandIntro.astro`, because
 *     they must be true at first paint — applying them here would flash the
 *     content first.
 *   • The decision to run at all. That is made pre-paint by the inline arming
 *     script in `BaseLayout.astro`, which also owns the watchdog that undoes
 *     everything if this module never arrives.
 *
 * So this module can only ever make things *appear*. If it is never imported,
 * never parsed, or throws on its first line, the page still resolves to fully
 * visible content on its own. That is the whole reason it is safe to hide an h1.
 *
 * THE HANDOFF (brief §7)
 *
 * The centred mark is not physically moved into the header. A single DOM node
 * flown across the viewport would have to reconcile two different layout
 * contexts, two different sizes and a fixed-to-static position change, and it
 * would need re-measuring on every resize. Instead two marks cross-fade with
 * overlapping timing and a small counter-scale, which the eye reads as the same
 * object settling into place — and which cannot break on resize, because neither
 * element ever leaves its own layout.
 */

import { DURATION, EASE, RISE, STAGGER } from '../core/tokens';
import type { AnimationModule, MotionEnv } from '../core/types';

/** The contract published by the inline arming script in BaseLayout.astro. */
interface IntroController {
  readonly mode: 'full' | 'short';
  /** Cancels the watchdog. Returns the mode that was armed. */
  claim(): 'full' | 'short';
  /** Strips every intro from-state. Idempotent. */
  release(): void;
}

declare global {
  interface Window {
    __garIntro?: IntroController;
  }
}

/**
 * An opening sequence happens once per page load, full stop.
 *
 * `runModules` builds every module inside one `gsap.matchMedia()`, so crossing
 * *any* registered breakpoint — dragging a window across 1024px, rotating a
 * phone — tears the modules down and sets them up again. For a scroll reveal
 * that is exactly right. For an introduction it would mean replaying the brand
 * animation because someone resized their window, so this guard makes the second
 * setup a no-op. The teardown that preceded it has already released the
 * from-states, so the hero is left visible rather than mid-sequence.
 */
let consumed = false;

/** Choreography, in seconds from the start of the timeline. Mirrors the brief. */
const CUE = {
  markIn: 0.15,
  /* 0.85 → 1.15 is the hold. Nothing is scheduled in it on purpose: the pause is
   * the part that makes the rest read as deliberate rather than busy. */
  markOut: 1.15,
  header: 1.18,
  eyebrow: 1.3,
  line: [1.45, 1.55],
  support: 1.7,
  current: 1.82,
  actions: 1.95,
} as const;

/**
 * The abbreviated sequence for a repeat visit in the same session.
 *
 * Rather than write a second choreography, the hero half of the timeline is
 * replayed on a compressed clock: cues are measured from the eyebrow and scaled,
 * so the *order* and the *proportions* survive while the whole thing lands in
 * about half a second. It reads as the same gesture, played quickly, which is
 * the point — a returning visitor should recognise the site, not sit through its
 * introduction again.
 */
const SHORT = { scale: 0.28, offset: 0.03 } as const;

/**
 * How much faster the remainder plays once the visitor shows they would rather
 * get on with it. Fast-forwarding rather than cutting keeps the handoff legible
 * instead of making content pop in.
 */
const SKIP_TIME_SCALE = 5;

function markDone(elements: Element[]): void {
  for (const element of elements) element.setAttribute('data-intro-done', '');
}

export const introModule: AnimationModule = {
  id: 'intro',
  selector: '[data-brand-intro]',

  setup({ gsap, root }: MotionEnv) {
    const controller = window.__garIntro;

    // No controller means no sequence was armed: reduced motion, a page that
    // does not opt in, or the watchdog has already fired. Nothing to do, and
    // nothing is hidden.
    if (!controller || consumed) return;
    consumed = true;

    const mode = controller.claim();

    const one = <T extends HTMLElement>(selector: string): T | null =>
      root.querySelector<T>(selector);
    const all = <T extends HTMLElement>(selector: string): T[] =>
      Array.from(root.querySelectorAll<T>(selector));

    const clip = one('[data-brand-intro-clip]');
    const mark = one('[data-brand-intro-mark]');
    const backdrop = one('[data-hero-backdrop]');
    const headerItems = all('[data-intro="header"]');
    const eyebrow = one('[data-hero-eyebrow]');
    const lines = all('[data-hero-line]');
    const support = one('[data-hero-support]');
    const current = one('[data-hero-current]');
    const actions = all('[data-hero-actions] [data-intro]');

    const animated: Element[] = [
      ...headerItems,
      ...lines,
      ...actions,
      eyebrow,
      support,
      current,
    ].filter((element): element is HTMLElement => element !== null);

    const finish = (): void => {
      markDone(animated);
      // Removes `.is-intro*` from <html>. Every from-state selector is anchored
      // on those classes, so from this moment the CSS could not re-hide anything
      // even if an inline style were cleared.
      controller.release();
    };

    const tl = gsap.timeline({
      defaults: { ease: EASE.outExpo, duration: DURATION.slow },
      onComplete: finish,
    });

    if (mode === 'full' && clip && mark) {
      /*
       * The mask reveal. `inset()` percentages resolve against the element's own
       * border box, so the wipe tracks the mark at any viewport width with no
       * measurement — and clip-path is composited rather than laid out.
       *
       * Both ends are stated explicitly rather than letting GSAP read the start
       * from the cascade: computed `clip-path` comes back in mixed units, and an
       * interpolation between two differently-shaped strings is not guaranteed.
       */
      tl.fromTo(
        clip,
        { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.7, ease: EASE.outExpo },
        CUE.markIn,
      );

      // Opacity and scale ride on the inner element so neither has to share a
      // property with the wipe.
      tl.fromTo(
        mark,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, duration: 0.7, ease: EASE.outExpo },
        CUE.markIn,
      );

      /*
       * The exit. A fractional scale *up* rather than down: the mark reads as
       * settling toward the viewer and dissolving, which is continuous with the
       * header mark arriving, whereas shrinking would read as the object leaving
       * and a different object appearing.
       */
      tl.to(
        mark,
        { opacity: 0, scale: 1.015, duration: 0.34, ease: EASE.outQuart },
        CUE.markOut,
      );

      /*
       * The hero's atmosphere blooms back in as the mark dissolves. It is held
       * at zero until this moment so the opening frame is flat `#0B1626` — see
       * the note on `.hero__backdrop` in Hero.astro for why that is a hard
       * requirement of the asset rather than a preference.
       */
      if (backdrop) {
        tl.fromTo(
          backdrop,
          { opacity: 0 },
          { opacity: 1, duration: DURATION.cinematic, ease: EASE.outQuart },
          CUE.markOut,
        );
      }
    }

    // ── The handoff and the hero ───────────────────────────────────────────

    const isFull = mode === 'full';
    const at = (cue: number): number =>
      isFull ? cue : (cue - CUE.eyebrow) * SHORT.scale + SHORT.offset;
    const duration = isFull ? DURATION.slow : DURATION.fast;
    const lineDuration = isFull ? DURATION.slower : DURATION.base;

    /*
     * The header animates in the full sequence only, and this is a correctness
     * requirement rather than a stylistic one. Under the short sequence the
     * header carries no from-state in CSS — it is on screen from first paint —
     * so a `fromTo` here would render its from-values immediately and blink the
     * masthead out on every repeat visit.
     */
    if (isFull && headerItems.length > 0) {
      tl.fromTo(
        headerItems,
        { opacity: 0, y: 8 },
        { opacity: 1, y: 0, duration, stagger: STAGGER.base },
        CUE.header,
      );
    }

    if (eyebrow) {
      tl.fromTo(eyebrow, { opacity: 0 }, { opacity: 1, duration }, at(CUE.eyebrow));
    }

    /*
     * The headline. Each line slides up from behind its own clipping parent —
     * `yPercent` rather than `y` so the travel is expressed relative to the
     * line's own height and stays correct when it wraps onto a second row on a
     * narrow viewport. The two lines are offset by 100ms rather than staggered
     * as a group, because the brief gives them distinct cues and because the
     * offset is what makes it read as a sentence being written rather than a
     * block arriving.
     */
    lines.forEach((line, index) => {
      tl.fromTo(
        line,
        /*
         * `y: 0` is not redundant, it is the fix for a real bug.
         *
         * GSAP seeds a tween's starting transform by parsing the element's
         * computed matrix. The CSS from-state is `translate3d(0, 115%, 0)`, and a
         * computed matrix has already resolved that percentage against the line
         * box — so GSAP reads it back as `y: 90.8px`, not as `yPercent: 115`.
         * Declaring `yPercent: 115` here then adds a *second*, independent offset
         * on top of it. Animating `yPercent` to 0 clears only that one and leaves
         * the parsed `y` in place, so the line finishes its reveal still sitting a
         * full line-height below the mask, clipped and invisible — while its
         * opacity, which has no such shadow value, animates to 1 and makes every
         * "is anything still hidden?" check pass.
         *
         * Zeroing `y` explicitly puts the whole vertical offset in `yPercent`,
         * which is the one the tween actually controls.
         */
        { yPercent: 115, y: 0, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: lineDuration, ease: EASE.outExpo },
        at(CUE.line[Math.min(index, CUE.line.length - 1)] ?? CUE.eyebrow),
      );
    });

    for (const [element, cue] of [
      [support, CUE.support],
      [current, CUE.current],
    ] as const) {
      if (!element) continue;
      tl.fromTo(
        element,
        { opacity: 0, y: RISE.base },
        { opacity: 1, y: 0, duration },
        at(cue),
      );
    }

    if (actions.length > 0) {
      tl.fromTo(
        actions,
        { opacity: 0, y: RISE.base },
        { opacity: 1, y: 0, duration, stagger: STAGGER.base },
        at(CUE.actions),
      );
    }

    /*
     * ── Yielding to the visitor ────────────────────────────────────────────
     *
     * Any sign that someone wants to act — scrolling, tapping, or pressing a key
     * — winds the rest of the sequence forward instead of making them wait it
     * out. The keyboard case is the one that matters most: `Tab` must not land
     * focus on a header link that is still at opacity 0, and this resolves that
     * without a special case, because the header is the first thing the
     * fast-forward completes.
     */
    const yield_ = (): void => {
      if (!tl.isActive()) return;
      tl.timeScale(SKIP_TIME_SCALE);
    };

    const options = { passive: true, once: true } as const;
    window.addEventListener('wheel', yield_, options);
    window.addEventListener('touchmove', yield_, options);
    window.addEventListener('pointerdown', yield_, options);
    window.addEventListener('keydown', yield_, { once: true });

    return () => {
      window.removeEventListener('wheel', yield_);
      window.removeEventListener('touchmove', yield_);
      window.removeEventListener('pointerdown', yield_);
      window.removeEventListener('keydown', yield_);
      tl.kill();

      /*
       * Order matters here, and getting it wrong strands the hero.
       *
       * `kill()` stops the timeline but leaves behind whatever inline styles it
       * had written — mid-sequence that is an arbitrary opacity like 0.34. Those
       * inline values outrank the CSS from-state, so releasing the classes alone
       * would leave the hero frozen at whatever frame it happened to reach. The
       * inline styles have to be cleared first; only then does the element fall
       * back to the cascade, and only then is removing the classes enough to
       * guarantee it lands fully visible.
       *
       * Whatever caused the teardown — a breakpoint crossing, or reduced motion
       * being switched on mid-sequence — the exit condition is the same, and it
       * is never "still hidden".
       */
      const targets = [...animated, clip, mark, backdrop].filter(
        (element): element is HTMLElement => element !== null,
      );
      if (targets.length > 0) gsap.set(targets, { clearProps: 'all' });

      finish();
    };
  },
};
