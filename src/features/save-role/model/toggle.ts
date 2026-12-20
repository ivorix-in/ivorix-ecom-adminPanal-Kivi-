import { permissionLabels, type RolePermission } from '@/entities/role';

/** The permission to see what `permission` changes, when there is one. */
function viewOf(permission: RolePermission): RolePermission | undefined {
  const view = `${permission.split(':')[0] ?? ''}:read`;
  return view !== permission && view in permissionLabels ? (view as RolePermission) : undefined;
}

/** Ticking a change also ticks its view; unticking a view also unticks what depends on it. */
export function togglePermission(
  selected: readonly RolePermission[],
  permission: RolePermission,
): RolePermission[] {
  if (selected.includes(permission)) {
    return selected.filter((item) => item !== permission && viewOf(item) !== permission);
  }
  const required = viewOf(permission);
  return [...new Set([...selected, ...(required ? [required] : []), permission])];
}
