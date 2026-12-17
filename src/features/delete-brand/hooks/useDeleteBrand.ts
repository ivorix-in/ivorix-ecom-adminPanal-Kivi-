import { useMutation, useQueryClient } from '@tanstack/react-query';
import { brandKeys, invalidateBrands } from '@/entities/brand';
import { deleteAdminBrandsById } from '@/shared/api';

export function useDeleteBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAdminBrandsById({ path: { id } }),
    onSuccess: (_result, id) => {
      // Forget the deleted brand, so its own page does not read it again and show "not found".
      queryClient.removeQueries({ queryKey: brandKeys.detail(id) });
      return invalidateBrands(queryClient);
    },
  });
}
