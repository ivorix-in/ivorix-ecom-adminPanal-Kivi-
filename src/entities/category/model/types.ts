import type { components, paths } from '@/shared/api';

export type CategoryDto = components['schemas']['CategoryDto'];
export type CategoryNodeDto = components['schemas']['CategoryNodeDto'];
export type CategorySummary = components['schemas']['CategorySummaryDto'];
export type CategoryListQuery = NonNullable<
  paths['/admin/categories']['get']['parameters']['query']
>;
