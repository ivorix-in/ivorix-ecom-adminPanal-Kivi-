import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateCategories } from '@/entities/category';
import { postAdminCategoriesByIdActivate, postAdminCategoriesByIdDeactivate } from '@/shared/api';

/** Switch a category on or off in the store. Each one refreshes the lists, counts and tree. */
export function useCategoryStatusActions() {
  const queryClient = useQueryClient();
  const onSuccess = () => invalidateCategories(queryClient);

  return {
    activate: useMutation({
      mutationFn: (id: string) => postAdminCategoriesByIdActivate({ path: { id } }),
      onSuccess,
    }),
    deactivate: useMutation({
      mutationFn: (id: string) => postAdminCategoriesByIdDeactivate({ path: { id } }),
      onSuccess,
    }),
  };
}
