import type { RoleDto, RolePermission } from './types';

/** The signed-in admin, as far as these rules care. */
export interface Holder {
  role: string;
  permissions: readonly RolePermission[];
}

/**
 * Whether `me` may give this role to someone, or change someone who has it. The API enforces the
 * same rule; this only keeps the screen from offering what it would refuse.
 */
export function isWithinReach(role: Pick<RoleDto, 'id' | 'permissions'>, me: Holder): boolean {
  if (role.id === 'OWNER' && me.role !== 'OWNER') return false;
  return role.permissions.every((permission) => me.permissions.includes(permission));
}
