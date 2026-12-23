/** Formats integer minor units (paise) as rupees, e.g. 36800000 → "₹3,68,000". */
export function formatRupees(minor: number): string {
  return `₹${(minor / 100).toLocaleString('en-IN')}`;
}

/** Short form for large sums, e.g. 24000000 paise → "₹2.4 lakh". */
export function formatLakh(minor: number): string {
  return `₹${(minor / 100 / 100_000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} lakh`;
}

/** Converts a positive amount in major units into integer minor units without floating-point rounding. */
export function parseMinorUnits(value: string): number | undefined {
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) return undefined;
  const [whole = '', fraction = ''] = value.split('.');
  const amount = Number(`${whole}${fraction.padEnd(2, '0')}`);
  return Number.isSafeInteger(amount) && amount > 0 ? amount : undefined;
}

/** Decimal representation for an editable, non-negative amount in minor units. */
export function formatMinorUnits(amount: number): string {
  const digits = String(amount).padStart(3, '0');
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

export function formatMoney(value: { amount: number; currency: string }): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: value.currency,
  }).format(value.amount / 100);
}
