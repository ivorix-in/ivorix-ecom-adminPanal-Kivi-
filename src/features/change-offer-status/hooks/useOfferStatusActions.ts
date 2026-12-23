import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateOffers } from '@/entities/offer';
import { postAdminOffersByIdActivate, postAdminOffersByIdDeactivate } from '@/shared/api';

export function useOfferStatusActions() {
  const queryClient = useQueryClient();
  const onSuccess = () => invalidateOffers(queryClient);
  return {
    activate: useMutation({
      mutationFn: (id: string) => postAdminOffersByIdActivate({ path: { id } }),
      onSuccess,
    }),
    deactivate: useMutation({
      mutationFn: (id: string) => postAdminOffersByIdDeactivate({ path: { id } }),
      onSuccess,
    }),
  };
}
