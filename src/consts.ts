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
 * ONLY REAL, CONFIGURED DESTINATIONS APPEAR HERE. The Phase 2A brief asks for
 * `GitHub ↗` and `LinkedIn ↗` and says to use the links already configured in
 * the project — but no LinkedIn URL exists anywhere in the project, and
 * inventing one is forbidden. The entry is therefore left commented out rather
 * than guessed at.
 *
 * Supplying the real profile URL and uncommenting the line is the entire change
 * required: the markup, styling and reveal choreography are already driven by
 * this array and need no edit.
 */
export const HERO_LINKS = [
  { label: 'GitHub', href: CONTACT.github },
  // { label: 'LinkedIn', href: 'https://www.linkedin.com/in/…' },
] as const;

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
