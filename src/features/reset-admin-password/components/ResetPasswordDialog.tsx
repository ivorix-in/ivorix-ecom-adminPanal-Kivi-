import { useState } from 'react';
import type { AdminAccountDto } from '@/entities/admin';
import { problemText } from '@/shared/api';
import { Alert, Button, Dialog, PasswordField } from '@/shared/core-components';
import { useResetPassword } from '../hooks/useResetPassword';

const FORM_ID = 'reset-password-form';

/** Sets a temporary password for someone else. Render it only while it is open. */
export function ResetPasswordDialog({
  account,
  onClose,
  onReset,
}: {
  account: AdminAccountDto;
  onClose: () => void;
  onReset: (account: AdminAccountDto) => void;
}) {
  const reset = useResetPassword();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();

  return (
    <Dialog
      title={`Reset password for ${account.name}`}
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={FORM_ID}
            variant="brand"
            size="pill"
            loading={reset.isPending}
          >
            Set password
          </Button>
        </>
      }
    >
      <form
        id={FORM_ID}
        noValidate
        className="flex flex-col gap-4 text-foreground"
        onSubmit={(event) => {
          event.preventDefault();
          if (password.length < 12) {
            setError('Use at least 12 characters');
            return;
          }
          reset.mutate(
            { id: account.id, password },
            {
              onSuccess: () => {
                onReset(account);
              },
            },
          );
        }}
      >
        <p className="text-muted-foreground">
          They are signed out and must choose their own password at the next sign-in. Copy this one
          before you save.
        </p>
        <PasswordField
          label="Temporary password"
          autoComplete="new-password"
          canGenerate
          error={error}
          value={password}
          onChange={(next) => {
            setPassword(next);
            setError(undefined);
          }}
        />
        {reset.error && (
          <Alert tone="danger" title="Could not reset the password">
            {problemText(reset.error)}
          </Alert>
        )}
      </form>
    </Dialog>
  );
}
