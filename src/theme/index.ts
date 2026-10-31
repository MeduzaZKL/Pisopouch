import { budgetColors, colors, palette } from './colors';
import { extrudedShadow, insetShadow, ringShadow } from './neu';
import { layout, radius, spacing } from './spacing';
import { tabularNums, typography } from './typography';

export const theme = { colors, budgetColors, typography, spacing, radius, layout, tabularNums } as const;

export type Theme = typeof theme;
export type { InsetTone, NeuSize } from './neu';
export {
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
