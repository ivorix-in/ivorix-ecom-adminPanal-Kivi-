import { useState } from 'react';
import { useNavigate } from 'react-router';
import { couponStatusMeta, type CouponDto } from '@/entities/coupon';
import { Can, useCan } from '@/entities/session';
import { useCouponStatusActions } from '@/features/change-coupon-status';
import { DeleteCouponDialog } from '@/features/delete-coupon';
import { CouponFormDrawer } from '@/features/save-coupon';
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
  SkeletonRows,
  Tabs,
  ToastStack,
} from '@/shared/core-components';
import { useNavigationNotice, useToasts } from '@/shared/lib';
import type { RowAction } from './components/CouponRowActions';
import { CouponTable } from './components/CouponTable';
import { useCouponList, type StatusFilter } from './hooks/useCouponList';

type Dialog = { kind: 'create' } | { kind: 'edit' | 'delete'; coupon: CouponDto };

export function CouponsPage() {
  const { status, setStatus, page, setPage, limit, setLimit, search, coupons, summary } =
    useCouponList();
  const canCreate = useCan('coupons:create');
  const navigate = useNavigate();
  const actions = useCouponStatusActions();
  const { toasts, notify, dismiss } = useToasts();
  useNavigationNotice(notify);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const close = () => {
    setDialog(null);
  };
  const toggleEnabled = (coupon: CouponDto) => {
    if (busyId !== null) return;
    setProblem(null);
    setBusyId(coupon.id);
    const action = coupon.isEnabled ? actions.deactivate : actions.activate;
    action.mutate(coupon.id, {
      onSuccess: (updated) => {
        notify(`${updated.name} is now ${couponStatusMeta[updated.status].label.toLowerCase()}`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
      onSettled: () => {
        setBusyId(null);
      },
    });
  };

  const onAction = (action: RowAction, coupon: CouponDto) => {
    if (action === 'view') void navigate(`/coupons/${coupon.id}`);
    else setDialog({ kind: action, coupon });
  };

  const counts = summary.data;
  const tabs: { value: StatusFilter; label: string; count?: number }[] = [
    { value: 'ALL', label: 'All', ...(counts && { count: counts.total }) },
    { value: 'ACTIVE', label: 'Active', ...(counts && { count: counts.active }) },
    { value: 'SCHEDULED', label: 'Scheduled', ...(counts && { count: counts.scheduled }) },
    { value: 'INACTIVE', label: 'Inactive', ...(counts && { count: counts.inactive }) },
    { value: 'EXPIRED', label: 'Expired', ...(counts && { count: counts.expired }) },
  ];
  const rows = coupons.data?.data ?? [];
  const meta = coupons.data?.meta;
  const filtered = status !== 'ALL' || search !== '';
  const from = meta && rows.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const addButton = (
    <Button
      variant="brand"
      size="pill"
      onClick={() => {
        setDialog({ kind: 'create' });
      }}
    >
      <Icon name="plus" size={18} />
      Add coupon
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Coupons"
        description={
          counts
            ? `${counts.total} coupons: ${counts.active} active, ${counts.scheduled} scheduled, ${counts.inactive} inactive, ${counts.expired} expired.`
            : 'Manage store discounts and promotions.'
        }
      >
        <Can permission="coupons:create">{addButton}</Can>
      </PageHeader>
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">All coupons</h2>
          <Tabs label="Coupon status" items={tabs} value={status} onChange={setStatus} />
        </div>
        {problem && (
          <div className="mb-4">
            <Alert tone="danger" title="That change did not go through">
              {problem}
            </Alert>
          </div>
        )}
        {coupons.isPending && <SkeletonRows rows={5} />}
        {coupons.isError && (
          <div className="flex flex-col items-start gap-3">
            <Alert tone="danger" title="Could not load the coupons">
              {problemText(coupons.error)}
            </Alert>
            <Button
              variant="surface"
              size="pill"
              onClick={() => {
                void coupons.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        )}
        {coupons.isSuccess && rows.length === 0 && (
          <EmptyState
            icon="tag"
            title={filtered ? 'No coupons match' : 'No coupons yet'}
            description={
              filtered
                ? 'Try another name, code or status.'
                : 'Add the first coupon to start managing promotions.'
            }
          >
            {!filtered && canCreate && addButton}
          </EmptyState>
        )}
        {coupons.isSuccess && rows.length > 0 && (
          <>
            <CouponTable
              coupons={rows}
              busyId={busyId}
              onAction={onAction}
              onToggleEnabled={toggleEnabled}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-muted-foreground">
              <span>
                Showing {from}–{from + rows.length - 1} of {meta?.total ?? rows.length} coupons
              </span>
              <div className="flex flex-wrap items-center gap-3 text-foreground">
                <PageSizeSelect value={limit} onChange={setLimit} />
                <Pagination page={page} pageCount={meta?.totalPages ?? 1} onChange={setPage} />
              </div>
            </div>
          </>
        )}
      </Panel>
      {dialog?.kind === 'create' && (
        <CouponFormDrawer
          onClose={close}
          onSaved={(coupon) => {
            close();
            notify(`${coupon.name} was added`);
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <CouponFormDrawer
          coupon={dialog.coupon}
          onClose={close}
          onSaved={(coupon) => {
            close();
            notify(`${coupon.name} was saved`);
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteCouponDialog
          coupon={dialog.coupon}
          onClose={close}
          onDeleted={(coupon) => {
            close();
            notify(`${coupon.name} was deleted`);
          }}
        />
      )}
      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
