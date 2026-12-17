import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateBrands } from '@/entities/brand';
import {
  postAdminBrandsByIdBlock,
  postAdminBrandsByIdList,
  postAdminBrandsByIdUnblock,
  postAdminBrandsByIdUnlist,
} from '@/shared/api';

/** The four status changes of a brand. Each one refreshes the lists and the tab counts. */
export function useBrandStatusActions() {
  const queryClient = useQueryClient();
  const onSuccess = () => invalidateBrands(queryClient);

  return {
    list: useMutation({
      mutationFn: (id: string) => postAdminBrandsByIdList({ path: { id } }),
      onSuccess,
    }),
    unlist: useMutation({
      mutationFn: (id: string) => postAdminBrandsByIdUnlist({ path: { id } }),
      onSuccess,
    }),
    unblock: useMutation({
      mutationFn: (id: string) => postAdminBrandsByIdUnblock({ path: { id } }),
      onSuccess,
    }),
    block: useMutation({
      mutationFn: ({ id, reason }: { id: string; reason: string }) =>
        postAdminBrandsByIdBlock({ path: { id } }, { reason }),
      onSuccess,
    }),
  };
}
