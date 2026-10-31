export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 10, md: 16, lg: 22, pill: 999 } as const;

export const layout = {
  /** Wide enough that the 18px shadow bleed of a raised card is never clipped by a scroll view. */
  screenPadding: 22,
  minTouchTarget: 48,
} as const;
