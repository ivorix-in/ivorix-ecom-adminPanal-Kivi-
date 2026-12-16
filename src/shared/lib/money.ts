/** Formats integer minor units (paise) as rupees, e.g. 36800000 → "₹3,68,000". */
export function formatRupees(minor: number): string {
  return `₹${(minor / 100).toLocaleString('en-IN')}`;
}

/** Short form for large sums, e.g. 24000000 paise → "₹2.4 lakh". */
export function formatLakh(minor: number): string {
  return `₹${(minor / 100 / 100_000).toLocaleString('en-IN', { maximumFractionDigits: 1 })} lakh`;
}
