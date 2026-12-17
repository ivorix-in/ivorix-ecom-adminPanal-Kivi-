import type { paths } from '@/shared/api';
import type { BrandDto } from '@/entities/brand';
import type { BrandFormValues } from './schema';

type CreateBody = NonNullable<
  paths['/admin/brands']['post']['requestBody']
>['content']['application/json'];
type UpdateBody = NonNullable<
  paths['/admin/brands/{id}']['patch']['requestBody']
>['content']['application/json'];

export function toFormValues(brand?: BrandDto): BrandFormValues {
  return {
    name: brand?.name ?? '',
    slug: brand?.slug ?? '',
    description: brand?.description ?? '',
    websiteUrl: brand?.websiteUrl ?? '',
    origin: brand?.origin ?? '',
    isFeatured: brand?.isFeatured ?? false,
    sortOrder: String(brand?.sortOrder ?? 0),
    status: 'UNLISTED',
  };
}

/** New brand: empty fields are left out, so the API applies its defaults (slug from the name). */
export function toCreateBody(values: BrandFormValues, logoKey: string | null): CreateBody {
  return {
    name: values.name,
    ...(values.slug ? { slug: values.slug } : {}),
    ...(values.description ? { description: values.description } : {}),
    ...(logoKey ? { logo: { key: logoKey } } : {}),
    ...(values.websiteUrl ? { websiteUrl: values.websiteUrl } : {}),
    ...(values.origin ? { origin: values.origin } : {}),
    isFeatured: values.isFeatured,
    sortOrder: Number(values.sortOrder),
    status: values.status,
  };
}

/** Edited brand: an emptied field is sent as null, which clears it. */
export function toUpdateBody(values: BrandFormValues, logoKey: string | null): UpdateBody {
  return {
    name: values.name,
    ...(values.slug ? { slug: values.slug } : {}),
    description: values.description || null,
    logo: logoKey ? { key: logoKey } : null,
    websiteUrl: values.websiteUrl || null,
    origin: values.origin || null,
    isFeatured: values.isFeatured,
    sortOrder: Number(values.sortOrder),
  };
}
