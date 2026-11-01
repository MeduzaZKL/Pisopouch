import { applyScheme, budgetColors, colors, currentScheme, palette } from './colors';
import { accentFill, cardFill, extrudedShadow, gradient, insetShadow, pageFill, ringShadow } from './neu';
import { layout, radius, spacing } from './spacing';
import { tabularNums, typography } from './typography';

export const theme = { colors, budgetColors, typography, spacing, radius, layout, tabularNums } as const;

export type Theme = typeof theme;
export type { InsetTone, NeuSize } from './neu';
export type { Palette, Scheme } from './colors';
export {
  accentFill,
  cardFill,
  gradient,
  pageFill,
  applyScheme,
  currentScheme,
  budgetColors,
  colors,
  extrudedShadow,
  insetShadow,
  layout,
  palette,
  radius,
  ringShadow,
  spacing,
  tabularNums,
  typography,
};
