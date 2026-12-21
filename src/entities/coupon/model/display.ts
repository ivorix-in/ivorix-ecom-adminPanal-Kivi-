import { formatMoney } from '@/shared/lib';
import type { CouponDiscount, CouponDto, CouponScope } from './types';

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function formatCouponDiscount(discount: CouponDiscount): string {
  if (discount.type === 'PERCENTAGE') return `${discount.percent}%`;
  return formatMoney(discount.value);
}

export function formatCouponScope(scope: CouponScope): string {
  if (scope.type === 'ALL') return 'All products';
  const noun = scope.type === 'BRANDS' ? 'brand' : 'category';
  const plural = scope.type === 'BRANDS' ? 'brands' : 'categories';
  return `${scope.ids.length} ${scope.ids.length === 1 ? noun : plural}`;
}

export const formatCouponDate = (iso: string): string => dateTime.format(new Date(iso));

export function formatCouponUsage(coupon: CouponDto): string {
  return `${coupon.redeemedCount} / ${coupon.totalUsageLimit ?? 'Unlimited'}`;
}
