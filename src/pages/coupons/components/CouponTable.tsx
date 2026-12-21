import { Link } from 'react-router';
import {
  canToggleCoupon,
  formatCouponDate,
  formatCouponDiscount,
  formatCouponScope,
  formatCouponUsage,
  CouponStatusPill,
  type CouponDto,
} from '@/entities/coupon';
import { useCan } from '@/entities/session';
import { DataTable, Icon, Switch, type Column } from '@/shared/core-components';
import { CouponRowActions, type RowAction } from './CouponRowActions';

export function CouponTable({
  coupons,
  busyId,
  onAction,
  onToggleEnabled,
}: {
  coupons: CouponDto[];
  busyId: string | null;
  onAction: (action: RowAction, coupon: CouponDto) => void;
  onToggleEnabled: (coupon: CouponDto) => void;
}) {
  const canPublish = useCan('coupons:publish');
  const columns: Column<CouponDto>[] = [
    {
      header: 'Coupon',
      rowHeader: true,
      cell: (coupon) => (
        <div className="flex min-h-12 items-center gap-3">
          <span className="grid size-11 flex-none place-items-center rounded-xl bg-accent text-accent-foreground">
            <Icon name="tag" size={21} />
          </span>
          <div className="min-w-0">
            <Link
              to={`/coupons/${coupon.id}`}
              className="block text-[15px] font-semibold hover:text-primary hover:underline"
            >
              {coupon.name}
            </Link>
            {coupon.description && (
              <p
                title={coupon.description}
                className="line-clamp-1 max-w-56 text-[13px] text-muted-foreground"
              >
                {coupon.description}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      header: 'Code',
      cell: (coupon) => (
        <span className="font-mono text-sm font-semibold break-all">{coupon.code}</span>
      ),
    },
    {
      header: 'Discount',
      cell: (coupon) => (
        <span className="font-semibold whitespace-nowrap">
          {formatCouponDiscount(coupon.discount)}
        </span>
      ),
    },
    { header: 'Applies to', hideBelow: 'md', cell: (coupon) => formatCouponScope(coupon.scope) },
    {
      header: 'Usage',
      cell: (coupon) => (
        <div className="flex flex-col gap-1 whitespace-nowrap">
          <span>{formatCouponUsage(coupon)}</span>
          {coupon.reservedCount > 0 && (
            <span className="text-xs text-muted-foreground">{coupon.reservedCount} reserved</span>
          )}
        </div>
      ),
    },
    {
      header: 'Status',
      cell: (coupon) => (
        <div className="flex items-center gap-2">
          {canPublish && canToggleCoupon(coupon) && (
            <Switch
              checked={coupon.isEnabled}
              label={`${coupon.name} is enabled`}
              onToggle={() => {
                if (busyId === null) onToggleEnabled(coupon);
              }}
            />
          )}
          <CouponStatusPill status={coupon.status} />
        </div>
      ),
    },
    {
      header: 'Starts',
      hideBelow: 'lg',
      cell: (coupon) => (
        <span className="whitespace-nowrap">{formatCouponDate(coupon.startsAt)}</span>
      ),
    },
    {
      header: 'Ends',
      hideBelow: 'sm',
      cell: (coupon) => (
        <span className="whitespace-nowrap">{formatCouponDate(coupon.endsAt)}</span>
      ),
    },
    {
      header: 'Actions',
      cell: (coupon) => (
        <CouponRowActions coupon={coupon} busy={busyId !== null} onAction={onAction} />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={coupons}
      getRowKey={(coupon) => coupon.id}
      className="min-w-[680px] md:min-w-[850px] lg:min-w-[1220px]"
    />
  );
}
