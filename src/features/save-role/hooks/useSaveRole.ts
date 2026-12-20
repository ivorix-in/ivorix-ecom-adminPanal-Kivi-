import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { adminKeys } from '@/entities/admin';
import { roleKeys } from '@/entities/role';
import { patchAdminRolesById, postAdminRoles } from '@/shared/api';

type CreateBody = Parameters<typeof postAdminRoles>[0];
type UpdateBody = Parameters<typeof patchAdminRolesById>[1];

/** Staff screens show role names, so they are read again too. */
const invalidate = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: roleKeys.all }),
    queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  ]);

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBody) => postAdminRoles(body),
    onSuccess: () => invalidate(queryClient),
  });
}

/** Sends the version that was loaded (If-Match), so an edit never overwrites a newer one. */
export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, version, body }: { id: string; version: number; body: UpdateBody }) =>
      patchAdminRolesById({ path: { id }, header: { 'If-Match': String(version) } }, body),
    onSuccess: () => invalidate(queryClient),
  });
}
