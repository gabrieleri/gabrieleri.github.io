/**
 * ANIMATION ENTRY POINT
 * ─────────────────────────────────────────────────────────────────────────────
 * Imported once, by BaseLayout.astro, as a bundled module script.
 *
 * THE MOTION BUDGET IS FULL.
 * Three memorable moments, in descending volume, and no more:
 *
 *   1. `aperture`   Identity → FantaYouPong. Loudest. Scrubbed by scroll.
 *   2. `depth`      Surface → Logic → System. Middle. Plays once.
 *   3. `signature`  The exit settle. Quietest. One traversal.
 *
 * Anything new has to DISPLACE one of them, not join them. Complexity in this
 * system comes from orchestration — overlapping phases, shared easing curves,
 * one moment rhyming with another — never from adding a fourth thing that moves.
 *
 * Everything else here is foundational: `reveal` is load-bearing for content
 * visibility, `header` and `act-spy` are orientation affordances that run even
 * under reduced motion, and `intro` is the opening, compressed into the identity
 * act rather than staged in front of it.
 */

import { runModules } from './core/registry';
import { actSpyModule } from './modules/act-spy';
import { apertureModule } from './modules/aperture';
import { depthModule } from './modules/depth';
import { explodedSystemModule } from './modules/exploded-system';
import { headerModule } from './modules/header';
import { introModule } from './modules/intro';
import { revealModule } from './modules/reveal';
import { signatureModule } from './modules/signature';
import type { AnimationModule } from './core/types';

/**
 * Order matters only for setup cost, not for correctness — modules are
 * independent by design and must not depend on each other's side effects.
 *
 * `intro` is listed first for one reason: it is the only module whose start time
 * a visitor can perceive. Everything else is waiting on a scroll.
 */
const MODULES: readonly AnimationModule[] = [
  introModule,
  headerModule,
  actSpyModule,
  revealModule,
  apertureModule,
  depthModule,
  signatureModule,
  explodedSystemModule,
];

let teardown: (() => void) | null = null;

function boot(): void {
  if (teardown) return;
  teardown = runModules(MODULES);
}

/**
 * Astro bundles this as a deferred module script, so the DOM is already parsed
 * by the time it executes. The readyState check is a guard for the case where
 * this entry is ever imported from a non-deferred context.
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
