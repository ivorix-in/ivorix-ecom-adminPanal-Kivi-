import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateBrands } from '@/entities/brand';
import { patchAdminBrandsById, postAdminBrands, postAdminMediaImages } from '@/shared/api';

type CreateBody = Parameters<typeof postAdminBrands>[0];
type UpdateBody = Parameters<typeof patchAdminBrandsById>[1];

export function useCreateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBody) => postAdminBrands(body),
    onSuccess: () => invalidateBrands(queryClient),
  });
}

/** Sends the version the admin loaded (If-Match), so an edit never overwrites a newer one. */
export function useUpdateBrand() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, version, body }: { id: string; version: number; body: UpdateBody }) =>
      patchAdminBrandsById({ path: { id }, header: { 'If-Match': String(version) } }, body),
    onSuccess: () => invalidateBrands(queryClient),
  });
}

/** Uploads the logo right away; the brand is saved with the key it returns. */
export function useUploadBrandLogo() {
  return useMutation({
    mutationFn: (file: File) => postAdminMediaImages({ file, folder: 'brands' }),
  });
}
