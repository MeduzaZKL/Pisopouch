import type { AllowanceSettings, DateKey } from '../../types';
import { getPeriod } from './period';

/**
 * Money already spent when the app was set up mid-period. It only counts while we are still in
 * the same allowance period that setup happened in; the next payday starts clean.
 */
export function effectiveStartingSpent(settings: AllowanceSettings, today: DateKey): number {
  const { startingSpent, startedOn } = settings;
  if (!startingSpent || startingSpent <= 0 || !startedOn) return 0;
  const then = getPeriod(settings, startedOn);
  const now = getPeriod(settings, today);
  return then && now && then.start === now.start ? startingSpent : 0;
}
