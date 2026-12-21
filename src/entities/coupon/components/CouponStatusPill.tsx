import { StatusPill } from '@/shared/core-components';
import { couponStatusMeta } from '../model/status';
import type { CouponStatus } from '../model/types';

export function CouponStatusPill({ status }: { status: CouponStatus }) {
  const { label, tone } = couponStatusMeta[status];
  return <StatusPill tone={tone} label={label} dot={false} />;
}
