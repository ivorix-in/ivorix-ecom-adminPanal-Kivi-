import type { PillTone } from '@/shared/core-components';
import type { CouponDto, CouponStatus } from './types';

export const couponStatuses: CouponStatus[] = ['ACTIVE', 'SCHEDULED', 'INACTIVE', 'EXPIRED'];

export const couponStatusMeta: Record<CouponStatus, { label: string; tone: PillTone }> = {
  ACTIVE: { label: 'Active', tone: 'success' },
  SCHEDULED: { label: 'Scheduled', tone: 'accent' },
  INACTIVE: { label: 'Inactive', tone: 'neutral' },
  EXPIRED: { label: 'Expired', tone: 'warning' },
};

/** An enabled coupon can always be disabled, even if its schedule or usage is exhausted. */
export const canToggleCoupon = (coupon: CouponDto): boolean =>
  coupon.isEnabled ||
  (new Date(coupon.endsAt).getTime() > Date.now() && coupon.remainingUses !== 0);

export const canDeleteCoupon = (coupon: CouponDto): boolean =>
  (coupon.status === 'INACTIVE' || coupon.status === 'EXPIRED') && coupon.reservedCount === 0;
