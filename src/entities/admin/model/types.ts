import type { components, paths } from '@/shared/api';

export type AdminAccountDto = components['schemas']['AdminAccountDto'];
export type AdminListQuery = NonNullable<paths['/admin/admins']['get']['parameters']['query']>;
