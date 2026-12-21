import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateOffers, offerKeys } from '@/entities/offer';
import { deleteAdminOffersById } from '@/shared/api';

export function useDeleteOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAdminOffersById({ path: { id } }),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: offerKeys.detail(id) });
      return invalidateOffers(queryClient);
    },
  });
}
