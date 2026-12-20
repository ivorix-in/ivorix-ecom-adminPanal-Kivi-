import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminKeys } from '@/entities/admin';
import { postAdminAdminsByIdResetPassword } from '@/shared/api';

export function useResetPassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, password }: { id: string; password: string }) =>
      postAdminAdminsByIdResetPassword({ path: { id } }, { password }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}
