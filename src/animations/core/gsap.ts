/**
 * GSAP BOOTSTRAP
 * ─────────────────────────────────────────────────────────────────────────────
 * The single place where GSAP is imported, configured, and where plugins and
 * eases are registered. No other module may call `gsap.registerPlugin`.
 *
 * As of GSAP 3.13 the entire former "Club" toolset is free, so this project
 * needs no auth token, no private registry and no special CI configuration.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';
import { DURATION, EASE, EASE_CURVES } from './tokens';

let initialised = false;

/**
 * Registers plugins, eases and project-wide defaults. Idempotent — safe to call
 * from multiple entry points.
 */
export function initGsap(): {
  gsap: typeof import('gsap').gsap;
  ScrollTrigger: typeof ScrollTrigger;
} {
  if (initialised) return { gsap, ScrollTrigger };

  gsap.registerPlugin(ScrollTrigger, CustomEase);

  /*
   * The motion vocabulary, registered from the same control points tokens.css
   * uses. This is what lets a CSS hover transition and a GSAP tween of the same
   * verb be genuinely identical rather than merely similar — see the note in
   * core/tokens.ts on why the built-in named eases are not used.
   */
  for (const [name, points] of Object.entries(EASE_CURVES)) {
    CustomEase.create(name, `M0,0 C${points.split(',').map((n) => n.trim()).join(',')} 1,1`);
  }

  // Project-wide tween defaults, so individual modules stay declarative.
  gsap.defaults({
    duration: DURATION.slow,
    ease: EASE.reveal,
  });

  gsap.config({
    // We never animate elements into a different document (no iframes).
    autoSleep: 60,
    // Surface GSAP's own warnings in development only.
    nullTargetWarn: import.meta.env.DEV,
  });

  ScrollTrigger.config({
    // `resize` alone is enough; listening to visualViewport events causes
    // spurious refreshes when the mobile URL bar collapses, which produces a
    // visible jump mid-scroll.
    autoRefreshEvents: 'visibilitychange,DOMContentLoaded,load',
  });

  /*
   * Recalculate trigger positions once webfonts have settled. Without this,
   * triggers computed against a fallback-font layout fire early — and this
   * project swaps two display cuts, so the shift is real rather than theoretical.
   */
  if (document.fonts?.status !== 'loaded') {
    void document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }

  // Dev-only handles so GSAP state can be inspected from the console. Stripped
  // from production bundles by the `import.meta.env.DEV` guard.
  if (import.meta.env.DEV) {
    Object.assign(window as unknown as Record<string, unknown>, { gsap, ScrollTrigger });
  }

  initialised = true;
  return { gsap, ScrollTrigger };
}

export { gsap, ScrollTrigger };
