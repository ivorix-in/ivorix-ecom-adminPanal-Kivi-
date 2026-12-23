import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  canDeleteCoupon,
  canToggleCoupon,
  formatCouponDiscount,
  couponStatusMeta,
  useCouponQuery,
  type CouponDto,
} from '@/entities/coupon';
import { Can } from '@/entities/session';
import { useCouponStatusActions } from '@/features/change-coupon-status';
import { DeleteCouponDialog } from '@/features/delete-coupon';
import { CouponFormDrawer } from '@/features/save-coupon';
import { ApiError, problemText } from '@/shared/api';
import {
  Alert,
  Breadcrumb,
  Button,
  Icon,
  PageHeader,
  Panel,
  PanelHeader,
  SkeletonRows,
  StatusScreen,
  ToastStack,
} from '@/shared/core-components';
import { useToasts } from '@/shared/lib';
import { CouponFacts } from './components/CouponFacts';
import { CouponOverview } from './components/CouponOverview';

interface Dialog {
  kind: 'edit' | 'delete';
  coupon: CouponDto;
}

export function CouponDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const coupon = useCouponQuery(id);
  const actions = useCouponStatusActions();
  const { toasts, notify, dismiss } = useToasts();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  if (coupon.isPending)
    return (
      <Panel>
        <SkeletonRows rows={5} />
      </Panel>
    );
  if (coupon.isError) {
    if (coupon.error instanceof ApiError && coupon.error.status === 404) {
      return (
        <StatusScreen
          icon="tag"
          code="404"
          title="Coupon not found"
          description="It may have been deleted, or the link is old."
        >
          <Button asChild variant="brand" size="pill">
            <Link to="/coupons">Back to coupons</Link>
          </Button>
        </StatusScreen>
      );
    }
    return (
      <Panel>
        <div className="flex flex-col items-start gap-3">
          <Alert tone="danger" title="Could not load the coupon">
            {problemText(coupon.error)}
          </Alert>
          <Button
            variant="surface"
            size="pill"
            onClick={() => {
              void coupon.refetch();
            }}
          >
            Try again
          </Button>
        </div>
      </Panel>
    );
  }

  const current = coupon.data;
  const busy = actions.activate.isPending || actions.deactivate.isPending;
  const close = () => {
    setDialog(null);
  };
  const toggleEnabled = () => {
    setProblem(null);
    const action = current.isEnabled ? actions.deactivate : actions.activate;
    action.mutate(current.id, {
      onSuccess: (updated) => {
        notify(`${updated.name} is now ${couponStatusMeta[updated.status].label.toLowerCase()}`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
    });
  };

  return (
    <>
      <Breadcrumb items={[{ label: 'Coupons', to: '/coupons' }, { label: current.name }]} />
      <PageHeader
        title={current.name}
        description={`${formatCouponDiscount(current.discount)} discount · ${couponStatusMeta[current.status].label}`}
      >
        <Can permission="coupons:update">
          <Button
            variant="surface"
            size="pill"
            disabled={busy}
            onClick={() => {
              setDialog({ kind: 'edit', coupon: current });
            }}
          >
            <Icon name="pencil" size={18} />
            Edit
          </Button>
        </Can>
        <Can permission="coupons:publish">
          {canToggleCoupon(current) && (
            <Button
              variant={current.isEnabled ? 'warning' : 'success'}
              size="pill"
              loading={busy}
              onClick={toggleEnabled}
            >
              <Icon name={current.isEnabled ? 'eyeOff' : 'check'} size={18} />
              {current.isEnabled ? 'Deactivate' : 'Activate'}
            </Button>
          )}
        </Can>
        <Can permission="coupons:delete">
          {canDeleteCoupon(current) && (
            <Button
              variant="danger"
              size="pill"
              disabled={busy}
              onClick={() => {
                setDialog({ kind: 'delete', coupon: current });
              }}
            >
              <Icon name="trash" size={18} />
              Delete
            </Button>
          )}
        </Can>
      </PageHeader>
      {problem && (
        <Alert tone="danger" title="That change did not go through">
          {problem}
        </Alert>
      )}
      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex-[2_1_420px]">
          <CouponOverview coupon={current} />
        </Panel>
        <Panel className="flex-[1_1_320px]">
          <div className="mb-4">
            <PanelHeader title="Details" />
          </div>
          <CouponFacts coupon={current} />
        </Panel>
      </div>
      {dialog?.kind === 'edit' && (
        <CouponFormDrawer
          coupon={dialog.coupon}
          onClose={close}
          onSaved={(saved) => {
            close();
            notify(`${saved.name} was saved`);
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteCouponDialog
          coupon={dialog.coupon}
          onClose={close}
          onDeleted={(deleted) => {
            void navigate('/coupons', {
              replace: true,
              state: { notice: `${deleted.name} was deleted` },
            });
          }}
        />
      )}
      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
