import { Icon } from '@/shared/core-components';
import { permissionGroups, permissionLabels } from '../model/permissions';
import type { RolePermission } from '../model/types';

/** What a role allows, in words. */
export function PermissionList({ permissions }: { permissions: readonly RolePermission[] }) {
  const held = permissionGroups
    .flatMap((group) => group.permissions)
    .filter((permission) => permissions.includes(permission));
  return (
    <ul aria-label="What this role allows" className="flex flex-col gap-1">
      {held.map((permission) => (
        <li key={permission} className="flex items-center gap-2 text-[14px] text-muted-foreground">
          <Icon name="check" size={16} />
          {permissionLabels[permission]}
        </li>
      ))}
    </ul>
  );
}
