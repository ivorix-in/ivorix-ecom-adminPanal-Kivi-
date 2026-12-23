import type { QueryClient } from '@tanstack/react-query';
import { couponKeys } from './coupon.queries';

export async function invalidateCoupons(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: couponKeys.lists() }),
    queryClient.invalidateQueries({ queryKey: couponKeys.details() }),
    queryClient.invalidateQueries({ queryKey: couponKeys.summary() }),
  ]);
}
