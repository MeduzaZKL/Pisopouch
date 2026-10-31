/**
 * Applies one keypad press to the amount typed so far.
 * Keys: '0'-'9', '00', or 'back'. Whole pesos only, no leading zeros, capped at `maxLength` digits.
 */
export function applyKey(text: string, key: string, maxLength = 6): string {
  if (key === 'back') return text.slice(0, -1);
  if (!/^\d+$/.test(key)) return text;
  if (text === '' && /^0+$/.test(key)) return text;
  const next = text + key;
  return next.length > maxLength ? text : next;
}

/** The store keeps amounts as numbers; 0 shows as an empty entry. */
export const amountToText = (amount: number): string => (amount > 0 ? String(Math.trunc(amount)) : '');

export const textToAmount = (text: string): number => (text === '' ? 0 : Number(text));
