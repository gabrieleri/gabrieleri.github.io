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
| GSAP fails but the intro was armed | A 3000 ms watchdog in the inline `INTRO_SCRIPT` strips every intro from-state |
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
├── components/        # BrandMark, BrandIntro, Header, Footer, Section, SEO, SkipLink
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

### The opening sequence

The homepage runs one continuous GAR → hero timeline, owned by `src/animations/modules/intro.ts`. It is gated by its own contract rather than by `.js`, because it hides the `<h1>` and must never run twice:

| `<html>` class | When | Behaviour |
| --- | --- | --- |
| `is-intro is-intro-full` | First homepage load of a session | Centred mask reveal, hold, cross-fade handoff to the header, staggered hero — ~2.5 s |
| `is-intro is-intro-short` | Any later homepage load in the session | No centred mark, same reveal vocabulary on a compressed clock — ~0.5 s |
| *(none)* | `prefers-reduced-motion: reduce`, or no JS | Nothing is ever hidden; the hero is simply there |

The mode is chosen **pre-paint** by an inline script in `BaseLayout.astro` (`INTRO_SCRIPT`), which also owns a 3 s watchdog. That script is inline and unbundled, so it cannot 404 — which is the only reason it is safe to hide the `<h1>` at all. If the GSAP chunk never arrives, the watchdog strips every from-state and the hero appears.

Two traps worth knowing before touching this code:

- **`yPercent` does not replace a parsed `y`.** GSAP seeds a tween from the computed matrix, so a CSS from-state of `translate3d(0, 115%, 0)` is read back as `y: 90.8px`. Declaring `yPercent: 115` adds a *second* offset, and animating only `yPercent` back to 0 leaves the element displaced — at `opacity: 1`, so it passes every "is anything still hidden?" check while being invisible. The line tweens set `y: 0` explicitly.
- **The centred mark needs a flat `#0b1626` field.** The asset has no alpha, so the hero's radial glow makes its baked background read as a lighter square. `.hero__backdrop` is held at `opacity: 0` for the full sequence and fades in as the mark dissolves.

Because every module lives in one `matchMedia()`, crossing any breakpoint tears them all down and rebuilds them. A scroll reveal wants that; an introduction does not, so `intro.ts` keeps module-level `consumed` state and makes the second setup a no-op. Its teardown clears inline styles **before** releasing the classes — the other order strands the hero at whatever frame it had reached.

### The build story is one list with two presentations

`src/sections/home/WhatIBuild.astro` ships a numbered list of four complete sentences in normal document flow. That is the whole content, and it is what a visitor gets with JavaScript off, with reduced motion on, on a phone and on a tablet.

On a desktop viewport **with a fine pointer**, `src/animations/modules/what-i-build.ts` sets `data-build-story-enhanced` on the section and the same list collapses into one sticky frame whose object line swaps on scroll. `I build` is the invariant — it never moves — so only the object changes, and the section reads as the hero's sentence continuing.

| Condition | Presentation |
| --- | --- |
| `motionOk` + `isDesktop` + `hasHover` | Sticky frame, 2.8 viewports of scrubbed travel |
| `motionOk` only | Same list in flow, each item revealed on entry |
| reduced motion, or no JS | Same list in flow, nothing hidden |

A 1024 px tablet has the room for the frame but not the input for it, so `hasHover` — not width — is what gates the choreography.

Four things here are load-bearing:

- **The enhanced state is not gated on `.js`.** `.js` means "scripting is available", not "the module ran". Gating the stacked layout on it would leave four sentences piled on top of each other if the GSAP chunk failed. The attribute is written by the module at the end of a successful setup and removed on teardown or failure.
- **The frame is CSS `position: sticky`, not a ScrollTrigger pin.** A pin injects a spacer and rewrites surrounding layout on every refresh, which is the usual source of both layout shift and anchor-navigation drift — and this page has five fragment links pointing below this section. Measured: CLS 0.001 mobile, 0 desktop.
- **Late setup must still be owned by the context.** `matchMedia()` only collects animations created during the synchronous run of its callback, and this module waits on the intro before building. Creating the timelines from that callback left them outside the context, so crossing below `lg` removed the enhanced attribute while the orphaned timeline kept every phrase at `opacity: 0`. `context.add()` fixes it; the teardown also strips the properties directly as a second line of defence.
- **A mask does not clip glyphs, only boxes.** `.build__mask` carries `0.14em` of padding so descenders have room, which means a line parked one full height clear of it still has the tail of its `p` hanging inside. Travel is 118 %, and the last fifth of it fades — font-independent, where chasing the percentage would not be.

The `<h1>` is never mutated. The hero owns it, it says `I build digital products.` permanently, and the visual continuity is built from matched type and matched geometry instead: the module measures where the hero's headline sits and shifts the frame to land on the same line. Measured at 1440 px, the hero's first line sits at `202.8 px` and the frame's anchor at `203.1 px`, with identical `font-size`, `line-height` and left edge.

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

### The masthead sheds text rather than wrapping

The header has four things to place — monogram, wordmark (~175 px), role line (~380 px) and either the inline navigation or the disclosure button — and below `lg` they do not all fit. Rather than let the row break in two, the text leaves in the order it can be spared, on breakpoints the project already uses:

| Viewport | Composition |
| --- | --- |
| ≥ 64rem | `GAR · name · role` … `Work About Experience Contact` |
| 36–64rem | `GAR · name` … `MENU` (or the nav, from 48rem) |
| < 36rem | `GAR` … `MENU` |

The wordmark is **collapsed, not deleted**. `display: none` would strip it from the link's accessible name as well, leaving a home link announced as "— home"; taking it out of flow with the `visually-hidden` geometry keeps the name at "Gabriele Antonio Ricucci — home" while the visible label reduces to the mark alone. WCAG 2.5.3 stops binding once no visible text label remains, and the accessible name is still exactly what a speech-input user would say. The mark holds its 34 px rendered size at every width — nothing is scaled to fit.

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

**Lighthouse**, after the build story landed:

| Route | Form factor | Perf | A11y | Best practices | SEO | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | mobile | **98–100** | 100 | 100 | 100 | 1.2–1.3 s | 1.5–1.6 s | 0 ms | 0.001 |
| `/` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0 |
| `/work/fantayoupong` | mobile | 100 | 100 | 100 | 100 | 0.9 s | 0.9 s | 0 ms | 0.001 |
| `/work/fantayoupong` | desktop | 100 | 100 | 100 | 100 | 0.3 s | 0.4 s | 0 ms | 0 |

Mobile `/` is given as a range because two consecutive runs returned 98 and 100, and the whole difference is a 0.1 s swing in FCP. Nothing on the main thread moved: **TBT is 0 ms** and CLS is 0.001, and both are the metrics a pinned scroll sequence would have damaged. Holding the first frame flat is the intended design, and the score is accepted rather than chased.

- **axe-core: 0 violations** across six states — home at 1440/1920/390 px settled, home *mid-intro* at 600 ms, home under reduced motion, and the case study. `color-contrast` returns *incomplete* (not failing) for elements over the grain layer and over the drawn-underline gradients, because axe cannot sample a background image; measured directly, every hero and nav colour lands between **10.87:1 and 18.15:1**, above AAA.
- **Reduced motion, via real CDP media emulation** (not a CSS override): the intro classes are never stamped, the centred mark is `display: none`, the pointer light stays at `opacity: 0`, and the hero is complete in the first probe. All 47 `[data-reveal]` elements are at full opacity with no transform at load.
- **Responsive: 14 widths** (320/360/375/390/430/480/575/576/640/767/768/1024/1440/1920 px) with zero horizontal overflow, zero stranded reveals, each masked headline line ≥ 99 % inside its own clip box, both hero links inside the viewport, and a **single-row masthead at every one of them** (measured inner height 60–68 px throughout, never the 118–126 px of a wrapped row).
- **Keyboard:** first Tab reaches the skip link, which slides fully on screen within 150 ms (and instantly under reduced motion) and moves focus to `<main>`; closed mobile panel links never enter the tab order; Enter opens the menu, Tab enters it, Escape closes it and returns focus to the toggle; every focus stop shows a 2 px ring. Tabbing **during** the intro fast-forwards it, so focus never lands on a link that is still fading in.
- **Session behaviour:** first load `is-intro-full` → reload `is-intro-short` → the case study carries neither the arming script nor the centred mark → returning home replays the short form only.
- **Resize across `lg` mid-sequence** ends the intro immediately and leaves the hero fully visible rather than replaying it.
- **Structure:** one `<h1>`, correct `h2`/`h3` nesting with no skipped levels, landmarks `main` / `footer` / `nav[Primary]` / `nav[Footer]`, no duplicate landmark names.
- **Routing:** `/work/fantayoupong` resolves with and without a trailing slash, unknown paths serve the custom 404, canonicals are absolute and correct, sitemap lists exactly the two real pages, and no asset reference is non-root-relative.
- **The build story, by geometry rather than opacity.** Across twelve sampled scroll positions the active phrase measures a visible fraction of **1.0** inside its own mask and every inactive phrase measures **0.0** — the check that would have caught the Phase 2A headline bug, and the one that caught a serif descender hanging into the mask from a phrase parked a full line-height clear of it. Handoff continuity is measured, not judged: at 1440 px the hero's first line sits at `202.8 px` and the frame's anchor at `203.1 px`, sharing an identical left edge, `font-size` and `line-height`.
- **Scroll travel is 2.8 viewports**, inside the 2.6–3.3 target and well under the 4.0 ceiling. Scrolling to the end and back restores the hero completely, including the atmosphere layer.
- **Ownership handoff:** scrolling 400 px *during* the opening sequence fast-forwards the intro, and the build story only begins once `.is-intro` clears — no competing transform, no frozen intermediate state, and the hero still restores to full opacity on the way back up.
- **Lifecycle:** crossing below `lg`, and switching reduced motion on and off at runtime, both leave every phrase at `opacity: 1` with no transform and the section back in readable flow. With JavaScript disabled entirely the four sentences and the payoff render as plain text.
- **No focus trap is possible:** the sticky frame contains zero focusable elements, and a 14-stop tab sweep never lands on anything scrolled out of view.

## Known gaps

- **No `og:image`.** Deferred by decision. The Open Graph plumbing is in place and awaits a designed 1200×630 asset; a cropped monogram would look accidental.
- **The favicons are crops of the supplied monogram** (a masking operation, no redrawing), approved as a temporary solution pending a dedicated simplified or vector mark.
- **No transparent or vector GAR source exists.** Until one does, the mark is navy-surface only — no background removal, no vectorisation, no reconstruction in CSS or type.
- **Lighthouse throttling is simulated**, and the site was measured over localhost. Real-world figures over GitHub Pages will differ, though headroom is large.
- `forced-reflow-insight` appears intermittently as a non-weighted diagnostic on the homepage — present in one run of the build-story build, absent in the next. The one deliberate layout read is `what-i-build.ts` measuring the hero's headline to place the frame; it runs once per refresh, not per frame, and TBT stays at 0 ms.
- Real content — project screenshots, extended experience — is intentionally absent. Nothing here is invented.

## Payload

Transferred bytes for a cold homepage load (uncompressed, as served by the local preview; GitHub Pages compresses text assets automatically):

| Asset | Raw | Gzip |
| --- | --- | --- |
| `gsap` chunk | 112.8 kB | **44.4 kB** |
| `BaseLayout` CSS | 20.1 kB | — |
| homepage CSS | 12.1 kB | — |
| homepage HTML | 25.9 kB | — |
| boot script | 6.6 kB | — |
| monogram (3 marks, WebP) | 10.7 kB | — |
| **Total, cold desktop load** | **190.1 kB** | — |

The 956 502-byte source PNG never ships. Astro emits WebP at exactly the rendered size — 77² for the header, 253² for the closing mark, 767² for the intro mark — with 2× variants via `srcset`, a **99 % reduction**, and intrinsic dimensions match rendered dimensions with no oversampling.

The opening sequence cost **+6.0 kB of image** (the 767² intro mark at 7.9 kB, offset by dropping the hero's own 217² mark) and no new dependency: the grain is a ~300-byte inline SVG data URI, the pointer light is a static gradient moved by transform, and both new modules are a few hundred bytes of TypeScript. GSAP still dominates at 44 kB gzipped and remains the only meaningful lever if the budget ever tightens.

One accepted inefficiency: the 767² intro mark is fetched eagerly on every homepage load, including the repeat visits and reduced-motion loads that will never display it, because whether it is needed is a client-side session decision and the page is statically generated. It is 7.9 kB and cached after the first load.

---

## Conventions

- Reference semantic tokens, not raw palette values.
- Animation logic belongs in `src/animations/modules/`, never in `.astro` files.
- Markup contracts (`data-*` hooks) are documented in the module that consumes them.
- Prefer logical properties (`inline-size`, `inset-block-start`) over physical ones.
- Do not introduce a UI framework, Tailwind, or another animation library without a compelling technical reason.
