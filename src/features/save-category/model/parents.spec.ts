import { describe, expect, it } from 'vitest';
import type { CategoryNodeDto } from '@/entities/category';
import { parentChoices } from './parents';

const node = (
  id: string,
  path: string,
  parentId: string | null,
  depth: number,
): CategoryNodeDto => ({
  id,
  name: path.split(' › ').at(-1) ?? path,
  slug: id,
  parentId,
  depth,
  path,
  isActive: true,
});

// Parents come before their children, as the API lists them.
const tree: CategoryNodeDto[] = [
  node('bags', 'Bags', null, 1),
  node('shoes', 'Shoes', null, 1),
  node('running', 'Shoes › Running', 'shoes', 2),
  node('trail', 'Shoes › Running › Trail', 'running', 3),
];

const labels = (choices: { label: string }[]) => choices.map((choice) => choice.label);

describe('parentChoices', () => {
  it('offers every category that can still hold a subcategory when adding', () => {
    expect(labels(parentChoices(tree))).toEqual(['Bags', 'Shoes', 'Shoes › Running']);
  });

  it('uses the id as the value and the full path as the label', () => {
    expect(parentChoices(tree)[2]).toEqual({ value: 'running', label: 'Shoes › Running' });
  });

  it('keeps a category out of itself and its own subcategories', () => {
    const choices = parentChoices(tree, { id: 'running', depth: 2 });
    expect(choices.map((choice) => choice.value)).not.toContain('running');
    expect(choices.map((choice) => choice.value)).not.toContain('trail');
  });

  it('keeps the whole subtree within three levels', () => {
    // Running carries Trail below it (2 levels), so it fits under a top-level category only.
    expect(labels(parentChoices(tree, { id: 'running', depth: 2 }))).toEqual(['Bags', 'Shoes']);
    // Shoes carries 3 levels, so it can't go under anything (it is already top level).
    expect(parentChoices(tree, { id: 'shoes', depth: 1 })).toEqual([]);
  });

  it('lets a leaf go under any category with room for one more level', () => {
    expect(labels(parentChoices(tree, { id: 'bags', depth: 1 }))).toEqual([
      'Shoes',
      'Shoes › Running',
    ]);
  });

  it('offers nothing before the tree has loaded', () => {
    expect(parentChoices([])).toEqual([]);
  });
});
