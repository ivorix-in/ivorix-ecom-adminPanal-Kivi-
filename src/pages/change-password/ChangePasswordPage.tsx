import { Link, useNavigate } from 'react-router';
import { useSession } from '@/entities/session';
import { ChangePasswordForm } from '@/features/change-password';
import { LogoutButton } from '@/features/logout';
import { Button, Panel } from '@/shared/core-components';

/** Full screen, outside the app shell: with a temporary password nothing else is open. */
export function ChangePasswordPage() {
  const { admin } = useSession();
  const navigate = useNavigate();
  const forced = admin?.mustChangePassword ?? false;

  return (
    <main className="admin-theme grid min-h-dvh place-items-center bg-background p-4">
      <Panel className="flex w-full max-w-md flex-col gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Change password</h1>
          <p className="mt-1 text-muted-foreground">
            {forced
              ? 'Your password is temporary. Choose your own to continue.'
              : 'Your other devices will be signed out.'}
          </p>
        </div>
        <ChangePasswordForm
          onChanged={() => {
            void navigate('/', { replace: true });
          }}
        />
        <div className="flex justify-center">
          {forced ? (
            <LogoutButton />
          ) : (
            <Button asChild variant="plain" size="pill">
              <Link to="/">Back to the panel</Link>
            </Button>
          )}
        </div>
      </Panel>
    </main>
  );
}
