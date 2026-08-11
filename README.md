# gabrieleri.github.io

Personal portfolio of **Gabriele Ricucci** — software engineer, working across mobile, backend and web.

Astro · TypeScript · GSAP · GitHub Pages. No UI framework, no CSS framework, no runtime dependency beyond GSAP.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:4321
npm run check      # astro check — type errors fail CI
npm run build      # static output into dist/
npm run preview    # serve the built output
```

Node 22.12+ (pinned in `.node-version`, which CI reads so the two cannot drift).

---

## Core principle: HTML-first, animation-enhanced

**Content is fully visible by default. Motion is what hides it — never the other way round.**

An element marked `[data-reveal]` renders at its final opacity and position in plain CSS. It is only hidden when *both* of the following are true:

1. `<html>` carries `.js`, stamped by an inline `<head>` script that runs before first paint, and
2. the reader has not asked for reduced motion.

Consequences, all intentional:

| Situation | Result |
| --- | --- |
| No JavaScript | Everything readable. Nothing to un-hide. |
| JS fails to load, or the GSAP chunk 404s | Same. |
| `prefers-reduced-motion: reduce` | Same, with no layout jump. |
| JS present, motion allowed | Elements start hidden with no flash, because the class is applied pre-paint. |

The same inversion governs every sequence, not just reveals. The aperture in the identity act rests **open** and is only closed by a CSS rule scoped to the exact capability gate where the scrubbed version can run. The exit signature rests **resolved**. The system figure rests **assembled**. In each case the state that carries the meaning is the state you get when everything fails.

This is the rule to check any new work against: *if this module never runs, is the page still complete?*

---

## The composition: five acts

The homepage is one composition in five movements, not a stack of sections.

| | Act | Id | Carries |
| --- | --- | --- | --- |
| 01 | Identity | `#identity` | The `<h1>`, and the aperture admitting the flagship |
| 02 | Proof | `#work` | The work register, and the flagship expanded |
| 03 | Depth | `#system` | Surface → Logic → System |
| 04 | Person | `#about` | The record, and what the work consists of |
| 05 | Exit | `#contact` | Three ways to make contact, and the signature |

`ACTS` in `src/consts.ts` is the single source of truth for their ids, numbering and titles. It drives the masthead navigation, the mobile Act Index and the scroll spy, so a renamed act cannot leave a stale label anywhere.

**The work register is a register, not a grid.** One row today, N rows later, and never an empty slot. A three-column card grid with one filled cell reads as an unfinished portfolio; a register with one entry reads as a decision to cover one project properly.

---

## Project structure

```
src/
├── animations/
│   ├── core/          gsap bootstrap, module registry, motion tokens, types
│   └── modules/       one file per behaviour
├── components/        Act, ActIndex, GarMark, Header, Footer, SEO, SkipLink,
│                      SlsFigure, ThemeToggle
├── layouts/           BaseLayout — the document shell
├── pages/             index, 404, work/fantayoupong
├── sections/home/     Identity, Proof, Depth, Person, Exit
├── styles/            fonts, tokens, reset, typography, base, utilities
└── consts.ts          identity, acts, and every piece of page content
docs/
└── palette-archive.md the closed palette exploration, recorded exactly
tools/
└── subset-fonts.py    run by hand, not by CI — see Typography
```

Acts are separate files because each owns a genuinely different composition. `pages/index.astro` is a manifest with no styling and no animation logic, which is what makes the narrative order legible at a glance.

---

## Design tokens

`src/styles/tokens.css` is the single source of truth. Nothing may hard-code a colour, duration, easing curve or spacing value.

Components reference **semantic** tokens (`--color-text-muted`), never the raw theme values (`--a-light-text-muted`). Re-theming happens at the alias layer only.

### Colour: palette A, Frost / Violet

Light is the default theme; dark is the supported secondary. The palette exploration is **closed** — see `docs/palette-archive.md`, which records palette A exactly, preserves palette L verbatim in case it is ever adopted, and notes C as a dormant concept with no token set.

```
LIGHT                          DARK
surface      #F4F6FA           surface      #0D0F13
text         #191F2A           text         #E7EAEF
text-muted   #454F5F           text-muted   #A6ADB9
accent       #5A34CE           accent       #A98CFF
```

**The accent is a signal, never a surface.** No large fills, nothing behind body text, and it is never the *only* indicator of a state — it always arrives with a rule, a weight step or a positional shift, so every state survives greyscale. Against the muted text colour the accent measures about 1.1:1 in greyscale, which is to say invisible; that is why the rule exists.

Two line tokens with different obligations: `--color-rule` is decorative and has no contrast floor, while `--color-rule-ui` is the only visible boundary of interactive controls and is therefore held at ≥ 3:1 per WCAG 1.4.11. Do not swap one for the other to quieten a control.

### Themes

Selected by either signal, in this order of authority:

1. an explicit `data-theme` on `<html>`, stamped pre-paint from `localStorage`
2. otherwise `prefers-color-scheme`, entirely in CSS

The stored preference has three states — `light`, `dark`, or **absent**. Absent means "follow the system", which is where a reader who has never touched the control stays, including when their system flips at sunset. With no JavaScript at all there is no control and no stored value, so rule 2 applies and a dark-preferring reader still gets the dark theme. The toggle adds an override, not the capability.

### Motion tokens are mirrored

The motion section of `tokens.css` is duplicated in `src/animations/core/tokens.ts`, because CSS needs milliseconds and cubic-bezier strings while GSAP needs seconds and registered eases. Change one, change the other.

The five easing curves are registered as `CustomEase` from the *same control points* the stylesheet uses, so a CSS hover transition and a GSAP tween of the same verb are genuinely identical rather than merely similar. GSAP's built-in named eases are deliberately not used: `expo.out` is close to `cubic-bezier(0.16, 1, 0.3, 1)` but not equal to it, and "close" is exactly what makes a hover state and a scripted reveal feel like two different systems.

---

## Typography

**Archivo** in two cuts, plus **JetBrains Mono** for genuine technical metadata. All three are self-hosted and subset — there is no `fonts.googleapis.com` link anywhere, and there must not be.

The system's primary signal is **width contrast**: display sets at 82% width, body at 100%. That ships as two separate CSS families rather than one variable font with a live `wdth` axis, because the axis is never animated and pinning it more than halves the payload.

| File | Axes | Size |
| --- | --- | --- |
| `archivo-body.woff2` | `wght 400–800`, `wdth` pinned 100 | 26.6 kB |
| `archivo-display.woff2` | `wght 700–800`, `wdth` pinned **82** | 19.2 kB |
| `jetbrains-mono.woff2` | `wght 400–500` | 22.7 kB |

`--font-display` **is** the 82% instance, so a rule using it must not also set `font-stretch` — the axis no longer exists in that file.

`tools/subset-fonts.py` regenerates all three. **It is not a build step**: the pipeline is Node-only and adding Python to CI to reproduce byte-identical files on every deploy would be a dependency with no payoff. The `.woff2` files are committed as source assets, with provenance and licences in `public/fonts/`.

**Mono is restricted** to register indices, status labels, act-index numerals, figure node labels and eyebrows. It is forbidden in headings, body copy, navigation labels, buttons and any sentence longer than about six words. It is metadata, not developer costume.

Fallback faces are metric-matched from measured values (Archivo's x-height/em is 0.5260 against Arial's 0.5186, giving `size-adjust: 101.4%`), which is why the webfont swap costs zero layout shift.

---

## Animation architecture

Every module implements one interface and is built inside a single `gsap.matchMedia()`. That buys three things:

1. Modules run only when their media conditions match.
2. When conditions stop matching — a resize across 1024 px, or the reader enabling reduced motion *while the page is open* — every tween, ScrollTrigger and inline style GSAP applied is reverted.
3. Elements return to their CSS-defined state, which per the motion contract is the fully visible one.

That third point is why reduced motion is safe to toggle live: reverting can never strand content hidden.

### The motion budget is full

Three memorable moments, in descending volume, and no more. Anything new has to **displace** one of them, not join them. Complexity comes from orchestration — overlapping phases, shared curves, one moment rhyming with another — never from adding a fourth thing that moves.

| | Moment | Module | Behaviour |
| --- | --- | --- | --- |
| 1 | Identity → FantaYouPong | `aperture` | Scrubbed by scroll |
| 2 | Surface → Logic → System | `depth` | Plays once |
| 3 | The exit settle | `signature` | One traversal |

Everything else is foundational: `reveal` is load-bearing for content visibility, `header` and `act-spy` are orientation affordances that run *even under reduced motion*, and `intro` is the opening.

### Both budgeted pins are unspent

The approved direction allowed a 160vh pinned hero for moment 1 and a 180vh pin for moment 2. Neither is taken.

For the aperture, a pin would capture more than a viewport and a half of scrolling on the reader's very first interaction with the site, and the unpinned version says the same thing in the same order while they keep control of the page. The moment completes within the first 40% of a viewport of scrolling, so the peak lands while the hero is still substantially on screen.

For the system figure, playing once also guarantees something a scrub cannot: a reader who stops anywhere lands on a **complete** diagram rather than a half-drawn one. The figure is an explanation, and a half-drawn explanation is just wrong.

Native scroll is preserved throughout. Nothing on this site captures the wheel.

### Adding a module

Create the file under `src/animations/modules/`, export an `AnimationModule`, import it in `src/animations/index.ts` and append it to `MODULES`. Nothing else changes. Declare a `selector` so the module is skipped entirely on pages that do not contain its targets, and declare `requires` if it needs conditions beyond `motionOk`.

### The opening sequence

There is **no preloader**. An earlier iteration opened with a centred monogram over an empty field, held, then handed off — which is a preloader with a brand on it: it delays the content, it needs a skip affordance, and on a repeat visit it is purely a tax. The introduction is now compressed into the identity act itself, which assembles in place, in reading order, from real content.

It is armed pre-paint by an inline script that also owns a **watchdog**: three seconds after arming, if `modules/intro.ts` has not claimed the sequence, every from-state is stripped. That script is emitted verbatim into the document and cannot 404, which is the only reason it is safe to hide an `<h1>` at all.

---

## The brand mark

`src/components/GarMark.astro` renders the monogram as vector. **Every coordinate is byte-identical to the delivered source.** What changed is the container contract:

1. **The 1.500× vertical stretch.** The source declares a viewBox of ratio 0.937 but `width`/`height` of ratio 0.625, then sets `preserveAspectRatio="none"` so the contradiction renders as distortion rather than being corrected — exactly 1.536 / 1.024 = 1.500. No CSS sizing can undo this, because `preserveAspectRatio="none"` discards the aspect information before CSS sees it. Dropping the contradictory dimensions and the override restores the true proportion; the viewBox is kept exactly as delivered, because it is already precisely the ink box.
2. **The fill could not be themed.** A `<linearGradient>` with a single stop renders as a flat immovable colour. Replaced with `currentColor` — the same flat fill, expressed so one file serves both themes.
3. **`<title>dentro</title>`** — editor residue that screen readers announced as the mark's name. Removed.

The component takes a **block size only**; the inline size is derived from the true ratio, so no call site can reintroduce the stretch by passing mismatched dimensions.

The three paths carry stable geometric ids (`gar-mass`, `gar-shoulder`, `gar-spur`) — named from a measured render, *not* as G/A/R, because the file does not separate the letters that way. This makes per-part motion available without reconstructing any letterform.

**The mark has zero enclosed counters.** Flood-filling a render from the border reaches every non-ink pixel: the G's mouth connects its interior to the outside. There is nothing to look *through*, and the largest disc that fits inside is about 32% of the mark's width. Anything that tries to place content "inside" the monogram will not work — the aperture unit in `utilities.css` is the motif that carries that idea instead, and it is not the logo.

The raster monogram survives only as the favicon set, where a raster is what the format requires.

---

## Layout

**The wrap** caps content at 1200 px and never wider. At 1920 the content is identical to 1440 and the extra 720 px goes to the margins and the field. The failure this prevents is content that keeps growing with the viewport until paragraphs run to 110 characters and the composition stops having a centre.

**The spine** is a persistent left rail holding act numbers and structural labels, so every act begins from the same alignment anchor. Below 1024 px it collapses and its content becomes an inline prefix above the title — it never becomes a narrow squeezed column, because a 4 rem rail at tablet width starves the content and reads as a bug rather than as a system.

Three switches, and only three:

- **44 rem** — the system figure swaps its stacked interpretation for the horizontal one. A *legibility floor*, established by looking at the figure, not a device width.
- **48 rem** — inline navigation appears; the Act Index retires.
- **64 rem** — the spine appears and the identity act becomes two columns.

Act boundaries are marked by a hairline, not by alternating background colours. Bands are reserved for the rare act that must feel like a different room.

### Horizontal overflow

`body` uses `overflow-x: clip`, never `hidden`. `hidden` creates a scroll container, which silently breaks `position: sticky` and scroll-driven animation in several engines.

That rule is a **backstop, not a fix**. The one intentional exception is the identity act's substrate, which is oversized and cropped by its *own* clipping container. The distinction is the whole discipline here: a crop inside an element that clips is a technique; an element escaping to the viewport is a bug, and the body rule would hide it rather than solve it.

Text never goes inside the thing that gets cropped — a lesson learned the direct way, when the flagship's name was nested in the oversized substrate and got sliced mid-word by the very clip protecting the layout.

---

## Accessibility

Target: WCAG 2.2 AA.

- Skip link is the first focusable element; a visible 2 px focus ring at 3 px offset on `:focus-visible`, and `outline: none` appears nowhere except on the programmatically-focused `<main>`.
- One `<h1>`, correct heading nesting, landmarks with unique accessible names.
- Heading *level* is decoupled from heading *size*: use the element the outline requires, then a `.display-*` class for the size.
- No hover-only essential content. Every hover affordance has a `:focus-visible` twin, and on touch — where there is no hover to discover it with — the affordance is simply permanent.
- Reduced motion is real: token durations collapse, from-states are undone, the ambient loop stops, and on the JS side timelines are only *built* under `no-preference`.

### The Act Index is a native `<dialog>`

`showModal()` supplies a real focus trap, Escape handling at the right point in the event order, genuine inertness of the rest of the document (not merely a scrim over it), and the top layer — four things that are laborious and easy to get subtly wrong by hand.

Focus restoration is also the platform's, with one addition: the close handler calls `.focus()` on the trigger explicitly, because Escape-to-close restores focus to `<body>` in some engines, which drops a keyboard reader at the top of the document.

A `<dialog>` without `open` is `display: none`, which is exactly why it is **not** the only way to reach the destinations. Below 48 rem the masthead's own navigation list stays visible whenever `.js` is absent. Nothing is ever hidden from a reader who lacks the script that would reveal it.

On a short viewport — a phone in landscape — the panel is a different composition rather than the same one squashed: padding collapses, rows tighten, titles drop a step, and the list scrolls rather than clipping the last acts.

### `aria-current="location"`, not `"page"`

The scroll spy marks positions *within* the current document, not separate pages. `page` is reserved for the masthead's home link, which really does point at the page you are on. Using `page` for both would tell a screen-reader user that four different links are all the current page.

The current act is derived from scroll position on every update — the last act whose top has passed a reading line a third of the way down the viewport — rather than accumulated from enter/leave events. Events can be missed on a fast scroll or a fragment jump, and a missed event leaves the wrong item marked indefinitely.

---

## SEO and identity

`src/components/SEO.astro` emits title, description, canonical, Open Graph, Twitter card, `color-scheme`, `theme-color` and Person JSON-LD containing only verifiable facts.

**Public identity is `Gabriele Ricucci`** and that is the only form that appears in any rendered surface, title, structured-data field or Open Graph tag. `SITE.legalName` exists in `consts.ts` as private context and must not be introduced into public branding without an explicit instruction to do so for a formal or legal purpose. The contact address is a factual endpoint and is exempt — redacting it would break the only direct way to reach a person.

No `og:image` ships. A missing one is better than a cropped monogram that looks accidental.

---

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`: checkout → Node from `.node-version` → `npm ci` → `npm run check` → `npm run build` → upload → deploy. A type error fails the build before anything is published.

Two GitHub Pages details that are easy to get wrong:

- This is a **user site**, so `base` stays `/`. A project site would need `base: '/repo-name/'` and every absolute path would break without it.
- `public/.nojekyll` is required. Astro emits assets into `_astro/`, and Jekyll ignores underscore-prefixed directories — without it every stylesheet and script 404s.

---

## Verified

Measured against a **production build** served over HTTP and driven by Playwright/Chromium. The harness lives outside this repository, so no test tooling is added to `package.json`.

**110 automated assertions, all passing**, covering:

- **Overflow** — every element measured against the viewport on all three routes at 320×568, 390×667, 390×844, 568×320, 768×1024, 1024×768, 1440×900 and 1920×1080. Zero escapes; `scrollWidth` equals the viewport at every width. Elements cropped *inside a clipping ancestor* are excluded by design, and that exclusion is implemented rather than assumed.
- **No stranded content** — no `[data-reveal]` or `[data-intro]` element below 0.9 opacity after the page settles, at every viewport and on every route.
- **No JavaScript** — the `<h1>` is present, the navigation is reachable, the Act Index trigger and theme toggle stay `hidden`, the aperture rests open with the flagship fully readable, all five acts render, and there is no overflow.
- **Reduced motion** — the intro classes are never stamped, nothing is hidden, the aperture is presented open.
- **Contrast, measured not assumed** — ten text roles sampled in both themes and composited against their real ground. Lowest measured: **5.21:1** (light) and **5.81:1** (dark) for 12 px metadata, against a 4.5:1 requirement. Body text 7.65:1 / 8.49:1.
- **Keyboard and the Act Index** — first Tab reaches the skip link; the dialog opens, moves focus inside, makes the background non-hit-testable, closes on Escape, resets `aria-expanded` and restores focus to the trigger. Run at 390×844 **and** 568×320, where the last act is additionally asserted reachable by scrolling.
- **Scroll spy** — exactly one act marked, in both the masthead and the index, with no divergence between them.
- **Theme** — the toggle changes the ground, stamps `data-theme`, persists the choice, reflects `aria-pressed`, and survives a reload pre-paint.
- **Identity** — the legal name appears in no visible text, title, meta tag, structured-data field or accessible name on any route.

### Performance, against the pre-redesign baseline

Both builds served identically over HTTP with a cold cache at 1440×900:

| | Baseline | Redesign |
| --- | ---: | ---: |
| Total transferred | 182.3 kB | 276.5 kB |
| — fonts | 0 kB | 66.9 kB |
| — JS | 116.6 kB | 126.2 kB |
| — CSS | 31.6 kB | 46.9 kB |
| — images | 8.3 kB | 0 kB |
| First contentful paint | 316 ms | **168 ms** |
| Largest contentful paint | 2800 ms | **1404 ms** |
| Cumulative layout shift | 0 | **0** |
| Long tasks (> 50 ms) | 1 | 1 |

The 94 kB increase is almost entirely the three self-hosted font files, which the baseline did not have because it shipped a system stack. In exchange, LCP halves — the baseline's largest element was gated behind a centred-monogram intro that held the hero back for roughly two seconds, and the compressed opening removes that wait. CLS stays at zero because the fallback faces are metric-matched. The raster monogram leaves the payload entirely.

GSAP remains the single largest asset and the only meaningful lever if the budget ever tightens.

---

## Known gaps

- **No `og:image`.** The plumbing is in place; the asset is a design decision that has not been made.
- **No project media.** Real captures do not exist, and no placeholder frame is drawn — a hatched "image pending" box on a live portfolio reads as a missing asset, which is worse than a composition that never promised one.
- **The case study is scaffolded, not written.** Structure, chapters and heading hierarchy are final; the prose is one honest paragraph per chapter. No metrics are stated because none have been supplied.
- **The record has two entries** because two facts have been supplied. No institution, dates, employers or internships have been invented to pad it.
- **Favicons are still crops of the raster monogram.** Now that a vector source is in the repository they could be regenerated from it.
- Performance was measured over localhost; real figures over GitHub Pages will differ, though the headroom is large.

---

## Conventions

- Reference semantic tokens, never raw theme values.
- Animation logic belongs in `src/animations/modules/`, never in `.astro` files. Interaction behaviour that must work without GSAP (the theme control, the Act Index) belongs in the component.
- Markup contracts (`data-*` hooks) are documented in the module that consumes them.
- Prefer logical properties (`inline-size`, `inset-block-start`) over physical ones.
- Astro scopes a component's `<style>` to its own template. A class passed to a child component does not reliably carry that scope onto the child's root node — wrap the child in an element you own instead of styling into it.
- Do not introduce a UI framework, Tailwind, or another animation library without a compelling technical reason.
- Do not reopen the palette.
