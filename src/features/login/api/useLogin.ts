import { useMutation } from '@tanstack/react-query';
import { startSession } from '@/entities/session';
import { login } from './login.api';

export function useLogin() {
  return useMutation({
    mutationFn: login,
    onSuccess: startSession,
  });
}
