import { Link, useNavigate } from 'react-router';
import { isWithinReach, permissionLabels, type RoleDto } from '@/entities/role';
import { useSession } from '@/entities/session';
import { DataTable, Menu, StatusPill, type Column } from '@/shared/core-components';

const TOTAL = Object.keys(permissionLabels).length;

export function RoleTable({
  roles,
  onDelete,
}: {
  roles: RoleDto[];
  onDelete: (role: RoleDto) => void;
}) {
  const { admin: me } = useSession();
  const navigate = useNavigate();

  const actionsFor = (role: RoleDto) => {
    const canChange = !role.isSystem && me !== null && isWithinReach(role, me);
    const open = {
      label: canChange ? 'Edit' : 'View',
      icon: canChange ? ('pencil' as const) : ('info' as const),
      onSelect: () => {
        void navigate(`/roles/${role.id}`);
      },
    };
    if (!canChange) return [open];
    const remove = {
      label: 'Delete',
      icon: 'trash' as const,
      danger: true,
      onSelect: () => {
        onDelete(role);
      },
    };
    return [open, remove];
  };

  const columns: Column<RoleDto>[] = [
    {
      header: 'Role',
      rowHeader: true,
      cell: (role) => (
        <div className="flex min-h-12 min-w-0 flex-col justify-center">
          <Link
            to={`/roles/${role.id}`}
            className="text-[15px] font-semibold hover:text-primary hover:underline"
          >
            {role.name}
          </Link>
          {role.description && (
            <span className="text-[13px] text-muted-foreground">{role.description}</span>
          )}
        </div>
      ),
    },
    {
      header: 'Type',
      hideBelow: 'md',
      cell: (role) => (
        <StatusPill
          dot={false}
          tone={role.isSystem ? 'neutral' : 'accent'}
          label={role.isSystem ? 'Built-in' : 'Custom'}
        />
      ),
    },
    {
      header: 'Permissions',
      hideBelow: 'sm',
      cell: (role) => `${String(role.permissions.length)} of ${String(TOTAL)}`,
    },
    {
      header: 'Staff',
      cell: (role) => (
        <Link
          to={`/staff?role=${role.id}`}
          aria-label={`${String(role.staffCount)} staff with the ${role.name} role`}
          className="font-medium text-accent-foreground hover:underline"
        >
          {role.staffCount}
        </Link>
      ),
    },
    {
      header: 'Actions',
      cell: (role) => <Menu iconOnly label={`Actions for ${role.name}`} items={actionsFor(role)} />,
    },
  ];

  return <DataTable columns={columns} rows={roles} getRowKey={(role) => role.id} />;
}
