import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export interface Preset {
  id: string;
  label: string;
  amount: number;
  icon: IconName;
}

/** Starting prices for a student's day. Users can change each price; see `resolvePresets`. */
export const DEFAULT_PRESETS: Preset[] = [
  { id: 'jeepney', label: 'Jeepney', amount: 13, icon: 'bus-outline' },
  { id: 'meal', label: 'Meal', amount: 60, icon: 'restaurant-outline' },
  { id: 'drink', label: 'Drink', amount: 20, icon: 'water-outline' },
  { id: 'snack', label: 'Snack', amount: 25, icon: 'fast-food-outline' },
  { id: 'printing', label: 'Printing', amount: 5, icon: 'print-outline' },
];

/** The default presets with the user's own prices applied. A saved price must be a positive whole peso. */
export function resolvePresets(overrides: Record<string, number>): Preset[] {
  return DEFAULT_PRESETS.map((p) => {
    const custom = overrides[p.id];
    return custom !== undefined && Number.isFinite(custom) && custom > 0 ? { ...p, amount: Math.trunc(custom) } : p;
  });
}

/** Icon for a logged expense: its preset's icon, or a generic one for custom amounts. */
export function iconForPreset(presetId: string | undefined): IconName {
  return DEFAULT_PRESETS.find((p) => p.id === presetId)?.icon ?? 'cash-outline';
}
