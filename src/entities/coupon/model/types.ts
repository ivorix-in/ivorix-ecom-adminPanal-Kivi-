import type { components, paths } from '@/shared/api';

export type CouponDto = components['schemas']['CouponDto'];
export type CouponStatus = CouponDto['status'];
export type CouponSummary = components['schemas']['CouponSummaryDto'];
export type CouponDiscount = CouponDto['discount'];
export type CouponScope = CouponDto['scope'];
export type CouponListQuery = NonNullable<paths['/admin/coupons']['get']['parameters']['query']>;
