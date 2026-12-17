import { MAX_CATEGORY_DEPTH, type CategoryNodeDto } from '@/entities/category';

export interface ParentChoice {
  value: string;
  label: string;
}

/**
 * The categories a category may sit under.
 * `tree` is the whole category tree. Pass `current` when editing: a category can't move into
 * itself or its own subcategories, and the move must keep its whole subtree within the depth limit.
 */
export function parentChoices(
  tree: readonly CategoryNodeDto[],
  current?: { id: string; depth: number },
): ParentChoice[] {
  const blocked = new Set<string>();
  let height = 1;

  if (current) {
    blocked.add(current.id);
    // The tree lists parents before their children, so one pass finds every descendant.
    for (const node of tree) {
      if (node.parentId && blocked.has(node.parentId)) {
        blocked.add(node.id);
        height = Math.max(height, node.depth - current.depth + 1);
      }
    }
  }

  return tree
    .filter((node) => !blocked.has(node.id) && node.depth + height <= MAX_CATEGORY_DEPTH)
    .map((node) => ({ value: node.id, label: node.path }));
}
