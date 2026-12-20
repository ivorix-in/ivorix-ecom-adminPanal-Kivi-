import { Link, Outlet } from 'react-router';
import { useCan, type Permission } from '@/entities/session';
import { Button, StatusScreen } from '@/shared/core-components';

/** Shows the routes below it only to admins who hold the permission. The API checks again. */
export function RequirePermission({ perm }: { perm: Permission }) {
  if (useCan(perm)) return <Outlet />;
  return (
    <StatusScreen
      icon="shield"
      code="403"
      title="No access"
      description="Your role does not allow this page. Ask an owner if you need it."
    >
      <Button asChild variant="brand" size="pill">
        <Link to="/">Go to the dashboard</Link>
      </Button>
    </StatusScreen>
  );
}
