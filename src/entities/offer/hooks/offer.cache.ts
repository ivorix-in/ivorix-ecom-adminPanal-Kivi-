import type { QueryClient } from '@tanstack/react-query';
import { offerKeys } from './offer.queries';

export async function invalidateOffers(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: offerKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: offerKeys.details() }),
    queryClient.invalidateQueries({ queryKey: offerKeys.summary() }),
  ]);
}
