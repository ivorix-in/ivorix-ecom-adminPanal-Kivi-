import { describe, expect, it } from 'vitest';
import { DEFAULT_PAGE_SIZE, parsePageSize } from './pageSize';

describe('parsePageSize', () => {
  it('accepts the offered sizes', () => {
    expect(parsePageSize('20')).toBe(20);
    expect(parsePageSize('100')).toBe(100);
  });

  it('falls back to the default for anything else', () => {
    expect(parsePageSize(null)).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePageSize('')).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePageSize('7')).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePageSize('1000')).toBe(DEFAULT_PAGE_SIZE);
    expect(parsePageSize('abc')).toBe(DEFAULT_PAGE_SIZE);
  });
});
