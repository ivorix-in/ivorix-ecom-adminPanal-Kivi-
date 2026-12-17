import type { components, paths } from '@/shared/api';

export type BrandDto = components['schemas']['BrandDto'];
export type BrandStatus = components['schemas']['BrandStatus'];
export type BrandSummary = components['schemas']['BrandSummaryDto'];
export type BrandListQuery = NonNullable<paths['/admin/brands']['get']['parameters']['query']>;
