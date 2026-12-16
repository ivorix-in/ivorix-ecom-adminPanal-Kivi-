import { describe, expect, it } from 'vitest';
import type { Product } from '../model/types';
import { getStockSummary } from './stock';

const product = (onHand: number, sold30Days: number): Product => ({
  sku: 'X-1',
  name: 'Sample',
  category: 'Shirts',
  marginPercent: 50,
  action: '',
  variants: [{ label: 'One', onHand, price: 10000, sold30Days }],
  art: { body: '', trim: '', detail: '', color: '#000' },
});

describe('getStockSummary', () => {
  it.each([
    [6, 'low'],
    [7, 'watch'],
    [14, 'ok'],
    [30, 'ok'],
    [31, 'over'],
  ])('rates %i days of cover as %s', (days, status) => {
    expect(getStockSummary(product(days, 30)).status).toBe(status);
  });

  it('treats a product with no sales as overstock', () => {
    expect(getStockSummary(product(5, 0)).status).toBe('over');
  });
});
