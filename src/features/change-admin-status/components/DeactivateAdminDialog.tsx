import type { AdminAccountDto } from '@/entities/admin';
import { problemText } from '@/shared/api';
import { Alert, Button, Dialog } from '@/shared/core-components';
import { useDeactivateAdmin } from '../hooks/useAdminStatus';

/** Confirms, then deactivates the account. Render it only while it is open. */
export function DeactivateAdminDialog({
  account,
  onClose,
  onDeactivated,
}: {
  account: AdminAccountDto;
  onClose: () => void;
  onDeactivated: (account: AdminAccountDto) => void;
}) {
  const deactivate = useDeactivateAdmin();

  return (
    <Dialog
      title={`Deactivate ${account.name}?`}
      icon="ban"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Keep active
          </Button>
          <Button
            type="button"
            variant="danger"
            size="pill"
            loading={deactivate.isPending}
            onClick={() => {
              deactivate.mutate(account.id, {
                onSuccess: () => {
                  onDeactivated(account);
                },
              });
            }}
          >
            Deactivate
          </Button>
        </>
      }
    >
      <p>They are signed out at once and cannot sign in until you activate them again.</p>
      {deactivate.error && (
        <div className="mt-4">
          <Alert tone="danger" title="Could not deactivate the account">
            {problemText(deactivate.error)}
          </Alert>
        </div>
      )}
    </Dialog>
  );
}
