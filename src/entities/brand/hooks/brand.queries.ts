import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getAdminBrands, getAdminBrandsById, getAdminBrandsSummary } from '@/shared/api';
import type { BrandListQuery } from '../model/types';

export const brandKeys = {
  all: ['brands'] as const,
  lists: () => [...brandKeys.all, 'list'] as const,
  list: (query: BrandListQuery) => [...brandKeys.lists(), query] as const,
  details: () => [...brandKeys.all, 'detail'] as const,
  detail: (id: string) => [...brandKeys.details(), id] as const,
  summary: () => [...brandKeys.all, 'summary'] as const,
};

/** One page of brands; the previous page stays on screen while the next one loads. */
export function useBrandsQuery(query: BrandListQuery) {
  return useQuery({
    queryKey: brandKeys.list(query),
    queryFn: () => getAdminBrands({ query }),
    placeholderData: keepPreviousData,
  });
}

/** One brand, for its own page. */
export function useBrandQuery(id: string) {
  return useQuery({
    queryKey: brandKeys.detail(id),
    queryFn: () => getAdminBrandsById({ path: { id } }),
  });
}

/** Brand counts per status, for the filter tabs. */
export function useBrandSummaryQuery() {
  return useQuery({ queryKey: brandKeys.summary(), queryFn: getAdminBrandsSummary });
}
