/** Formats pesos for display: 1250 -> "₱1,250", 7.5 -> "₱7.50". */
export function formatPeso(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  const hasCentavos = Math.round(abs * 100) % 100 !== 0;
  const text = abs.toLocaleString('en-US', {
    minimumFractionDigits: hasCentavos ? 2 : 0,
    maximumFractionDigits: 2,
  });
  return `${sign}₱${text}`;
}
