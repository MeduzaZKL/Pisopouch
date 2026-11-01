const LIGHT = {
  /** App background: a flat light gray. Cards are white on top of it. */
  base: '#F2F2F4',
  /** Card and tile surface. */
  card: '#FFFFFF',
  /** Hairlines and rings around nested tiles. */
  line: '#E3E4E8',
  /** Pressed fill for white controls. */
  pressed: '#E9EAEE',
  /** Empty segments, dividers. */
  track: '#DADCE2',
  highlight: '#FFFFFF',
  shadow: '#D5D7DD',

  ink: '#101319', // 17:1 on base
  /** Text on an `ink` fill (today's circle, for example). */
  onInk: '#FFFFFF',
  inkSoft: '#5B606B', // 5.8:1 on base
  accent: '#0E78B8', // blue. White text on it is 4.8:1
  accentSoft: '#DCEEF9',
  teal: '#1E6F5C',
  amber: '#E9B44C',
  red: '#B3261E',
  /** Always white: text and icons on accent, teal, red and the dark pouch. */
  white: '#FFFFFF',

  // Fixed-colour surfaces that need their own value per theme.
  pouch: '#272D3A',
  pouchFlap: '#C9CDD5',
  pouchHole: '#161A22',
  pouchTextSoft: '#C3CAD8',
  tabBar: '#1F2430',
  tabPill: '#3A4152',
  scrim: 'rgba(16, 19, 25, 0.35)',
  dim: 'rgba(16, 19, 25, 0.66)',
  barIdle: '#9CCBE8',
  heat0: '#E7E8EC',
  heat1: '#BFE0F3',
  heat2: '#6DB5DE',
  streakHero: '#0E5F94',
  warn: '#C98A16',
  /** Depth: a soft blue wash behind the top of each screen, and gradient ends for cards, buttons and the pouch. */
  /** Leather for the Wallet card. */
  leather: '#744A2A',
  leatherEdge: '#4E2F18',
  glow: '#DDEBF7',
  cardTop: '#FFFFFF',
  cardBottom: '#F8F9FB',
  accentTop: '#2C95D3',
  pouchTop: '#3A4254',
  tabBarTop: '#2C3342',
  /** RGB of the drop shadow and how strong it is. */
  shadowRgb: '16,19,25',
  shadowBoost: 1,
};

/** Soft dark: a deep blue-gray, never pure black, with the same blue accent lifted a little. */
const DARK: typeof LIGHT = {
  base: '#14171D',
  card: '#1E222A',
  line: '#2C313B',
  pressed: '#272C35',
  track: '#363C48',
  highlight: '#1E222A',
  shadow: '#0B0D11',

  ink: '#ECEEF2',
  onInk: '#14171D',
  inkSoft: '#A2A8B5',
  accent: '#1C84CA',
  accentSoft: '#1A3246',
  teal: '#2A8F73',
  amber: '#E9B44C',
  red: '#D5584F',
  white: '#FFFFFF',

  pouch: '#2B3242',
  pouchFlap: '#3B4356',
  pouchHole: '#12151B',
  pouchTextSoft: '#C3CAD8',
  tabBar: '#262B36',
  tabPill: '#3A4152',
  scrim: 'rgba(0, 0, 0, 0.55)',
  dim: 'rgba(0, 0, 0, 0.75)',
  barIdle: '#2F5C7D',
  heat0: '#262B34',
  heat1: '#1F4560',
  heat2: '#2C6E9C',
  streakHero: '#12557F',
  warn: '#E0A12B',
  leather: '#573822',
  leatherEdge: '#3A2312',
  glow: '#1B2A3C',
  cardTop: '#242934',
  cardBottom: '#1D2129',
  accentTop: '#2E97DB',
  pouchTop: '#3A4358',
  tabBarTop: '#2E3543',
  shadowRgb: '0,0,0',
  shadowBoost: 3,
};

export type Palette = { [K in keyof typeof LIGHT]: (typeof LIGHT)[K] extends number ? number : string };
export type Scheme = 'light' | 'dark';

/**
 * The live colours. Everything reads from this object at render time, and `applyScheme` rewrites it
 * in place, so a screen that re-renders picks up the new theme.
 * Keep React Compiler disabled while consumers use this mutable object: compiler-cached
 * styles and children do not track these mutations and can retain the previous scheme.
 */
export const palette: Palette = { ...LIGHT };

export const colors = {
  background: palette.base,
  surface: palette.card,
  text: palette.ink,
  textMuted: palette.inkSoft,
  accent: palette.accent,
  onAccent: palette.white,
  success: palette.teal,
};

/** Hero card colors per budget level. 'over' and 'critical' share red, so always pair color with text. */
export const budgetColors = {
  ok: { background: palette.teal, text: palette.white },
  low: { background: palette.amber, text: palette.ink },
  critical: { background: palette.red, text: palette.white },
  over: { background: palette.red, text: palette.white },
};

let current: Scheme = 'light';
export const currentScheme = (): Scheme => current;

/** Switches every colour above to the light or dark set. */
export function applyScheme(scheme: Scheme): void {
  current = scheme;
  Object.assign(palette, scheme === 'dark' ? DARK : LIGHT);
  Object.assign(colors, {
    background: palette.base,
    surface: palette.card,
    text: palette.ink,
    textMuted: palette.inkSoft,
    accent: palette.accent,
    onAccent: palette.white,
    success: palette.teal,
  });
  budgetColors.ok = { background: palette.teal, text: palette.white };
  budgetColors.low = { background: palette.amber, text: scheme === 'dark' ? DARK.onInk : palette.ink };
  budgetColors.critical = { background: palette.red, text: palette.white };
  budgetColors.over = { background: palette.red, text: palette.white };
}
