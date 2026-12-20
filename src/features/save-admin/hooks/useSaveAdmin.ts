import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { adminKeys } from '@/entities/admin';
import { roleKeys } from '@/entities/role';
import { patchAdminAdminsById, postAdminAdmins } from '@/shared/api';

type CreateBody = Parameters<typeof postAdminAdmins>[0];
type UpdateBody = Parameters<typeof patchAdminAdminsById>[1];

/** Roles show how many people have them. */
const invalidate = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: adminKeys.all }),
    queryClient.invalidateQueries({ queryKey: roleKeys.all }),
  ]);

export function useCreateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBody) => postAdminAdmins(body),
    onSuccess: () => invalidate(queryClient),
  });
}

/** Sends the version that was loaded (If-Match), so an edit never overwrites a newer one. */
export function useUpdateAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, version, body }: { id: string; version: number; body: UpdateBody }) =>
      patchAdminAdminsById({ path: { id }, header: { 'If-Match': String(version) } }, body),
    onSuccess: () => invalidate(queryClient),
  });
}
