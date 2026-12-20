import { Link, useNavigate, useParams } from 'react-router';
import { isWithinReach, useRoleQuery, type RoleDto } from '@/entities/role';
import { useSession } from '@/entities/session';
import { RoleForm } from '@/features/save-role';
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

/** `/roles/new` adds a role; `/roles/:id` edits or shows one. */
export function RoleFormPage() {
  const { id } = useParams();
  return id ? <ExistingRole id={id} /> : <RoleScreen />;
}

function ExistingRole({ id }: { id: string }) {
  const role = useRoleQuery(id);

  if (role.isPending) {
    return (
      <Panel>
        <SkeletonRows rows={5} />
      </Panel>
    );
  }
  if (role.isError) {
    if (role.error instanceof ApiError && role.error.status === 404) {
      return (
        <StatusScreen
          icon="shield"
          code="404"
          title="Role not found"
          description="It may have been deleted, or the link is old."
        >
          <Button asChild variant="brand" size="pill">
            <Link to="/roles">Back to roles</Link>
          </Button>
        </StatusScreen>
      );
    }
    return (
      <Panel>
        <Alert tone="danger" title="Could not load the role">
          {problemText(role.error)}
        </Alert>
      </Panel>
    );
  }
  return <RoleScreen role={role.data} />;
}

function RoleScreen({ role }: { role?: RoleDto }) {
  const navigate = useNavigate();
  const { admin: me } = useSession();
  const readOnly = role !== undefined && (role.isSystem || !me || !isWithinReach(role, me));
  const title = role ? role.name : 'Add role';

  return (
    <>
      <Breadcrumb items={[{ label: 'Roles', to: '/roles' }, { label: title }]} />
      <PageHeader
        title={title}
        description={
          readOnly
            ? role.isSystem
              ? 'A built-in role. It cannot be changed.'
              : 'This role allows more than yours does, so you cannot change it.'
            : 'Choose what people with this role can see and do.'
        }
      />
      <Panel>
        <RoleForm
          // A different role starts a fresh form.
          key={role?.id ?? 'new'}
          {...(role && { role })}
          readOnly={readOnly}
          onSaved={(saved) => {
            void navigate('/roles', {
              state: { notice: `${saved.name} was ${role ? 'saved' : 'added'}` },
            });
          }}
        />
      </Panel>
    </>
  );
}
