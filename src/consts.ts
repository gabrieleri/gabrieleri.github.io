export const SITE = {
  name: 'Gabriele Ricucci',
  shortName: 'GAR',
  systemName: 'Runtime',
  role: 'Software Engineer',
  tagline: 'I build cross-platform apps and the Firebase systems behind them.',
  description: 'Gabriele Ricucci, software engineer and lead developer of FantaYouPong. Explore his work across Flutter, Firebase and web development.',
  origin: 'https://gabrieleri.github.io',
  locale: 'en',
  localeOg: 'en_GB',
} as const;

export const CONTACT = {
  email: 'gabrieleantonioricucci@gmail.com',
  github: 'https://github.com/gabrieleri',
  linkedin: 'https://www.linkedin.com/in/gabrielericucci/',
} as const;

export const ACTS = [
  { id: 'work', index: '01', label: 'Work', title: 'Selected work' },
  { id: 'system', index: '02', label: 'Engineering', title: 'From lineup to matchday score' },
  { id: 'about', index: '03', label: 'Profile', title: 'About' },
  { id: 'contact', index: '04', label: 'Contact', title: 'Get in touch' },
] as const;

export type Act = (typeof ACTS)[number];

export const NAV_LINKS = [
  { id: 'work', label: 'Work', href: '/#work' },
  { id: 'about', label: 'About', href: '/#about' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
] as const;

export const FLAGSHIP = {
  title: 'FantaYouPong',
  href: '/work/fantayoupong/',
  summary: 'A fantasy table-tennis game where players build a squad, set their lineup and score points from real matches.',
  role: 'Lead Developer',
  website: 'https://fantayoupong.it/',
  apple: 'https://apps.apple.com/it/app/fantayoupong/id6751298249',
  android: 'https://play.google.com/store/apps/details?id=com.mav.fyp',
  source: 'https://github.com/Fanta-YouPong/fyp',
  test: 'https://github.com/Fanta-YouPong/fyp/blob/02b4cd4c9e13e5c7cff18b7f87e186429ef76944/test/lineup_save_race_test.dart',
  lineupService: 'https://github.com/Fanta-YouPong/fyp/blob/02b4cd4c9e13e5c7cff18b7f87e186429ef76944/lib/features/team/services/lineup_service.dart',
} as const;

export const STRATA = [
  { index: '01', id: 'surface', title: 'Surface', caption: 'Build a lineup',
    body: 'Players choose their starters and order the bench before the matchday deadline.' },
  { index: '02', id: 'logic', title: 'Logic', caption: 'Confirm the save',
    body: 'While a save is pending, the editor holds the draft. It then displays the lineup confirmed by the server.' },
  { index: '03', id: 'system', title: 'System', caption: 'Keep a snapshot',
    body: 'The scorecard reads the lineup snapshot frozen at the deadline, even after the player changes their current squad.' },
] as const;

export const EXIT = {
  lead: 'I’m open to software engineering roles and conversations about mobile and backend work.',
} as const;
