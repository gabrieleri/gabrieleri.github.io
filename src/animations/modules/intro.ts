/**
 * INTRO
 * ─────────────────────────────────────────────────────────────────────────────
 * The opening identity sequence.
 *
 * THERE IS NO PRELOADER, AND THAT IS THE DESIGN.
 * An earlier iteration opened with a centred monogram over an empty field, held,
 * and then handed off to the composition. That is a preloader with a brand on
 * it: it delays the content, it has to be skippable, and on a repeat visit it is
 * purely a tax. The introduction is now *compressed into the identity act
 * itself* — the composition assembles in place, in reading order, and the reader
 * is looking at real content from the first frame.
 *
 * WHAT THIS MODULE DOES NOT OWN
 *
 *   • The from-states. They live in `base.css`, because they must be true at
 *     first paint — applying them here would flash the content first.
 *   • The decision to run at all. That is made pre-paint by the inline arming
 *     script in `BaseLayout.astro`, which also owns the watchdog that undoes
 *     everything if this module never arrives.
 *
 * So this module can only ever make things *appear*. If it is never imported,
 * never parsed, or throws on its first line, the page still resolves to fully
 * visible content on its own. That is the whole reason it is safe to hide an h1.
 */

import { DURATION, EASE, STAGGER } from '../core/tokens';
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
 * that is exactly right. For an introduction it would mean replaying the opening
 * because someone resized their window, so this guard makes the second setup a
 * no-op. The teardown that preceded it has already released the from-states, so
 * the identity is left visible rather than mid-sequence.
 */
let consumed = false;

/**
 * Choreography, in seconds from the start of the timeline.
 *
 * The order is the reading order, and the overlaps are what stop it reading as
 * a queue of separate elements each waiting its turn. The wordmark lines are the
 * only pair with a deliberate gap between them — a name has two halves and the
 * beat between them is the whole gesture.
 */
const CUE = {
  header: 0.0,
  eyebrow: 0.08,
  line: 0.1,
  role: 0.34,
  note: 0.42,
  portal: 0.31,
  cue: 0.5,
} as const;

/**
 * The abbreviated sequence for a repeat visit in the same session.
 *
 * Rather than write a second choreography, the same cues are replayed on a
 * compressed clock: the ORDER and the PROPORTIONS survive while the whole
 * thing lands in about 450ms against the full sequence's 1.3s. It reads as
 * the same gesture played quickly, which is the point — a returning visitor
 * should recognise the site, not sit through its introduction again.
 *
 * BOTH positions and durations are scaled. Scaling positions alone leaves
 * every tween running its full length and merely overlaps them, which is what
 * this constant used to do: the "short" sequence ran for 1.04s against the
 * full 1.32s, and a returning visitor waited almost as long as a new one.
 */
const SHORT_SCALE = 0.34;

function markDone(elements: Element[]): void {
  for (const element of elements) element.setAttribute('data-intro-done', '');
}

export const introModule: AnimationModule = {
  id: 'intro',
  selector: '[data-identity-line]',

  setup({ gsap, root }: MotionEnv) {
    const controller = window.__garIntro;

    // No controller means no sequence was armed: reduced motion, a page that
    // does not opt in, or the watchdog has already fired. Nothing to do, and
    // nothing is hidden.
    if (!controller || consumed) return;
    consumed = true;

    const mode = controller.claim();
    const scale = mode === 'short' ? SHORT_SCALE : 1;

    /** A cue position on the mode's clock. */
    const at = (cue: number): number => cue * scale;

    /**
     * A duration on the mode's clock.
     *
     * Scaling positions alone does not shorten a sequence — it only overlaps the
     * tweens more, because each one still runs for its full length. The short mode
     * has to compress BOTH, which is what makes it the same gesture played quickly
     * rather than the same gesture started sooner.
     *
     * Floored at 0.12s (`DURATION.instant`): below that a fade stops reading as
     * motion and starts reading as a flicker, which is worse than no sequence.
     */
    const dur = (duration: number): number => Math.max(duration * scale, DURATION.instant);

    const all = <T extends HTMLElement>(selector: string): T[] =>
      Array.from(root.querySelectorAll<T>(selector));

    const lines = all('[data-identity-line]');
    const headers = all('[data-intro="header"]');
    const eyebrow = all('[data-identity-eyebrow]');
    const role = all('[data-identity-role]');
    const note = all('[data-identity-note]');
    const portal = all('[data-identity-portal]');
    const cue = all('.identity__cue');

    /**
     * Everything the timeline touches, so the `data-intro-done` flag (which
     * releases the `will-change` hints) can be set in one place on completion
     * rather than per-tween.
     */
    const touched = [...lines, ...headers, ...eyebrow, ...role, ...note, ...portal, ...cue];

    /**
     * THE INLINE STYLES ARE THE SEQUENCE'S TOOL, NOT ITS LEGACY.
     *
     * `sweep()` below finishes by writing `opacity: 1` inline on every
     * `[data-intro]` element, which is correct while the sequence is landing and
     * wrong the moment it has landed: an inline declaration outranks the
     * stylesheet, so those elements stayed permanently pinned by a value the
     * intro no longer had any business owning.
     *
     * That is not merely untidy. It silently defeated the pressed states in
     * `Header.astro` — a `:active { opacity: … }` rule cannot win against an
     * inline opacity — so the masthead brand and the Act Index trigger, the most
     * pressed control on a phone, gave no press feedback on the homepage while
     * the same controls answered correctly on every other page, where no intro
     * runs. A property that two systems both believe they own is a property
     * neither of them controls.
     *
     * ORDER IS THE WHOLE TRICK, and it is the order `modules/reveal.ts` recovery
     * already uses: release the contract FIRST so the `.is-intro` from-state
     * rules stop matching, and only then hand the properties back. Reversed,
     * this would return the elements to a rule that hides them.
     *
     * The list is exactly what this module writes — opacity and the transform
     * behind `y`/`yPercent`, plus the promotion hint defensively — and never
     * `all`, which would take authored inline styles this module never set.
     */
    const handBack = (): void => {
      const owned = all<HTMLElement>('[data-intro]');
      if (owned.length === 0) return;
      gsap.set(owned, { clearProps: 'opacity,transform,transformOrigin,willChange' });
    };

    const timeline = gsap.timeline({
      onComplete: () => {
        markDone(touched);
        // Hand the from-states back to the arming script so the classes come off
        // <html> and no stale `.is-intro` rule can affect a later state change.
        controller.release();
        // ...and only now, with nothing in the cascade wanting these hidden, hand
        // the inline properties back too.
        handBack();
      },
    });

    /*
     * The header only animates in during the full sequence. In the short one it
     * is present and interactive from the first frame — a returning visitor
     * should never have to wait to reach the navigation, and nothing focusable
     * is ever invisible.
     */
    if (mode === 'full' && headers.length > 0) {
      timeline.to(
        headers,
        {
          opacity: 1,
          y: 0,
          duration: dur(DURATION.slow),
          ease: EASE.reveal,
          stagger: STAGGER.tight,
        },
        at(CUE.header),
      );
    }

    if (eyebrow.length > 0) {
      timeline.to(
        eyebrow,
        { opacity: 1, duration: dur(DURATION.slow), ease: EASE.reveal },
        at(CUE.eyebrow),
      );
    }

    /*
     * The masked line reveal.
     *
     * BOTH `y` AND `yPercent` ARE ZEROED, and that is not belt-and-braces — it
     * is required. The from-state in base.css is written as a percentage
     * (`translate3d(0, 112%, 0)`) so it scales with a line that has wrapped onto
     * two rows at 320px. But `getComputedStyle` resolves that percentage to a
     * pixel matrix before GSAP ever sees it, so GSAP parses the element as
     * `y: 46.8` / `yPercent: 0` and animating `yPercent` alone is a no-op — the
     * line stays translated and clipped, at full opacity, invisible.
     *
     * Zeroing both is the only formulation that is correct no matter how the
     * initial transform was authored.
     */
    if (lines.length > 0) {
      if (mode === 'full') {
        timeline.set(lines, { skewY: -3, transformOrigin: 'left bottom' }, at(CUE.line));
      }
      timeline.to(
        lines,
        {
          y: 0,
          yPercent: 0,
          skewY: 0,
          opacity: 1,
          duration: dur(DURATION.deep),
          ease: EASE.reveal,
          stagger: mode === 'short' ? STAGGER.tight : STAGGER.loose,
        },
        at(CUE.line),
      );
    }

    /*
     * The portal arrives WHILE the second line is still travelling. That overlap
     * is what makes the identity and the aperture read as one composition rather
     * than as a headline followed by a picture.
     */
    if (portal.length > 0) {
      timeline.to(
        portal,
        { opacity: 1, y: 0, duration: dur(DURATION.deep), ease: EASE.reveal },
        at(CUE.portal),
      );
    }

    for (const [elements, cueTime] of [
      [role, CUE.role],
      [note, CUE.note],
      [cue, CUE.cue],
    ] as const) {
      if (elements.length === 0) continue;
      timeline.to(
        elements,
        { opacity: 1, y: 0, duration: dur(DURATION.slow), ease: EASE.reveal },
        at(cueTime),
      );
    }

    /*
     * THE SWEEP. Anything armed by the intro contract that this choreography does
     * not name explicitly still has to end up visible — so adding a `data-intro`
     * element to the identity act can never strand it at opacity 0.
     *
     * It runs as an explicit call at the end of the timeline rather than as a
     * `.set()` with a function target: a function target is resolved when the
     * tween renders, and if it resolves to an empty array the whole thing is a
     * silent no-op. This is the last line of defence for hidden content, so it
     * does not get to fail quietly.
     */
    const sweep = (): void => {
      const stragglers = all<HTMLElement>('[data-intro]');
      if (stragglers.length > 0) {
        gsap.set(stragglers, { opacity: 1, y: 0, yPercent: 0 });
      }
    };
    timeline.call(sweep, undefined, '>');

    /*
     * A reader who starts scrolling has told us they would rather get on with it.
     * Fast-forwarding rather than cutting keeps the sequence legible instead of
     * making content pop in.
     */
    const onFirstScroll = (): void => {
      if (timeline.isActive()) timeline.timeScale(4);
    };
    window.addEventListener('scroll', onFirstScroll, { once: true, passive: true });

    return () => {
      window.removeEventListener('scroll', onFirstScroll);
      timeline.kill();

      /*
       * Never leave content mid-sequence, and mind the ORDER.
       *
       * `release()` comes first because it strips the `.is-intro` classes from
       * <html>, which is what makes the CSS from-states stop matching. Only then
       * is it safe to sweep the inline styles: doing it the other way round would
       * briefly hand the elements back to a rule that hides them.
       *
       * The sweep sets explicit visible values rather than using `clearProps`,
       * for the same reason — clearing the inline style is only safe once
       * nothing in the cascade wants the element hidden, and this teardown may
       * run at any moment.
       *
       * `handBack()` then removes that inline residue, and it is safe in exactly
       * the same window: `release()` has already stripped the arming classes, so
       * the elements are visible on their own terms rather than on the sweep's.
       * The sweep stays as the belt to this brace — if anything ever prevented
       * the classes coming off, the explicit values are still there to be read.
       */
      controller.release();
      markDone(touched);
      sweep();
      handBack();
    };
  },
};

export {};
