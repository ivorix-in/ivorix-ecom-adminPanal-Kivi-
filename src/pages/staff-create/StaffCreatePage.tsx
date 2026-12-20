import { useNavigate } from 'react-router';
import { useRolesQuery } from '@/entities/role';
import { AdminForm } from '@/features/save-admin';
import { problemText } from '@/shared/api';
import { Alert, Breadcrumb, PageHeader, Panel, SkeletonRows } from '@/shared/core-components';

export function StaffCreatePage() {
  const roles = useRolesQuery();
  const navigate = useNavigate();

  return (
    <>
      <Breadcrumb items={[{ label: 'Staff', to: '/staff' }, { label: 'Add staff' }]} />
      <PageHeader
        title="Add staff"
        description="Create a sign-in for a colleague and choose what they can do."
      />
      <Panel>
        {roles.isPending && <SkeletonRows rows={4} />}
        {roles.isError && (
          <Alert tone="danger" title="Could not load the roles">
            {problemText(roles.error)}
          </Alert>
        )}
        {roles.isSuccess && (
          <AdminForm
            roles={roles.data}
            onSaved={(account) => {
              void navigate('/staff', {
                state: { notice: `${account.name} was added. Share the temporary password.` },
              });
            }}
          />
        )}
      </Panel>
    </>
  );
}
