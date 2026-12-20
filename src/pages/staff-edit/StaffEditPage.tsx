import { Link, useNavigate, useParams } from 'react-router';
import { useAdminQuery } from '@/entities/admin';
import { useRolesQuery } from '@/entities/role';
import { AdminForm } from '@/features/save-admin';
import { ApiError, problemText } from '@/shared/api';
import {
  Alert,
  Breadcrumb,
  Button,
  PageHeader,
  Panel,
  SkeletonRows,
  StatusScreen,
} from '@/shared/core-components';

export function StaffEditPage() {
  const { id = '' } = useParams();
  const account = useAdminQuery(id);
  const roles = useRolesQuery();
  const navigate = useNavigate();

  if (account.error instanceof ApiError && account.error.status === 404) {
    return (
      <StatusScreen
        icon="users"
        code="404"
        title="Account not found"
        description="The link may be old."
      >
        <Button asChild variant="brand" size="pill">
          <Link to="/staff">Back to staff</Link>
        </Button>
      </StatusScreen>
    );
  }

  const failed = account.error ?? roles.error;
  const title = account.data?.name ?? 'Staff account';

  return (
    <>
      <Breadcrumb items={[{ label: 'Staff', to: '/staff' }, { label: title }]} />
      <PageHeader title={title} description="Their name, sign-in email and role." />
      <Panel>
        {failed && (
          <Alert tone="danger" title="Could not load the account">
            {problemText(failed)}
          </Alert>
        )}
        {!failed && (account.isPending || roles.isPending) && <SkeletonRows rows={4} />}
        {!failed && account.isSuccess && roles.isSuccess && (
          <AdminForm
            // A different account starts a fresh form.
            key={account.data.id}
            account={account.data}
            roles={roles.data}
            onSaved={(saved) => {
              void navigate('/staff', { state: { notice: `${saved.name} was saved` } });
            }}
          />
        )}
      </Panel>
    </>
  );
}
