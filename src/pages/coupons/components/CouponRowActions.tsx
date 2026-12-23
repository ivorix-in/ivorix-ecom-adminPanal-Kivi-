import { canDeleteCoupon, type CouponDto } from '@/entities/coupon';
import { useCan } from '@/entities/session';
import { Menu, type MenuItem } from '@/shared/core-components';

export type RowAction = 'view' | 'edit' | 'delete';

export function CouponRowActions({
  coupon,
  busy,
  onAction,
}: {
  coupon: CouponDto;
  busy: boolean;
  onAction: (action: RowAction, coupon: CouponDto) => void;
}) {
  const canEdit = useCan('coupons:update');
  const canDelete = useCan('coupons:delete');
  const items: MenuItem[] = [
    {
      label: 'View details',
      icon: 'info',
      onSelect: () => {
        onAction('view', coupon);
      },
    },
  ];
  if (canEdit)
    items.push({
      label: 'Edit',
      icon: 'pencil',
      onSelect: () => {
        onAction('edit', coupon);
      },
    });
  if (canDelete && canDeleteCoupon(coupon)) {
    items.push({
      label: 'Delete',
      icon: 'trash',
      danger: true,
      onSelect: () => {
        onAction('delete', coupon);
      },
    });
  }

  return <Menu iconOnly disabled={busy} label={`Actions for ${coupon.name}`} items={items} />;
}
