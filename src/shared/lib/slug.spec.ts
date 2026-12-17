import { describe, expect, it } from 'vitest';
import { slugify } from './slug';

describe('slugify', () => {
  it.each([
    ['Acme Sports', 'acme-sports'],
    ['  Acme   &  Sons, Ltd.  ', 'acme-sons-ltd'],
    ['Crème Brûlée', 'creme-brulee'],
    ['---', ''],
    ['日本', ''],
  ])('turns %j into %j', (text, slug) => {
    expect(slugify(text)).toBe(slug);
  });

  it('never ends with a hyphen after cutting to 80 characters', () => {
    const slug = slugify(`${'a'.repeat(79)} b`);
    expect(slug.length).toBeLessThanOrEqual(80);
    expect(slug.endsWith('-')).toBe(false);
  });
});
