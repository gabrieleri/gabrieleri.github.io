/**
 * ANIMATION ENTRY POINT
 * ─────────────────────────────────────────────────────────────────────────────
 * Imported once, by BaseLayout.astro, as a bundled module script.
 *
 * SCOPE
 * The foundational modules, the opening sequence and the first scroll story. The
 * remaining cinematic sequences are deliberately still absent; this file is the
 * seam where they arrive, one module per file under `modules/`:
 *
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
import { heroPointerModule } from './modules/hero-pointer';
import { introModule } from './modules/intro';
import { revealModule } from './modules/reveal';
import { whatIBuildModule } from './modules/what-i-build';
import type { AnimationModule } from './core/types';

/**
 * Order matters only for setup cost, not for correctness — modules are
 * independent by design and must not depend on each other's side effects.
 *
 * `intro` is listed first for one reason: it is the only module whose start time
 * a visitor can perceive. Everything else is waiting on a scroll or a pointer.
 */
const MODULES: readonly AnimationModule[] = [
  introModule,
  headerModule,
  revealModule,
  heroPointerModule,
  whatIBuildModule,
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
