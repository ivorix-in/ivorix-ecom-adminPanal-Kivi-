import type { RoleDto } from '@/entities/role';
import { problemText } from '@/shared/api';
import { Alert, Button, Dialog } from '@/shared/core-components';
import { useDeleteRole } from '../hooks/useDeleteRole';

/** Confirms, then deletes a custom role. Render it only while it is open. */
export function DeleteRoleDialog({
  role,
  onClose,
  onDeleted,
}: {
  role: RoleDto;
  onClose: () => void;
  onDeleted: (role: RoleDto) => void;
}) {
  const remove = useDeleteRole();

  return (
    <Dialog
      title={`Delete ${role.name}?`}
      icon="trash"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Keep role
          </Button>
          <Button
            type="button"
            variant="danger"
            size="pill"
            loading={remove.isPending}
            onClick={() => {
              remove.mutate(role.id, {
                onSuccess: () => {
                  onDeleted(role);
                },
              });
            }}
          >
            Delete
          </Button>
        </>
      }
    >
      <p>A role that someone still has cannot be deleted.</p>
      {remove.error && (
        <div className="mt-4">
          <Alert tone="danger" title="Could not delete the role">
            {problemText(remove.error)}
          </Alert>
        </div>
      )}
    </Dialog>
  );
}
