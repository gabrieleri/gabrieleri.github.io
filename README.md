# gabrieleri.github.io

Personal portfolio of **Gabriele Antonio Ricucci** — Computer Engineering student and software developer.

Built as a static site with [Astro](https://astro.build), TypeScript and GSAP, deployed to GitHub Pages.

---

## Quick start

Node is pinned by [`.node-version`](.node-version) (currently 24.19.0). With [fnm](https://github.com/Schniz/fnm) installed, `fnm use` picks it up automatically.

```bash
npm install
npm run dev      # dev server at http://localhost:4321
npm run check    # astro check — TypeScript + Astro diagnostics
npm run build    # static output to dist/
npm run preview  # serve dist/ locally
```

`npm run check` is the type gate and runs in CI before every deploy.

---

## Core principle: HTML-first, animation-enhanced

Every piece of content is readable and navigable **before** any JavaScript runs. Motion is an enhancement layered on top of a complete document, never a prerequisite for seeing it.

This is enforced by an explicit contract rather than left to convention:

1. `src/layouts/BaseLayout.astro` contains one tiny inline script that stamps `class="js"` onto `<html>` **before first paint**.
2. `src/styles/base.css` hides animation from-states *only* under that class:

   ```css
   .js [data-reveal] { opacity: 0; }
   .js [data-reveal='rise'] { transform: translate3d(0, var(--motion-rise), 0); }
   ```

3. `src/animations/modules/reveal.ts` is what animates those elements back to visible.

The consequences are deliberate:

| Situation | Result |
| --- | --- |
| No JS / JS fails / bundle blocked | `.js` is never added, nothing is ever hidden, full content renders |
| GSAP fails but `.js` was set | A 2000 ms safety net in `reveal.ts` force-reveals anything still hidden in view |
| `prefers-reduced-motion: reduce` | CSS overrides the from-state to `opacity: 1; transform: none`, and motion modules are gated out |
| Print | From-states are reset, chrome is stripped |

**Never invert this** by hiding elements unconditionally and revealing them in JS — that makes content dependent on a script succeeding.

---

## Project structure

```
src/
├── animations/
│   ├── core/          # gsap bootstrap, motion tokens, types, module registry
│   ├── modules/       # one file per animation behaviour
│   └── index.ts       # entry — registers the module list and boots
├── assets/brand/      # the GAR monogram (never modified)
├── components/        # BrandMark, Header, Footer, Section, SEO, SkipLink
├── layouts/           # BaseLayout — the document shell
├── pages/             # index, 404, work/fantayoupong
├── sections/home/     # one file per homepage section (01–10)
├── styles/            # tokens → reset → typography → base → utilities
└── consts.ts          # site metadata, nav links, section manifest
```

Path aliases (`@components/*`, `@animations/*`, `@styles/*`, …) are declared in `tsconfig.json`.

### Why sections are separate files

`src/pages/index.astro` is a pure manifest — it imports ten section components in order and contains no markup, styles or animation of its own. Each section owns its own layout and scoped CSS, so a section can be reordered, removed or re-skinned without touching anything else.

---

## Design tokens

`src/styles/tokens.css` is the single source of truth, organised in nine numbered sections: raw palette → semantic aliases → typography → spacing → layout → motion → borders → z-index → brand geometry.

Components reference **semantic** tokens (`--color-text-muted`), never raw palette values (`--palette-ivory-muted`). Re-theming means editing the alias layer only.

```
Deep navy   #0B1626      Ivory        #F5EDE6
Soft navy   #101D2E      Muted ivory  #CFC7BF
Gold accent #C29A63      White        #FFFFFF
```

Measured contrast against deep navy: body text **14.9:1**, muted text **10.2:1**, gold accent **6.6:1** — all above WCAG AA. Gold is reserved for small accents (eyebrow indices, rules, focus rings) and never carries body copy.

Type is a fluid `clamp()` scale (`--text-2xs` … `--text-6xl`). Heading **level** and heading **size** are deliberately decoupled: semantics come from `<h1>`/`<h2>`, size comes from a `.display-*` class, so correct document outline never fights visual hierarchy.

### Motion tokens are mirrored

`src/animations/core/tokens.ts` mirrors the CSS motion values in seconds and maps the house cubic-béziers to GSAP's named eases (`--ease-out-expo` ↔ `'expo.out'`). CSS transitions and GSAP tweens therefore share one vocabulary. **Change both files together.**

---

## Animation architecture

No GSAP code lives in `.astro` files. Every behaviour is a typed module:

```ts
interface AnimationModule {
  id: string;
  selector?: string;              // skip entirely if nothing matches
  requires?: MotionCondition[];   // defaults to ['motionOk']
  setup(env: MotionEnv): (() => void) | void;   // returns optional teardown
}
```

`src/animations/core/registry.ts` builds **one** `gsap.matchMedia()` for the whole page and registers every module inside it. That gives:

- **Media gating for free** — a module declaring `requires: ['isDesktop']` is set up on entering that range and automatically reverted on leaving it.
- **Automatic reduced-motion handling** — the default `['motionOk']` requirement means a module simply never runs under `prefers-reduced-motion: reduce`, and any inline styles it wrote are reverted.
- **Fault isolation** — each `setup()` is wrapped in try/catch, so one broken module cannot take down the page. Errors surface in the dev console only.

`src/animations/core/gsap.ts` is the **only** place plugins are registered. GSAP 3.13+ made the former Club plugins free, so there is no auth token or private registry to configure in CI.

### Adding an animation

1. Create `src/animations/modules/<name>.ts` exporting an `AnimationModule`.
2. Add a `data-*` hook to the markup and document the contract in the module's header comment.
3. Register it in the `MODULES` array in `src/animations/index.ts`.

Never call `clearProps` on a `[data-reveal]` element — it would restore the hidden from-state.

---

## The brand mark

The GAR monogram is an **official brand asset and is never modified** — not redrawn, re-lettered, re-proportioned or reconstructed in markup. Astro's image pipeline only re-encodes and resizes it.

Two properties of the source file drive `src/components/BrandMark.astro`:

1. **No alpha channel.** Its baked background is `#0B1626` — byte-identical to `--palette-navy-deep` — so it composites invisibly on navy and would render as a navy rectangle on ivory or gold. The required `surface` prop makes that constraint explicit at every call site.
2. **~28 % baked padding.** The visible mark is `0.443` of the canvas (`--brand-mark-ratio`). The `size` prop refers to the *visible mark*, which is what a designer means; the component scales the canvas by `1/0.443` inside an overflow-clipped box to honour it.

Centring uses absolute positioning plus a 50 % `translate`, **not** grid or flex centring: both `place-items: center` and `margin: auto` apply *safe* alignment to an item larger than its container, snapping it to the start edge and framing the empty corner of the padded canvas instead of the mark. `translate` is used rather than `transform` so animation modules can drive `transform` freely.

Until a transparent or vector source exists, the mark may only be animated **as a complete asset** — masking, clipping, opacity, scale, translation. The G, A and R are not animated independently.

---

## Accessibility

- Semantic landmarks: `<header>`, `<main>`, `<nav aria-label>`, `<footer>`; one `<h1>` and nine `<h2>` on the homepage.
- Skip-to-content link, visible 2 px gold focus ring at 3 px offset on `:focus-visible`.
- The mobile nav button ships with the `hidden` attribute and is un-hidden by script, so a no-JS user never meets a dead control — they get a plain wrapped list instead.
- The collapsed nav panel is `visibility: hidden`, keeping its links out of the tab order; Escape closes it and returns focus to the toggle.
- The header never retracts while it contains focus.
- Decorative images carry `alt=""` and `aria-hidden`.

### Mobile nav uses clip-path, not the grid accordion

The panel is revealed with `clip-path: inset(0 0 100% 0)` → `inset(0)` rather than the usual `grid-template-rows: 0fr → 1fr` technique. That technique needs the flexible track to resolve to the item's max-content contribution; inside this absolutely-positioned container the available space is indefinite, so `1fr` resolves to the track's *base size*, which the child's `overflow: hidden` floors at zero. Measured in Chrome, computed `grid-template-rows` stayed at `8px` in **both** states and the panel never opened. Percentage insets resolve against the panel's own border box, so the clip-path reveal tracks real content height with no magic numbers and runs on the compositor.

---

## SEO

`src/components/SEO.astro` emits title, description, canonical, Open Graph, Twitter card, `theme-color` and Person JSON-LD. The structured data contains **only verifiable facts** — name, URL, job title, GitHub profile.

`@astrojs/sitemap` generates `sitemap-index.xml` at build time (zero runtime cost) and excludes `/404`. `public/robots.txt` points at it.

No `og:image` ships yet — see *Known gaps*.

---

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`: checkout → Node from `.node-version` → `npm ci` → `npm run check` → `npm run build` → upload artifact → deploy. A type error fails the build before anything is published.

Two GitHub Pages details that are easy to get wrong:

- This is a **user site** (`gabrieleri.github.io`), so `base` stays `/`. A project site would need `base: '/repo-name/'` and every absolute path would break without it.
- `public/.nojekyll` is required. Astro emits assets into `_astro/`, and Jekyll ignores underscore-prefixed directories — without this file every stylesheet and script 404s.

Enable Pages with **Source: GitHub Actions** in repository settings before the first deploy.

---

## Verified

- `npm run check` — 0 errors, 0 warnings, 0 hints across 30 files.
- `npm run build` — 3 pages, monogram re-encoded to WebP (934 kB → 1–4 kB per variant).
- Static HTML contains exactly one `<h1>` and nine `<h2>`, all ten section ids in order, skip link, `lang`, canonical.
- 23 ScrollTriggers created against the window scroller; reveals complete on scroll, nothing left hidden at page bottom.
- Header condense/retract, and retraction correctly suppressed while focus is inside.
- Mobile nav at 430 px: toggle appears below 768 px, `aria-expanded` toggles, panel clips open to its full 227 px, links leave the tab order when closed, Escape closes and returns focus.
- No horizontal overflow at 320/375/430/500/576/600/700/767/900/1280 px.

## Known gaps

- **Lighthouse has not been run.** Targets: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.
- **`prefers-reduced-motion` is verified by code inspection, not at runtime.** The CSS overrides and the `requires: ['motionOk']` gate are in place but have not been exercised with the OS setting enabled.
- **No `og:image`.** Needs a designed share card; a cropped monogram would look accidental at 1200×630.
- **The favicons are crops of the supplied monogram** (a masking operation, no redrawing). They need sign-off, or replacement from a proper source.
- **A transparent or vector GAR source** would unlock the mark on ivory surfaces and richer mask-based reveals.
- Real content — project screenshots, extended experience — is intentionally absent. Nothing here is invented.

---

## Conventions

- Reference semantic tokens, not raw palette values.
- Animation logic belongs in `src/animations/modules/`, never in `.astro` files.
- Markup contracts (`data-*` hooks) are documented in the module that consumes them.
- Prefer logical properties (`inline-size`, `inset-block-start`) over physical ones.
- Do not introduce a UI framework, Tailwind, or another animation library without a compelling technical reason.
