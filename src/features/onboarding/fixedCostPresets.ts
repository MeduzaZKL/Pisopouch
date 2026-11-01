import type { IconName } from '@/features/expenses/presets';

export interface FixedCostPreset {
  id: string;
  label: string;
  /** Pesos per school day. Fares differ from town to town, so students can change it. */
  perDay: number;
  icon: IconName;
}

export const DEFAULT_FIXED_COSTS: FixedCostPreset[] = [
  { id: 'jeepney', label: 'Jeepney', perDay: 13, icon: 'bus-outline' },
  { id: 'tricycle', label: 'Tricycle', perDay: 20, icon: 'car-outline' },
  { id: 'load', label: 'Mobile load', perDay: 10, icon: 'phone-portrait-outline' },
];

/** Saved prices live in the same store as the quick-log prices, under their own keys. */
export const fixedCostKey = (id: string): string => `fixed:${id}`;

/** The defaults with the student's own prices applied. A saved price must be a positive whole peso. */
export function resolveFixedCosts(overrides: Record<string, number>): FixedCostPreset[] {
  return DEFAULT_FIXED_COSTS.map((p) => {
    const custom = overrides[fixedCostKey(p.id)];
    return custom !== undefined && Number.isFinite(custom) && custom > 0 ? { ...p, perDay: Math.trunc(custom) } : p;
  });
}
