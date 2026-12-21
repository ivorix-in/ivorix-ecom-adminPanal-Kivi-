import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getAdminOffers, getAdminOffersById, getAdminOffersSummary } from '@/shared/api';
import type { OfferListQuery } from '../model/types';

export const offerKeys = {
  all: ['offers'] as const,
  lists: () => [...offerKeys.all, 'list'] as const,
  list: (query: OfferListQuery) => [...offerKeys.lists(), query] as const,
  details: () => [...offerKeys.all, 'detail'] as const,
  detail: (id: string) => [...offerKeys.details(), id] as const,
  summary: () => [...offerKeys.all, 'summary'] as const,
};

export function useOffersQuery(query: OfferListQuery) {
  return useQuery({
    queryKey: offerKeys.list(query),
    queryFn: () => getAdminOffers({ query }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
}

export function useOfferQuery(id: string) {
  return useQuery({
    queryKey: offerKeys.detail(id),
    queryFn: () => getAdminOffersById({ path: { id } }),
    refetchInterval: 30_000,
  });
}

export function useOfferSummaryQuery() {
  return useQuery({
    queryKey: offerKeys.summary(),
    queryFn: getAdminOffersSummary,
    refetchInterval: 30_000,
  });
}
