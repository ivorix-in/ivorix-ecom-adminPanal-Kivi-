import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getAdminCoupons, getAdminCouponsById, getAdminCouponsSummary } from '@/shared/api';
import type { CouponListQuery } from '../model/types';

export const couponKeys = {
  all: ['coupons'] as const,
  lists: () => [...couponKeys.all, 'list'] as const,
  list: (query: CouponListQuery) => [...couponKeys.lists(), query] as const,
  details: () => [...couponKeys.all, 'detail'] as const,
  detail: (id: string) => [...couponKeys.details(), id] as const,
  summary: () => [...couponKeys.all, 'summary'] as const,
};

export function useCouponsQuery(query: CouponListQuery) {
  return useQuery({
    queryKey: couponKeys.list(query),
    queryFn: () => getAdminCoupons({ query }),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
}

export function useCouponQuery(id: string) {
  return useQuery({
    queryKey: couponKeys.detail(id),
    queryFn: () => getAdminCouponsById({ path: { id } }),
    refetchInterval: 30_000,
  });
}

export function useCouponSummaryQuery() {
  return useQuery({
    queryKey: couponKeys.summary(),
    queryFn: getAdminCouponsSummary,
    refetchInterval: 30_000,
  });
}
