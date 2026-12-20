import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { permissionGroups, permissionLabels, type RoleDto } from '@/entities/role';
import { useSession } from '@/entities/session';
import { applyFieldErrors } from '@/shared/api';
import { Alert, Button, Checkbox, TextField } from '@/shared/core-components';
import { useCreateRole, useUpdateRole } from '../hooks/useSaveRole';
import { RoleFormSchema, type RoleFormValues } from '../model/schema';
import { togglePermission } from '../model/toggle';

const FIELDS = ['name', 'description', 'permissions'] as const;

/** Add a role, edit one when `role` is given, or only show it (`readOnly`). */
export function RoleForm({
  role,
  readOnly = false,
  onSaved,
}: {
  role?: RoleDto;
  readOnly?: boolean;
  onSaved: (role: RoleDto) => void;
}) {
  const { admin } = useSession();
  const create = useCreateRole();
  const update = useUpdateRole();
  const saving = create.isPending || update.isPending;
  const [formError, setFormError] = useState<string>();

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(RoleFormSchema),
    defaultValues: {
      name: role?.name ?? '',
      description: role?.description ?? '',
      permissions: role?.permissions ?? [],
    },
  });

  const options = {
    onSuccess: onSaved,
    onError: (failure: Error) => {
      setFormError(applyFieldErrors(failure, FIELDS, setError));
    },
  };

  const onSubmit = handleSubmit(({ name, description, permissions }) => {
    setFormError(undefined);
    if (role) {
      const body = { name, description: description || null, permissions };
      update.mutate({ id: role.id, version: role.version, body }, options);
    } else {
      create.mutate({ name, permissions, ...(description && { description }) }, options);
    }
  });

  return (
    <form noValidate onSubmit={(event) => void onSubmit(event)} className="flex flex-col gap-5">
      {formError && (
        <Alert tone="danger" title="Could not save the role">
          {formError}
        </Alert>
      )}

      <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] items-start gap-5">
        <TextField
          label="Role name"
          placeholder="Packer"
          autoComplete="off"
          disabled={readOnly}
          error={errors.name?.message}
          {...register('name')}
        />
        <TextField
          label="Description"
          placeholder="Who this role is for"
          autoComplete="off"
          disabled={readOnly}
          error={errors.description?.message}
          {...register('description')}
        />
      </div>

      <Controller
        control={control}
        name="permissions"
        render={({ field }) => (
          <div className="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] items-start gap-4">
            {permissionGroups.map((group) => (
              <fieldset key={group.title} className="rounded-2xl border border-input px-4 pb-2">
                <legend className="px-1 text-sm font-semibold">{group.title}</legend>
                {group.permissions.map((permission) => (
                  <Checkbox
                    key={permission}
                    checked={field.value.includes(permission)}
                    // Nobody can grant what they do not have.
                    disabled={readOnly || !admin?.permissions.includes(permission)}
                    onChange={() => {
                      field.onChange(togglePermission(field.value, permission));
                    }}
                  >
                    {permissionLabels[permission]}
                  </Checkbox>
                ))}
              </fieldset>
            ))}
          </div>
        )}
      />
      {errors.permissions && (
        <p role="alert" className="text-[13px] text-(--danger-text)">
          {errors.permissions.message}
        </p>
      )}

      <div className="flex flex-wrap justify-end gap-2.5">
        <Button asChild variant="surface" size="pill">
          <Link to="/roles">{readOnly ? 'Back to roles' : 'Cancel'}</Link>
        </Button>
        {!readOnly && (
          <Button type="submit" variant="brand" size="pill" loading={saving}>
            {role ? 'Save changes' : 'Add role'}
          </Button>
        )}
      </div>
    </form>
  );
}
