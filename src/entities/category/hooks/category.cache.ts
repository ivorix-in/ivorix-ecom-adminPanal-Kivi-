import type { QueryClient } from '@tanstack/react-query';
import { categoryKeys } from './category.queries';

/**
 * Call after any category change: the lists, the tab counts and the tree must be read again.
 * A change to one category can show in others (a parent's subcategory count, a renamed path).
 */
export async function invalidateCategories(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: categoryKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: categoryKeys.details() }),
    queryClient.invalidateQueries({ queryKey: categoryKeys.summary() }),
    queryClient.invalidateQueries({ queryKey: categoryKeys.tree() }),
  ]);
}
