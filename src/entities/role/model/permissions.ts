import type { RolePermission } from './types';

/** What each permission lets someone do. A new backend permission fails the typecheck here. */
export const permissionLabels = {
  'catalog:read': 'View products',
  'catalog:write': 'Add and change products',
  'categories:read': 'View categories',
  'categories:create': 'Add categories',
  'categories:update': 'Edit categories',
  'categories:publish': 'Activate and deactivate categories',
  'categories:delete': 'Delete categories',
  'brands:read': 'View brands',
  'brands:create': 'Add brands',
  'brands:update': 'Edit brands',
  'brands:publish': 'List and unlist brands',
  'brands:block': 'Block brands',
  'brands:unblock': 'Unblock brands',
  'brands:delete': 'Delete brands',
  'offers:read': 'View offers',
  'offers:create': 'Add offers',
  'offers:update': 'Edit offers',
  'offers:publish': 'Activate and deactivate offers',
  'offers:delete': 'Delete offers',
  'inventory:read': 'View stock',
  'inventory:adjust': 'Adjust stock',
  'orders:read': 'View orders',
  'orders:manage': 'Process orders',
  'orders:refund': 'Refund orders',
  'settings:read': 'View settings',
  'settings:write': 'Change settings',
  'admin:manage': 'Manage staff and roles',
} satisfies Record<RolePermission, string>;

export const permissionGroups: { title: string; permissions: RolePermission[] }[] = [
  { title: 'Products', permissions: ['catalog:read', 'catalog:write'] },
  {
    title: 'Categories',
    permissions: [
      'categories:read',
      'categories:create',
      'categories:update',
      'categories:publish',
      'categories:delete',
    ],
  },
  {
    title: 'Brands',
    permissions: [
      'brands:read',
      'brands:create',
      'brands:update',
      'brands:publish',
      'brands:block',
      'brands:unblock',
      'brands:delete',
    ],
  },
  {
    title: 'Offers',
    permissions: [
      'offers:read',
      'offers:create',
      'offers:update',
      'offers:publish',
      'offers:delete',
    ],
  },
  { title: 'Inventory', permissions: ['inventory:read', 'inventory:adjust'] },
  { title: 'Orders', permissions: ['orders:read', 'orders:manage', 'orders:refund'] },
  { title: 'Settings', permissions: ['settings:read', 'settings:write'] },
  { title: 'Staff and roles', permissions: ['admin:manage'] },
];
