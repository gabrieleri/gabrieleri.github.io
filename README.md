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

Measured against a **production build** (`dist/`) served over HTTP, driven by Puppeteer and Lighthouse against Chrome 151. The harness lives outside this repo so no test tooling is added to `package.json`.

**Lighthouse — 100 / 100 / 100 / 100** on both routes, mobile and desktop:

| Route | Form factor | Perf | A11y | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | 100 | 100 | 100 | 100 | 1.5 s | 0 ms | 0.001 |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 ms | 0 |
| `/work/fantayoupong` | mobile | 100 | 100 | 100 | 100 | 1.4 s | 0 ms | 0.001 |
| `/work/fantayoupong` | desktop | 100 | 100 | 100 | 100 | 0.4 s | 0 ms | 0 |

- **axe-core: 0 violations** on both routes at 1440 px and 390 px.
- **Reduced motion, via real CDP media emulation** (not a CSS override): all 47 `[data-reveal]` elements are at full opacity with no transform at load, so nothing depends on scrolling or on GSAP. The nav opens and re-closes within 120 ms — far inside the normal 520 ms transition — confirming transitions collapse and no delay leaves a closed control focusable.
- **Responsive: 18 runs** (320/375/390/430/768/1024/1280/1440/1920 px × both routes) with zero horizontal overflow and zero stranded reveals after a full scroll.
- **Keyboard:** first Tab reaches the skip link, which slides fully on screen within 150 ms (and instantly under reduced motion) and moves focus to `<main>`; closed mobile panel links never enter the tab order; Enter opens the menu, Tab enters it, Escape closes it and returns focus to the toggle; every focus stop shows a 2 px ring.
- **Structure:** one `<h1>`, correct `h2`/`h3` nesting with no skipped levels, landmarks `main` / `footer` / `nav[Primary]` / `nav[Footer]`, no duplicate landmark names.
- **Routing:** `/work/fantayoupong` resolves with and without a trailing slash, unknown paths serve the custom 404, canonicals are absolute and correct, sitemap lists exactly the two real pages, and no asset reference is non-root-relative.

## Known gaps

- **No `og:image`.** Deferred by decision. The Open Graph plumbing is in place and awaits a designed 1200×630 asset; a cropped monogram would look accidental.
- **The favicons are crops of the supplied monogram** (a masking operation, no redrawing), approved as a temporary solution pending a dedicated simplified or vector mark.
- **No transparent or vector GAR source exists.** Until one does, the mark is navy-surface only — no background removal, no vectorisation, no reconstruction in CSS or type.
- **Lighthouse throttling is simulated**, and the site was measured over localhost. Real-world figures over GitHub Pages will differ, though headroom is large.
- `forced-reflow-insight` appears as a non-weighted diagnostic on the homepage. Harmless at TBT 0 ms, but worth re-checking once the Phase 2 scroll sequences land.
- Real content — project screenshots, extended experience — is intentionally absent. Nothing here is invented.

## Payload

Transferred bytes for a cold homepage load (uncompressed, as served by the local preview; GitHub Pages compresses text assets automatically):

| Asset | Raw | Gzip |
| --- | --- | --- |
| `gsap` chunk | 112.8 kB | **44.4 kB** |
| `BaseLayout` CSS | 18.5 kB | 4.5 kB |
| homepage CSS | 8.6 kB | 1.7 kB |
| homepage HTML | 23.4 kB | 4.9 kB |
| boot script | 3.3 kB | 1.5 kB |
| monogram (3 marks, WebP) | 4.7 kB desktop / 10.1 kB mobile @2× | — |

The 956 502-byte source PNG never ships. Astro emits WebP at exactly the rendered size (77², 217², 253²) with a 2× variant via `srcset` — a **99.5 % reduction**, and intrinsic dimensions match rendered dimensions with no oversampling. Further image optimisation is not worthwhile: the largest variant is 4.8 kB. GSAP dominates the payload at 44 kB gzipped and is the only meaningful lever if the budget ever tightens.

---

## Conventions

- Reference semantic tokens, not raw palette values.
- Animation logic belongs in `src/animations/modules/`, never in `.astro` files.
- Markup contracts (`data-*` hooks) are documented in the module that consumes them.
- Prefer logical properties (`inline-size`, `inset-block-start`) over physical ones.
- Do not introduce a UI framework, Tailwind, or another animation library without a compelling technical reason.
