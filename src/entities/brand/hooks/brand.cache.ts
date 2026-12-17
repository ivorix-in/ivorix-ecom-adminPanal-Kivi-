import type { QueryClient } from '@tanstack/react-query';
import { brandKeys } from './brand.queries';

/** Call after any brand change: the lists, the open brand pages and the tab counts must be read again. */
export async function invalidateBrands(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: brandKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: brandKeys.details() }),
    queryClient.invalidateQueries({ queryKey: brandKeys.summary() }),
  ]);
}
