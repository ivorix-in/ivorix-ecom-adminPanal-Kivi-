import { useMutation, useQueryClient } from '@tanstack/react-query';
import { adminKeys } from '@/entities/admin';
import { postAdminAdminsByIdActivate, postAdminAdminsByIdDeactivate } from '@/shared/api';

export function useActivateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postAdminAdminsByIdActivate({ path: { id } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}

export function useDeactivateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postAdminAdminsByIdDeactivate({ path: { id } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  });
}
