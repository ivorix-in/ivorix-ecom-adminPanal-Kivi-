import { useMutation, useQueryClient } from '@tanstack/react-query';
import { endSession } from '@/entities/session';
import { api, unwrap } from '@/shared/api';

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      // Ignore failures: the local session must end either way.
      await unwrap(api.POST('/admin/auth/logout')).catch(() => undefined);
    },
    onSettled: () => {
      endSession();
      queryClient.clear();
    },
  });
}
