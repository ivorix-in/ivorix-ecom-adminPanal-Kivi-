import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateCoupons, couponKeys } from '@/entities/coupon';
import { deleteAdminCouponsById } from '@/shared/api';

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAdminCouponsById({ path: { id } }),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: couponKeys.detail(id) });
      return invalidateCoupons(queryClient);
    },
  });
}
