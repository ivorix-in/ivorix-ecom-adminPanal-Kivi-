import { useState } from 'react';
import { Link } from 'react-router';
import { useRolesQuery, type RoleDto } from '@/entities/role';
import { DeleteRoleDialog } from '@/features/delete-role';
import { problemText } from '@/shared/api';
import {
  Alert,
  Button,
  Icon,
  PageHeader,
  Panel,
  SkeletonRows,
  ToastStack,
} from '@/shared/core-components';
import { useNavigationNotice, useToasts } from '@/shared/lib';
import { RoleTable } from './components/RoleTable';

export function RolesPage() {
  const roles = useRolesQuery();
  const { toasts, notify, dismiss } = useToasts();
  useNavigationNotice(notify);
  const [deleting, setDeleting] = useState<RoleDto | null>(null);

  return (
    <>
      <PageHeader title="Roles" description="What each member of staff is allowed to do.">
        <Button asChild variant="brand" size="pill">
          <Link to="/roles/new">
            <Icon name="plus" size={18} />
            Add role
          </Link>
        </Button>
      </PageHeader>

      <Panel>
        {roles.isPending && <SkeletonRows rows={4} />}

        {roles.isError && (
          <div className="flex flex-col items-start gap-3">
            <Alert tone="danger" title="Could not load the roles">
              {problemText(roles.error)}
            </Alert>
            <Button
              variant="surface"
              size="pill"
              onClick={() => {
                void roles.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        )}

        {/* The built-in roles always exist, so there is no empty state. */}
        {roles.isSuccess && <RoleTable roles={roles.data} onDelete={setDeleting} />}
      </Panel>

      {deleting && (
        <DeleteRoleDialog
          role={deleting}
          onClose={() => {
            setDeleting(null);
          }}
          onDeleted={(role) => {
            setDeleting(null);
            notify(`${role.name} was deleted`);
          }}
        />
      )}

      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
