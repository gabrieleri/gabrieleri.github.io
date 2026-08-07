/**
 * GSAP BOOTSTRAP
 * ─────────────────────────────────────────────────────────────────────────────
 * The single place where GSAP is imported, configured and where plugins are
 * registered. No other module may call `gsap.registerPlugin`.
 *
 * Only free-tier plugins are used. ScrollTrigger has always been free, and as of
 * GSAP 3.13 the entire former "Club" toolset is free as well — so this project
 * needs no auth token, no private registry, and no special CI configuration.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DURATION, EASE } from './tokens';

let initialised = false;

/**
 * Registers plugins and applies project-wide defaults. Idempotent — safe to call
 * from multiple entry points.
 */
export function initGsap(): { gsap: typeof import('gsap').gsap; ScrollTrigger: typeof ScrollTrigger } {
  if (initialised) return { gsap, ScrollTrigger };

  gsap.registerPlugin(ScrollTrigger);

  // Project-wide tween defaults, so individual modules stay declarative.
  gsap.defaults({
    duration: DURATION.slow,
    ease: EASE.outExpo,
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

  // Recalculate trigger positions once webfonts and images have settled.
  // Without this, triggers computed against an unloaded layout fire early.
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
