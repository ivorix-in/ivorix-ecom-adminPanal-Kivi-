import { useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryKeys, invalidateCategories } from '@/entities/category';
import { deleteAdminCategoriesById } from '@/shared/api';

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAdminCategoriesById({ path: { id } }),
    onSuccess: (_result, id) => {
      // Forget the deleted category, so its own page does not read it again and show "not found".
      queryClient.removeQueries({ queryKey: categoryKeys.detail(id) });
      return invalidateCategories(queryClient);
    },
  });
}
