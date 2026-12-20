import { useState } from 'react';
import { Link } from 'react-router';
import type { AdminAccountDto } from '@/entities/admin';
import { useRolesQuery } from '@/entities/role';
import { DeactivateAdminDialog, useActivateAdmin } from '@/features/change-admin-status';
import { ResetPasswordDialog } from '@/features/reset-admin-password';
import { problemText } from '@/shared/api';
import {
  Alert,
  Button,
  EmptyState,
  Icon,
  PageHeader,
  PageSizeSelect,
  Pagination,
  Panel,
  Select,
  SkeletonRows,
  Tabs,
  ToastStack,
} from '@/shared/core-components';
import { useNavigationNotice, useToasts } from '@/shared/lib';
import { StaffTable, type StaffAction } from './components/StaffTable';
import { useStaffList, type StaffStatusFilter } from './hooks/useStaffList';

const tabs: { value: StaffStatusFilter; label: string }[] = [
  { value: 'ALL', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

interface Dialog {
  kind: 'reset' | 'deactivate';
  account: AdminAccountDto;
}

export function StaffPage() {
  const { status, setStatus, role, setRole, page, setPage, limit, setLimit, search, staff } =
    useStaffList();
  const roles = useRolesQuery();
  const activate = useActivateAdmin();
  const { toasts, notify, dismiss } = useToasts();
  useNavigationNotice(notify);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const close = () => {
    setDialog(null);
  };

  const onAction = (action: StaffAction, account: AdminAccountDto) => {
    setProblem(null);
    if (action !== 'activate') {
      setDialog({ kind: action, account });
      return;
    }
    activate.mutate(account.id, {
      onSuccess: () => {
        notify(`${account.name} can sign in again`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
    });
  };

  const rows = staff.data?.data ?? [];
  const meta = staff.data?.meta;
  const filtered = status !== 'ALL' || role !== '' || search !== '';
  const from = meta && meta.total > 0 ? (meta.page - 1) * limit + 1 : 0;
  const failed = staff.error ?? roles.error;

  return (
    <>
      <PageHeader title="Staff" description="The people who can sign in to this panel.">
        <Button asChild variant="brand" size="pill">
          <Link to="/staff/new">
            <Icon name="plus" size={18} />
            Add staff
          </Link>
        </Button>
      </PageHeader>

      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Tabs label="Account status" items={tabs} value={status} onChange={setStatus} />
          <div className="w-full sm:w-64">
            <Select
              inline
              label="Role"
              options={[
                { value: '', label: 'All roles' },
                ...(roles.data ?? []).map((item) => ({ value: item.id, label: item.name })),
              ]}
              value={role}
              onChange={setRole}
            />
          </div>
        </div>

        {problem && (
          <div className="mb-4">
            <Alert tone="danger" title="That change did not go through">
              {problem}
            </Alert>
          </div>
        )}

        {failed && (
          <div className="flex flex-col items-start gap-3">
            <Alert tone="danger" title="Could not load the staff">
              {problemText(failed)}
            </Alert>
            <Button
              variant="surface"
              size="pill"
              onClick={() => {
                void staff.refetch();
                void roles.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        )}

        {!failed && (staff.isPending || roles.isPending) && <SkeletonRows rows={5} />}

        {!failed && staff.isSuccess && roles.isSuccess && rows.length === 0 && (
          <EmptyState
            icon="users"
            title={filtered ? 'No one matches' : 'No staff yet'}
            description={
              filtered ? 'Try another name, role or status.' : 'Add your first colleague.'
            }
          />
        )}

        {!failed && staff.isSuccess && roles.isSuccess && rows.length > 0 && (
          <>
            <StaffTable accounts={rows} roles={roles.data} onAction={onAction} />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-muted-foreground">
              <span>
                Showing {from}–{from + rows.length - 1} of {meta?.total ?? rows.length} accounts
              </span>
              <div className="flex flex-wrap items-center gap-3 text-foreground">
                <PageSizeSelect value={limit} onChange={setLimit} />
                <Pagination page={page} pageCount={meta?.totalPages ?? 1} onChange={setPage} />
              </div>
            </div>
          </>
        )}
      </Panel>

      {dialog?.kind === 'deactivate' && (
        <DeactivateAdminDialog
          account={dialog.account}
          onClose={close}
          onDeactivated={(account) => {
            close();
            notify(`${account.name} is deactivated`);
          }}
        />
      )}
      {dialog?.kind === 'reset' && (
        <ResetPasswordDialog
          account={dialog.account}
          onClose={close}
          onReset={(account) => {
            close();
            notify(`${account.name} has a temporary password`);
          }}
        />
      )}

      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
