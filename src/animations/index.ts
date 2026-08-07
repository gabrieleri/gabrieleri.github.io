/**
 * ANIMATION ENTRY POINT
 * ─────────────────────────────────────────────────────────────────────────────
 * Imported once, by BaseLayout.astro, as a bundled module script.
 *
 * PHASE 1 SCOPE
 * Only the foundational modules are wired up. The cinematic sequences described
 * in the brief are deliberately absent; this file is the seam where they will be
 * added, one module per file under `modules/`:
 *
 *   modules/hero-intro.ts       01  brand introduction
 *   modules/what-i-build.ts     02  capability sequence
 *   modules/work-intro.ts       03  transition into project space
 *   modules/fyp-showcase.ts     04  FantaYouPong system explanation
 *   modules/technologies.ts     07  stack composition
 *   modules/brand-outro.ts      10  closing GAR moment
 *
 * Adding one means: create the module, import it, append it to MODULES. Nothing
 * else in the codebase changes.
 */

import { runModules } from './core/registry';
import { headerModule } from './modules/header';
import { revealModule } from './modules/reveal';
import type { AnimationModule } from './core/types';

/**
 * Order matters only for setup cost, not for correctness — modules are
 * independent by design and must not depend on each other's side effects.
 */
const MODULES: readonly AnimationModule[] = [headerModule, revealModule];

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
