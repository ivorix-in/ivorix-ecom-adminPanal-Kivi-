import { useMutation, useQueryClient } from '@tanstack/react-query';
import { roleKeys } from '@/entities/role';
import { deleteAdminRolesById } from '@/shared/api';

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteAdminRolesById({ path: { id } }),
    onSuccess: (_result, id) => {
      queryClient.removeQueries({ queryKey: roleKeys.detail(id) });
      return queryClient.invalidateQueries({ queryKey: roleKeys.list() });
    },
  });
}
