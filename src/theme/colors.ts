export const palette = {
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
  inkSoft: '#5B606B', // 5.8:1 on base
  accent: '#0E78B8', // blue. White text on it is 4.8:1
  accentSoft: '#DCEEF9',
  teal: '#1E6F5C',
  amber: '#E9B44C',
  red: '#B3261E',
  white: '#FFFFFF',
} as const;

export const colors = {
  background: palette.base,
  surface: palette.card,
  text: palette.ink,
  textMuted: palette.inkSoft,
  accent: palette.accent,
  onAccent: palette.white,
  success: palette.teal,
} as const;

/** Hero card colors per budget level. 'over' and 'critical' share red, so always pair color with text. */
export const budgetColors = {
  ok: { background: palette.teal, text: palette.white },
  low: { background: palette.amber, text: palette.ink },
  critical: { background: palette.red, text: palette.white },
  over: { background: palette.red, text: palette.white },
} as const;
