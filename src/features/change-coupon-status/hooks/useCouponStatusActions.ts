import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateCoupons } from '@/entities/coupon';
import { postAdminCouponsByIdActivate, postAdminCouponsByIdDeactivate } from '@/shared/api';

export function useCouponStatusActions() {
  const queryClient = useQueryClient();
  const onSuccess = () => invalidateCoupons(queryClient);
  return {
    activate: useMutation({
      mutationFn: (id: string) => postAdminCouponsByIdActivate({ path: { id } }),
      onSuccess,
    }),
    deactivate: useMutation({
      mutationFn: (id: string) => postAdminCouponsByIdDeactivate({ path: { id } }),
      onSuccess,
    }),
  };
}
