/**
 * SITE CONSTANTS
 * ─────────────────────────────────────────────────────────────────────────────
 * Content that is referenced from more than one place: identity, navigation,
 * and SEO defaults.
 *
 * Everything here is factual. No placeholder employment history, no invented
 * metrics, no stock imagery references.
 */

export const SITE = {
  name: 'Gabriele Antonio Ricucci',
  shortName: 'GAR',
  /** Used as the <title> suffix and in structured data. */
  role: 'Computer Engineering Student & Software Developer',
  /** The primary positioning statement. */
  tagline: 'I design and build digital products across mobile, backend and web.',
  description:
    'Gabriele Antonio Ricucci — Computer Engineering student and software developer. ' +
    'I design and build digital products across mobile, backend and web. Lead developer of FantaYouPong.',
  /** Canonical origin. Must match `site` in astro.config.mjs. */
  origin: 'https://gabrieleri.github.io',
  locale: 'en',
  localeOg: 'en_GB',
} as const;

export const CONTACT = {
  email: 'gabrieleantonioricucci@gmail.com',
  github: 'https://github.com/gabrieleri',
  githubHandle: 'gabrieleri',
  linkedin: 'https://www.linkedin.com/in/gabrielericucci/',
} as const;

/**
 * Hero copy. Approved verbatim in the Phase 2A brief; treated as content, not as
 * strings for a later phase to reword.
 *
 * `headline` is an array because each line is revealed independently by the
 * intro sequence. These are authored breaks in one sentence, not a wrapping
 * hint — the lines never re-flow into each other.
 */
export const HERO = {
  eyebrow: SITE.name,
  headline: ['I build', 'digital products.'],
  support:
    'Computer Engineering student and software developer working across mobile, backend and web.',
  currentLabel: 'Currently',
  currentRole: 'Lead Developer @ FantaYouPong',
  cta: { label: 'Explore my work', href: '#work' },
} as const;

/**
 * Secondary hero links.
 *
 * ONLY REAL, CONFIGURED DESTINATIONS APPEAR HERE — every href resolves through
 * `CONTACT`, so a profile URL is written down once and never restated in a
 * component. The hero markup, the external-link affordance and the reveal
 * choreography are all driven by this array, so adding a destination is a
 * one-line change here.
 */
export const HERO_LINKS = [
  { label: 'GitHub', href: CONTACT.github },
  { label: 'LinkedIn', href: CONTACT.linkedin },
] as const;

/**
 * 02 — WHAT I BUILD.
 *
 * The hero's claim, taken apart and put back together. `lead` is the invariant:
 * it is the same two words in every state, which is what lets the section read as
 * the hero's sentence continuing rather than as a new heading. Only `object`
 * changes.
 *
 * The last state deliberately carries no index. The numbered entries are the
 * parts; the unnumbered one is the whole, and giving it an `04` would flatten the
 * distinction the sequence exists to draw.
 */
export const BUILD_LEAD = 'I build';

export const BUILD_STATES = [
  { id: 'mobile', object: 'mobile experiences.', index: '01', tech: 'Flutter · Dart' },
  {
    id: 'backend',
    object: 'backend systems.',
    index: '02',
    tech: 'Firebase · Firestore · Cloud Functions',
  },
  { id: 'web', object: 'web experiences.', index: '03', tech: 'Web · APIs · Infrastructure' },
  { id: 'products', object: 'digital products.', index: null, tech: null },
] as const;

/** Authored line breaks, as in `HERO.headline` — not a wrapping hint. */
export const BUILD_PAYOFF = ['From interface', 'to infrastructure.'] as const;

/**
 * The first entry in the work index. Phase 2B introduces the project in text
 * only; the showcase itself is a later phase, so nothing here implies imagery.
 */
export const FEATURED_PROJECT = {
  index: '01',
  name: 'FantaYouPong',
  summary: 'A fantasy sports platform for Italian table tennis.',
  meta: [
    { label: 'Role', value: 'Lead Developer' },
    { label: 'Focus', value: 'Mobile · Backend · Product' },
    { label: 'Status', value: 'In development' },
  ],
} as const;

/**
 * Primary navigation. `href` values are same-page fragments on the homepage;
 * `Header` resolves them against the site root so they also work from /work/*.
 */
export const NAV_LINKS = [
  { label: 'Work', href: '/#work' },
  { label: 'About', href: '/#about' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Contact', href: '/#contact' },
] as const;

/**
 * The homepage section map. Single source of truth for section ids, their
 * numbering and their accessible labels — consumed by the page and available to
 * any future scroll-progress indicator.
 */
export const HOME_SECTIONS = [
  { id: 'hero', index: '01', label: 'Introduction' },
  { id: 'what-i-build', index: '02', label: 'What I Build' },
  { id: 'work', index: '03', label: 'Selected Work' },
  { id: 'fantayoupong', index: '04', label: 'FantaYouPong' },
  { id: 'about', index: '05', label: 'About' },
  { id: 'experience', index: '06', label: 'Experience' },
  { id: 'technologies', index: '07', label: 'Technologies' },
  { id: 'github', index: '08', label: 'GitHub' },
  { id: 'contact', index: '09', label: 'Contact' },
  { id: 'brand', index: '10', label: 'Gabriele Antonio Ricucci' },
] as const;

/**
 * Geometry of the supplied GAR monogram.
 *
 * Measured from the delivered 1254 × 1254 PNG: the mark occupies a 556 × 549px
 * region, i.e. 0.443 of the canvas, centred, with the deep-navy background baked
 * in (the file has no alpha channel).
 *
 * `BrandMark` uses this to size the visible mark rather than the padded canvas.
 * The source file is never modified. See tokens.css §9.
 */
export const BRAND_MARK = {
  /** Ratio of visible mark to full canvas. Set to 1 if a trimmed source arrives. */
  ratio: 0.443,
  /** The baked background colour. Must equal --palette-navy-deep. */
  backgroundColor: '#0b1626',
  /** Accessible name used when the mark is not purely decorative. */
  alt: 'GAR monogram — Gabriele Antonio Ricucci',
} as const;
