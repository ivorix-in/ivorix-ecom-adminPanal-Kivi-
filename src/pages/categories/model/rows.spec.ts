import { describe, expect, it } from 'vitest';
import { categories } from '@/entities/category';
import { buildRows } from './rows';

const names = (open: string[], query: string) =>
  buildRows(categories, new Set(open), query).map((row) => row.name);

describe('buildRows', () => {
  it('lists only parents when everything is collapsed', () => {
    expect(names([], '')).toEqual(['Apparel', 'Footwear', 'Bags', 'Accessories', 'Home']);
  });

  it('adds subcategories of open parents', () => {
    expect(names(['bags'], '')).toContain('Totes');
    expect(names(['bags'], '')).not.toContain('Shirts');
  });

  it('keeps the parent of a matching subcategory even when collapsed', () => {
    expect(names([], 'tote')).toEqual(['Bags', 'Totes']);
  });
});
