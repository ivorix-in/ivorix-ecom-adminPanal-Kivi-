import { useMutation, useQueryClient } from '@tanstack/react-query';
import { endSession } from '@/entities/session';
import { postAdminAuthLogout } from '@/shared/api';

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    // Ignore failures: the local session must end either way.
    mutationFn: () => postAdminAuthLogout().catch(() => undefined),
    onSettled: () => {
      endSession();
      queryClient.clear();
    },
  });
}
