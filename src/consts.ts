/**
 * SITE CONSTANTS
 * ─────────────────────────────────────────────────────────────────────────────
 * Content that is referenced from more than one place: identity, the act
 * structure, navigation, and SEO defaults.
 *
 * CONTENT POLICY — read before adding anything here.
 * Everything in this file is factual. No placeholder employment history, no
 * invented metrics, no institution or dates that were never supplied, no
 * aspirational technologies. Where a fact does not exist, the field is omitted
 * and the component renders without it — it is never filled with a plausible
 * guess. One real entry reads better than a list padded with filler.
 */

/**
 * IDENTITY
 *
 * `name` is the PUBLIC, PROFESSIONAL identity and is the only form that appears
 * anywhere a visitor or a crawler can see: the hero, the masthead, the About
 * act, the exit signature, the page title, structured data and Open Graph.
 *
 * `legalName` is retained as private context only. It is deliberately NOT
 * exported into any rendered surface, and it must not be introduced into public
 * branding without an explicit instruction to do so for a formal or legal
 * purpose. If you find yourself reaching for it to fill a metadata field, use
 * `name`.
 */
export const SITE = {
  name: 'Gabriele Ricucci',
  legalName: 'Gabriele Antonio Ricucci',
  shortName: 'GAR',
  /** The system's own name for itself, used in the exit signature. */
  systemName: 'Runtime',
  /** Used as the <title> suffix and in structured data. */
  role: 'Software Engineer',
  /** The primary positioning statement. */
  tagline:
    'Software engineer. Product-oriented development, with the interface and the system treated as one problem.',
  description:
    'Gabriele Ricucci — software engineer working across mobile, backend and web. ' +
    'Lead developer of FantaYouPong: two Flutter applications on a shared Firebase backend.',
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
 * THE FIVE ACTS
 *
 * The homepage is one composition in five movements, not ten sections. This
 * array is the single source of truth for their ids, numbering and titles, and
 * it drives the page order, the mobile Act Index and the scroll-spy that marks
 * the current destination. Adding an act means adding an entry here and a
 * component to `pages/index.astro` — nothing else changes.
 *
 * `label` is the act's structural name (what it does in the composition).
 * `title` is what the reader sees as the act heading.
 * `nav` marks the three acts that also appear in the masthead navigation.
 */
export const ACTS = [
  { id: 'identity', index: '01', label: 'Identity', title: 'Identity', nav: false },
  { id: 'work', index: '02', label: 'Proof', title: 'Selected work', nav: true },
  { id: 'system', index: '03', label: 'Depth', title: 'Surface → Logic → System', nav: false },
  { id: 'about', index: '04', label: 'Person', title: 'About', nav: true },
  { id: 'contact', index: '05', label: 'Exit', title: 'Get in touch', nav: true },
] as const;

export type Act = (typeof ACTS)[number];

/**
 * Primary navigation. Derived from ACTS so a renamed act can never leave a
 * stale label in the masthead. `href` values resolve against the site root so
 * they also work from `/work/*`.
 */
export const NAV_LINKS = ACTS.filter((act) => act.nav).map((act) => ({
  label: act.id === 'work' ? 'Work' : act.id === 'about' ? 'About' : 'Contact',
  href: `/#${act.id}`,
  id: act.id,
}));

/**
 * ACT 01 — IDENTITY
 *
 * `wordmark` is an array because each line is revealed independently by the
 * opening sequence. These are authored breaks in one name, not a wrapping hint —
 * the lines never re-flow into each other.
 */
export const IDENTITY = {
  eyebrow: 'Identity',
  wordmark: ['Gabriele', 'Ricucci'],
  role: SITE.tagline,
  note:
    'Computer Engineering student, working across mobile, backend and web. Most of that ' +
    'work goes into FantaYouPong, where I lead development of two applications on a ' +
    'shared backend.',
  scrollCue: 'Scroll',
} as const;

/**
 * The flagship, as it appears inside the hero aperture. GAR admits the project:
 * the mark recedes, it does not vanish, and the flagship resolves beside it.
 */
export const FLAGSHIP = {
  eyebrow: 'Flagship',
  title: 'FantaYouPong',
  status: 'Live',
  href: '/work/fantayoupong',
} as const;

/**
 * The flagship's verifiable facts, and the SINGLE SOURCE for them.
 *
 * These three pairs are read in two places — the aperture's resting state in the
 * identity act, and the case-study header — which is precisely why they live
 * here rather than being written out twice. Two copies of the same three facts
 * is two chances for the hero and the case study to disagree about what the
 * project is.
 *
 * They are also what gives the aperture something true to hold before the
 * flagship resolves. Nothing here is a metric, a date or an outcome: every value
 * is a structural fact already asserted elsewhere on the site and verifiable
 * from the project's own repositories.
 */
export const FLAGSHIP_FACTS = [
  { term: 'Role', value: 'Lead Developer' },
  { term: 'Platform', value: 'Android, iOS' },
  { term: 'Stack', value: 'Flutter, Dart, Firebase' },
] as const;

/**
 * ACT 02 — PROOF: the work register.
 *
 * A REGISTER, NOT A GRID. One row today, N rows later, and never an empty slot
 * or a "coming soon" card. A register with one entry reads as deliberate; a
 * three-column grid with one filled cell reads as unfinished.
 *
 * Every claim below is verifiable from the project's own repositories: the two
 * client applications, the shared backend, and the services actually in use. No
 * user numbers, no dates, no outcomes — none have been supplied.
 */
export const REGISTER = [
  {
    index: '01',
    title: 'FantaYouPong',
    href: '/work/fantayoupong',
    status: 'live',
    statusLabel: 'Live',
    kind: 'Flagship',
    role: 'Lead Developer',
    summary:
      'A fantasy-sport platform: a management application and a user-facing application ' +
      'sharing one Firebase backend, shipped to Android and iOS from a single Flutter ' +
      'codebase.',
  },
] as const;

/**
 * The structural facets of the flagship, shown as the register row expands.
 * Each is verifiable from the repositories.
 */
export const FLAGSHIP_FACETS = [
  {
    id: 'apps',
    label: 'Two client applications',
    body: 'A management application and a separate user-facing application, sharing a single backend.',
  },
  {
    id: 'platform',
    label: 'Cross-platform delivery',
    body: 'Built in Flutter and Dart, shipping to Android and iOS from one codebase.',
  },
  {
    id: 'backend',
    label: 'Serverless backend',
    body: 'Firebase throughout: Firestore for data, Cloud Functions for server logic, Cloud Storage for media.',
  },
  {
    id: 'rules',
    label: 'Access control',
    body: 'Authorisation enforced in Firestore and Storage security rules, with composite indexes maintained alongside the queries that need them.',
  },
] as const;

/**
 * ACT 03 — DEPTH: the three strata.
 *
 * The figure that carries this act is an explanatory object, not decoration. It
 * has three strata and one path through them, and it contains no invented nodes:
 * filling the containers with boxes-and-arrows would be a fake architecture
 * diagram of a system the reader cannot verify.
 */
export const STRATA = [
  {
    index: '01',
    id: 'surface',
    title: 'Surface',
    caption: 'states a person touches',
    body: 'What a person touches: the interface, its states and its rhythm.',
  },
  {
    index: '02',
    id: 'logic',
    title: 'Logic',
    caption: 'rules the product decides by',
    body: 'The rules underneath: what the product decides, and on what evidence.',
  },
  {
    index: '03',
    id: 'system',
    title: 'System',
    caption: 'structure that outlives a release',
    body: 'What keeps it running: structure, delivery and the parts that outlive a release.',
  },
] as const;

export const DEPTH = {
  lead:
    'One product, read at three depths. The same decision looks like an interface ' +
    'question at the top, a rules question in the middle and a structural one at the ' +
    'bottom — and it is usually all three at once.',
} as const;

/**
 * ACT 04 — PERSON.
 *
 * `record` lists experience before education, by decision. Both entries are real;
 * neither carries dates or an institution, because neither has been supplied, and
 * `detail` is optional precisely so an entry can exist before its dates are
 * confirmed.
 */
export const ABOUT = {
  lead:
    'I build digital products end to end, and I am most interested in the seams — where ' +
    'an interface decision becomes a data-model decision, and where a data-model decision ' +
    'becomes an operational one.',
  body: [
    'Most of my current work goes into FantaYouPong, where I lead development of two ' +
      'Flutter applications on a shared Firebase backend: data modelling, security rules, ' +
      'release engineering and the testing discipline across both.',
    'I am studying Computer Engineering. The professional work and the study reinforce ' +
      'each other, but the work is the part worth reading about.',
  ],
} as const;

export const RECORD = [
  {
    kind: 'Role',
    what: 'Lead Developer',
    where: 'FantaYouPong',
    detail:
      'Architecture, data modelling, security rules and release engineering across two applications.',
  },
  {
    kind: 'Education',
    what: 'Computer Engineering',
    where: 'In progress',
    detail: undefined,
  },
] as const;

/**
 * BUILD · DESIGN · SYSTEM · SHIP.
 *
 * Capabilities are primary; technologies are evidence for them. This is the
 * inversion of a skills wall — nothing here is a percentage, a proficiency bar or
 * a logo, and every technology listed corresponds to something actually shipped.
 */
export const CAPABILITIES = [
  {
    id: 'build',
    title: 'Build',
    body: 'Shipping the thing itself — application code, state, data flow, and the release that puts it on a device.',
    evidence: 'Flutter · Dart · TypeScript · Astro',
  },
  {
    id: 'design',
    title: 'Design',
    body: 'Interface, hierarchy and motion treated as one decision rather than as a finishing layer applied afterwards.',
    evidence: 'Design tokens · Type systems · Interaction',
  },
  {
    id: 'system',
    title: 'System',
    body: 'Structure that survives the second release: data models, security rules, contracts and boundaries.',
    evidence: 'Cloud Firestore · Security rules · Cloud Functions',
  },
  {
    id: 'ship',
    title: 'Ship',
    body: 'Getting it in front of people and keeping it there, with the operational tooling to know it is still correct.',
    evidence: 'GitHub Actions · Static delivery · Accessibility budgets',
  },
] as const;

/**
 * ACT 05 — EXIT.
 *
 * Three rows, not a form. A form implies a queue; three rows imply a direct line.
 * Email is first and is set one type step larger, because it is the one that
 * actually reaches a person.
 *
 * THE EMAIL ROW SHOWS THE ADDRESS. THIS IS NOT COSMETIC.
 *
 * `mailto:` is a request that the operating system hand the click to a mail
 * client. Where no client is registered — a desktop browser with no mail app, a
 * phone with no account configured, a locked-down machine — the browser
 * correctly does nothing at all, and a row reading "Email · Primary" then gives
 * the reader no address, no feedback and no way to tell a dead link from a
 * working one. The row previously read exactly that way.
 *
 * Rendering the address AS the row's value fixes it at the only layer that
 * cannot fail: the address is on the page, selectable and copyable, whether or
 * not the protocol handler exists, whether or not scripting is available. The
 * `mailto:` href is unchanged and still does the right thing where a handler is
 * registered.
 *
 * `kind` tells the component which of the two typographic treatments a value
 * takes: an `address` is real data and is set in mono at reading size in its own
 * case, while a `label` is metadata and takes the uppercase, wide-tracked
 * treatment. Uppercasing an email address would misrepresent it.
 */
export const EXIT_LINKS = [
  {
    label: 'Email',
    value: CONTACT.email,
    kind: 'address',
    href: `mailto:${CONTACT.email}`,
    external: false,
  },
  { label: 'LinkedIn', value: 'Profile', kind: 'label', href: CONTACT.linkedin, external: true },
  { label: 'GitHub', value: 'Code', kind: 'label', href: CONTACT.github, external: true },
] as const;

export const EXIT = {
  lead: 'Open to conversations about product work, collaboration and roles.',
} as const;

/**
 * BRAND ASSET
 *
 * The monogram ships as a vector (`components/GarMark.astro`), which is trimmed
 * to its own ink box and inherits `currentColor`. That component is the ONLY
 * source of the mark anywhere in the project: the favicon and apple-touch-icon
 * are rasterised from it by `npm run icons`, so there is no second copy of the
 * artwork that can fall out of step with it.
 *
 * `src/assets/brand/gar-monogram.png` is the SUPERSEDED mark — a different
 * lockup in a different palette — and nothing renders it. It is left in place
 * rather than deleted because removing a supplied asset is the owner's call, not
 * this project's; it should not be reintroduced into any surface.
 *
 * The 0.443 canvas ratio that the raster needed does NOT apply to the vector —
 * the SVG has zero padding — which is why no ratio constant survives here.
 */
export const BRAND_MARK = {
  /** Accessible name, used only when the mark is not decorative. */
  alt: 'GAR — Gabriele Ricucci',
} as const;
