export type BudgetLevel = 'ok' | 'low' | 'critical' | 'over';

export interface SafeToSpend {
  /** Pesos left today. Negative when overspent. */
  left: number;
  /** left / limit, 0 when the limit is 0. */
  ratio: number;
  level: BudgetLevel;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

/**
 * The number shown on the dashboard hero card.
 *
 *   over      spent more than the limit
 *   critical  under 15% left (also when nothing is allotted today)
 *   low       15% to 40% left
 *   ok        more than 40% left
 */
export function getSafeToSpend(limit: number, spentToday: number): SafeToSpend {
  const left = round2(limit - spentToday);
  const ratio = limit > 0 ? left / limit : 0;

  let level: BudgetLevel;
  if (left < 0) level = 'over';
  else if (limit <= 0 || ratio < 0.15) level = 'critical';
  else if (ratio <= 0.4) level = 'low';
  else level = 'ok';

  return { left, ratio, level };
}
