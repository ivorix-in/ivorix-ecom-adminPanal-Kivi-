import { useMutation } from '@tanstack/react-query';
import { startSession } from '@/entities/session';
import { postAdminAuthLogin } from '@/shared/api';

export function useLogin() {
  return useMutation({
    mutationFn: postAdminAuthLogin,
    onSuccess: startSession,
  });
}
