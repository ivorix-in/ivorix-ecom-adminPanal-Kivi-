import { Link, useNavigate } from 'react-router';
import { AdminStatusPill, type AdminAccountDto } from '@/entities/admin';
import { isWithinReach, type RoleDto } from '@/entities/role';
import { useSession } from '@/entities/session';
import { DataTable, Menu, type Column, type MenuItem } from '@/shared/core-components';

export type StaffAction = 'reset' | 'deactivate' | 'activate';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function StaffTable({
  accounts,
  roles,
  onAction,
}: {
  accounts: AdminAccountDto[];
  roles: RoleDto[];
  onAction: (action: StaffAction, account: AdminAccountDto) => void;
}) {
  const { admin: me } = useSession();
  const navigate = useNavigate();

  const actionsFor = (account: AdminAccountDto): MenuItem[] => {
    const edit: MenuItem = {
      label: 'Edit',
      icon: 'pencil',
      onSelect: () => {
        void navigate(`/staff/${account.id}`);
      },
    };
    const role = roles.find((item) => item.id === account.role);
    // Nothing that would be refused: your own account, or one that can do more than you.
    if (!me || account.id === me.id || (role && !isWithinReach(role, me))) return [edit];
    const reset: MenuItem = {
      label: 'Reset password',
      icon: 'key',
      onSelect: () => {
        onAction('reset', account);
      },
    };
    const toggle: MenuItem = account.isActive
      ? {
          label: 'Deactivate',
          icon: 'ban',
          danger: true,
          onSelect: () => {
            onAction('deactivate', account);
          },
        }
      : {
          label: 'Activate',
          icon: 'check',
          onSelect: () => {
            onAction('activate', account);
          },
        };
    return [edit, reset, toggle];
  };

  const columns: Column<AdminAccountDto>[] = [
    {
      header: 'Name',
      rowHeader: true,
      cell: (account) => (
        <div className="flex min-h-12 min-w-0 flex-col justify-center">
          <Link
            to={`/staff/${account.id}`}
            className="text-[15px] font-semibold whitespace-nowrap hover:text-primary hover:underline"
          >
            {account.name}
            {account.id === me?.id && ' (you)'}
          </Link>
          <span className="text-[13px] text-muted-foreground">{account.email}</span>
        </div>
      ),
    },
    { header: 'Role', cell: (account) => account.roleName },
    {
      header: 'Status',
      hideBelow: 'sm',
      cell: (account) => <AdminStatusPill account={account} />,
    },
    {
      header: 'Last sign-in',
      hideBelow: 'lg',
      cell: (account) => (
        <span className="whitespace-nowrap">
          {account.lastLoginAt ? dateFormat.format(new Date(account.lastLoginAt)) : 'Never'}
        </span>
      ),
    },
    {
      header: 'Actions',
      cell: (account) => (
        <Menu iconOnly label={`Actions for ${account.name}`} items={actionsFor(account)} />
      ),
    },
  ];

  return <DataTable columns={columns} rows={accounts} getRowKey={(account) => account.id} />;
}
