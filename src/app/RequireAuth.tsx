import { Navigate, Outlet, useLocation } from 'react-router';
import { useSession } from '@/entities/session';
import { Skeleton } from '@/shared/core-components';

/**
 * Sends signed-out visitors to /login and remembers where they wanted to go. Someone with a
 * temporary password can only reach the screen that changes it.
 */
export function RequireAuth() {
  const session = useSession();
  const location = useLocation();

  if (session.status === 'unknown') {
    return (
      <div className="grid min-h-screen place-items-center" aria-busy="true">
        <Skeleton className="h-8 w-40" />
      </div>
    );
  }
  if (session.status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (session.admin.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />;
  }
  return <Outlet />;
}
