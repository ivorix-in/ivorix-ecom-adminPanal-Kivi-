import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateCategories } from '@/entities/category';
import { patchAdminCategoriesById, postAdminCategories, postAdminMediaImages } from '@/shared/api';

type CreateBody = Parameters<typeof postAdminCategories>[0];
type UpdateBody = Parameters<typeof patchAdminCategoriesById>[1];

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateBody) => postAdminCategories(body),
    onSuccess: () => invalidateCategories(queryClient),
  });
}

/** Sends the version the admin loaded (If-Match), so an edit never overwrites a newer one. */
export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, version, body }: { id: string; version: number; body: UpdateBody }) =>
      patchAdminCategoriesById({ path: { id }, header: { 'If-Match': String(version) } }, body),
    onSuccess: () => invalidateCategories(queryClient),
  });
}

/** Uploads the label image right away; the category is saved with the key it returns. */
export function useUploadCategoryImage() {
  return useMutation({
    mutationFn: (file: File) => postAdminMediaImages({ file, folder: 'categories' }),
  });
}
