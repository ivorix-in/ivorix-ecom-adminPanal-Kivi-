import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Link } from 'react-router';
import type { AdminAccountDto } from '@/entities/admin';
import { isWithinReach, PermissionList, type RoleDto } from '@/entities/role';
import { useSession } from '@/entities/session';
import { applyFieldErrors } from '@/shared/api';
import { Alert, Button, PasswordField, Select, TextField } from '@/shared/core-components';
import { useCreateAdmin, useUpdateAdmin } from '../hooks/useSaveAdmin';
import { CreateAdminFormSchema, EditAdminFormSchema, type AdminFormValues } from '../model/schema';

const FIELDS = ['name', 'email', 'role', 'password'] as const;

/** Add a staff account, or edit one when `account` is given. */
export function AdminForm({
  account,
  roles,
  onSaved,
}: {
  account?: AdminAccountDto;
  roles: RoleDto[];
  onSaved: (account: AdminAccountDto) => void;
}) {
  const { admin: me } = useSession();
  const create = useCreateAdmin();
  const update = useUpdateAdmin();
  const saving = create.isPending || update.isPending;
  const [formError, setFormError] = useState<string>();

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AdminFormValues>({
    resolver: zodResolver(account ? EditAdminFormSchema : CreateAdminFormSchema),
    defaultValues: {
      name: account?.name ?? '',
      email: account?.email ?? '',
      role: account?.role ?? '',
      password: '',
    },
  });

  const roleId = useWatch({ control, name: 'role' });
  const role = roles.find((item) => item.id === roleId);
  const current = roles.find((item) => item.id === account?.role);
  const isSelf = account !== undefined && account.id === me?.id;
  const locked = current !== undefined && me !== null && !isWithinReach(current, me);
  const assignable = me ? roles.filter((item) => isWithinReach(item, me)) : [];

  const options = {
    onSuccess: onSaved,
    onError: (failure: Error) => {
      setFormError(applyFieldErrors(failure, FIELDS, setError));
    },
  };

  const onSubmit = handleSubmit(({ password, ...values }) => {
    setFormError(undefined);
    if (account) {
      update.mutate({ id: account.id, version: account.version, body: values }, options);
    } else {
      create.mutate({ ...values, password }, options);
    }
  });

  return (
    <form
      noValidate
      onSubmit={(event) => void onSubmit(event)}
      className="flex max-w-xl flex-col gap-5"
    >
      {locked && (
        <Alert tone="info" title="You cannot change this account">
          Its role allows more than yours does.
        </Alert>
      )}
      {formError && (
        <Alert tone="danger" title="Could not save the account">
          {formError}
        </Alert>
      )}

      <TextField
        label="Full name"
        autoComplete="off"
        disabled={locked}
        error={errors.name?.message}
        {...register('name')}
      />
      <TextField
        label="Email"
        type="email"
        autoComplete="off"
        hint="They sign in with this"
        disabled={locked}
        error={errors.email?.message}
        {...register('email')}
      />

      <div className="flex flex-col gap-2">
        {account && (isSelf || locked) ? (
          <TextField
            label="Role"
            value={account.roleName}
            readOnly
            disabled
            {...(isSelf && { hint: 'You cannot change your own role' })}
          />
        ) : (
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <Select
                label="Role"
                options={[
                  ...(field.value === '' ? [{ value: '', label: 'Choose a role' }] : []),
                  ...assignable.map((item) => ({ value: item.id, label: item.name })),
                ]}
                value={field.value}
                onChange={field.onChange}
              />
            )}
          />
        )}
        {errors.role && (
          <p role="alert" className="text-[13px] text-(--danger-text)">
            {errors.role.message}
          </p>
        )}
        {role && <PermissionList permissions={role.permissions} />}
      </div>

      {!account && (
        <Controller
          control={control}
          name="password"
          render={({ field }) => (
            <PasswordField
              label="Temporary password"
              autoComplete="new-password"
              canGenerate
              hint="Share it with them. They must change it at their first sign-in."
              error={errors.password?.message}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              name={field.name}
            />
          )}
        />
      )}

      <div className="flex flex-wrap justify-end gap-2.5">
        <Button asChild variant="surface" size="pill">
          <Link to="/staff">Cancel</Link>
        </Button>
        <Button type="submit" variant="brand" size="pill" loading={saving} disabled={locked}>
          {account ? 'Save changes' : 'Add staff'}
        </Button>
      </div>
    </form>
  );
}
