import { useMutation } from '@tanstack/react-query';
import { startSession } from '@/entities/session';
import { postAdminAuthChangePassword } from '@/shared/api';

/** The API signs out every other device and hands this one a new session. */
export function useChangePassword() {
  return useMutation({
    mutationFn: postAdminAuthChangePassword,
    onSuccess: startSession,
  });
}
