import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { applyFieldErrors } from '@/shared/api';
import { Alert, Button, PasswordField } from '@/shared/core-components';
import { useChangePassword } from '../hooks/useChangePassword';
import { ChangePasswordSchema, type ChangePasswordValues } from '../model/schema';

const fields = [
  { name: 'currentPassword', label: 'Current password', autoComplete: 'current-password' },
  { name: 'newPassword', label: 'New password', autoComplete: 'new-password' },
  { name: 'repeat', label: 'Repeat new password', autoComplete: 'new-password' },
] as const;

export function ChangePasswordForm({ onChanged }: { onChanged: () => void }) {
  const change = useChangePassword();
  const [formError, setFormError] = useState<string>();
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(ChangePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', repeat: '' },
  });

  const onSubmit = handleSubmit(({ currentPassword, newPassword }) => {
    setFormError(undefined);
    change.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: onChanged,
        onError: (failure) => {
          setFormError(applyFieldErrors(failure, ['currentPassword', 'newPassword'], setError));
        },
      },
    );
  });

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-4">
      {formError && (
        <Alert tone="danger" title="Could not change the password">
          {formError}
        </Alert>
      )}
      {fields.map(({ name, label, autoComplete }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field }) => (
            <PasswordField
              label={label}
              autoComplete={autoComplete}
              error={errors[name]?.message}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
            />
          )}
        />
      ))}
      <Button type="submit" variant="brand" size="pill" loading={change.isPending}>
        Change password
      </Button>
    </form>
  );
}
