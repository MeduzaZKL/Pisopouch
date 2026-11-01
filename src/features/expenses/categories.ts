import type { Expense, ExpenseCategory } from '@/types';

import type { IconName } from './presets';

export interface CategoryInfo {
  id: ExpenseCategory;
  label: string;
  icon: IconName;
  /** Bar and swatch color. Always shown next to the name, never alone. */
  color: string;
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'food', label: 'Food', icon: 'restaurant-outline', color: palette.blue },
  { id: 'transport', label: 'Transport', icon: 'bus-outline', color: palette.teal },
  { id: 'load', label: 'Mobile load', icon: 'phone-portrait-outline', color: palette.amber },
  { id: 'school', label: 'School supplies', icon: 'book-outline', color: palette.purple },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal-circle-outline', color: palette.categoryOther },
];

export const categoryInfo = (id: ExpenseCategory): CategoryInfo => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[4];

/** Category each quick-log tile files its expenses under. */
export const PRESET_CATEGORY: Record<string, ExpenseCategory> = {
  jeepney: 'transport',
  meal: 'food',
  drink: 'food',
  snack: 'food',
  printing: 'school',
};

/** Older entries, and anything without a category, belong to Other. */
export const categoryOf = (e: Pick<Expense, 'category'>): ExpenseCategory => e.category ?? 'other';

/** Suggestion chips on the Other sheet, with the category each one picks. */
export const SUGGESTION_CATEGORY: Record<string, ExpenseCategory> = {
  'School project': 'school',
  'Mobile load': 'load',
  Medicine: 'other',
  Gift: 'other',
};
import { palette } from '@/theme/colors';

