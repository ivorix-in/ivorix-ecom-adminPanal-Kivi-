import type { CategoryDto } from '@/entities/category';
import type { paths } from '@/shared/api';
import type { CategoryFormValues } from './schema';

type CreateBody = NonNullable<
  paths['/admin/categories']['post']['requestBody']
>['content']['application/json'];
type UpdateBody = NonNullable<
  paths['/admin/categories/{id}']['patch']['requestBody']
>['content']['application/json'];

export function toFormValues(category?: CategoryDto, parentId?: string): CategoryFormValues {
  return {
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    description: category?.description ?? '',
    parentId: category ? (category.parentId ?? '') : (parentId ?? ''),
    sortOrder: String(category?.sortOrder ?? 0),
    isActive: true,
  };
}

/** New category: empty fields are left out, so the API applies its defaults (slug from the name). */
export function toCreateBody(values: CategoryFormValues, imageKey: string | null): CreateBody {
  return {
    name: values.name,
    ...(values.slug ? { slug: values.slug } : {}),
    ...(values.description ? { description: values.description } : {}),
    ...(imageKey ? { image: { key: imageKey } } : {}),
    ...(values.parentId ? { parentId: values.parentId } : {}),
    sortOrder: Number(values.sortOrder),
    isActive: values.isActive,
  };
}

/** Edited category: an emptied field is sent as null, which clears it (no parent = top level). */
export function toUpdateBody(values: CategoryFormValues, imageKey: string | null): UpdateBody {
  return {
    name: values.name,
    ...(values.slug ? { slug: values.slug } : {}),
    description: values.description || null,
    image: imageKey ? { key: imageKey } : null,
    parentId: values.parentId || null,
    sortOrder: Number(values.sortOrder),
  };
}
