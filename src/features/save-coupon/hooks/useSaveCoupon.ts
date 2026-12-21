import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateCoupons } from '@/entities/coupon';
import { patchAdminCouponsById, postAdminCoupons } from '@/shared/api';

type CreateBody = Parameters<typeof postAdminCoupons>[0];
type UpdateBody = Parameters<typeof patchAdminCouponsById>[1];

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBody) => postAdminCoupons(body),
    onSuccess: () => invalidateCoupons(queryClient),
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, version, body }: { id: string; version: number; body: UpdateBody }) =>
      patchAdminCouponsById({ path: { id }, header: { 'If-Match': String(version) } }, body),
    onSuccess: () => invalidateCoupons(queryClient),
  });
}
