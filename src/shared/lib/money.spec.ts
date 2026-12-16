import { describe, expect, it } from 'vitest';
import { formatLakh, formatRupees } from './money';

describe('money formatting', () => {
  it('shows paise as rupees with Indian grouping', () => {
    expect(formatRupees(36800000)).toBe('₹3,68,000');
    expect(formatRupees(59900)).toBe('₹599');
  });

  it('shows large sums in lakh', () => {
    expect(formatLakh(24000000)).toBe('₹2.4 lakh');
  });
});
