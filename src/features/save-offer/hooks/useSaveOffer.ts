import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateOffers } from '@/entities/offer';
import { patchAdminOffersById, postAdminOffers } from '@/shared/api';

type CreateBody = Parameters<typeof postAdminOffers>[0];
type UpdateBody = Parameters<typeof patchAdminOffersById>[1];

export function useCreateOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBody) => postAdminOffers(body),
    onSuccess: () => invalidateOffers(queryClient),
  });
}

export function useUpdateOffer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, version, body }: { id: string; version: number; body: UpdateBody }) =>
      patchAdminOffersById({ path: { id }, header: { 'If-Match': String(version) } }, body),
    onSuccess: () => invalidateOffers(queryClient),
  });
}
