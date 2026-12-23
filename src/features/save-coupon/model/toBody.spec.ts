import { describe, expect, it } from 'vitest';
import type { CouponDto } from '@/entities/coupon';
import { CouponFormSchema } from './schema';
import { toCreateBody, toFormValues, toUpdateBody } from './toBody';

const coupon: CouponDto = {
  id: 'c1',
  name: 'Weekend Sale',
  code: 'WEEKEND20',
  minimumSubtotal: { amount: 100009, currency: 'INR' },
  maxDiscount: { amount: 50000, currency: 'INR' },
  totalUsageLimit: 100,
  perCustomerLimit: 2,
  redeemedCount: 12,
  reservedCount: 1,
  remainingUses: 87,
  description: 'Save more',
  discount: { type: 'FIXED_AMOUNT', value: { amount: 10001, currency: 'INR' } },
  scope: { type: 'CATEGORIES', ids: ['000000000000000000000001'] },
  startsAt: '2030-01-01T12:30:40.100Z',
  endsAt: '2030-01-02T12:30:00.000Z',
  isEnabled: false,
  status: 'INACTIVE',
  version: 3,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-01T00:00:00.000Z',
};

describe('coupon form mapping', () => {
  it('converts fixed money without rounding fractional minor units', () => {
    const values = toFormValues(coupon);
    expect(values.discountValue).toBe('100.01');
    expect(toCreateBody(values)).toMatchObject({
      discount: coupon.discount,
      code: coupon.code,
      minimumSubtotal: coupon.minimumSubtotal,
      maxDiscount: coupon.maxDiscount,
      totalUsageLimit: coupon.totalUsageLimit,
      perCustomerLimit: coupon.perCustomerLimit,
      scope: coupon.scope,
      startsAt: coupon.startsAt,
      endsAt: coupon.endsAt,
    });
  });

  it('omits blank restrictions for creation and explicitly clears them on update', () => {
    const values = {
      ...toFormValues(coupon),
      code: 'CHANGED',
      minimumSubtotal: '',
      maxDiscount: '',
      totalUsageLimit: '',
      perCustomerLimit: '',
    };
    const created = toCreateBody(values);
    expect(created).not.toHaveProperty('minimumSubtotal');
    expect(created).not.toHaveProperty('maxDiscount');
    expect(created).not.toHaveProperty('totalUsageLimit');
    expect(created).not.toHaveProperty('perCustomerLimit');
    expect(toUpdateBody(values, coupon)).toEqual({
      minimumSubtotal: null,
      maxDiscount: null,
      totalUsageLimit: null,
      perCustomerLimit: null,
    });
  });

  it('keeps all monetary currencies in sync when changing currency', () => {
    expect(toUpdateBody({ ...toFormValues(coupon), currency: 'USD' }, coupon)).toEqual({
      discount: { type: 'FIXED_AMOUNT', value: { amount: 10001, currency: 'USD' } },
      minimumSubtotal: { amount: 100009, currency: 'USD' },
      maxDiscount: { amount: 50000, currency: 'USD' },
    });
    const percentCoupon: CouponDto = {
      ...coupon,
      discount: { type: 'PERCENTAGE', percent: 20 },
      minimumSubtotal: { amount: 100009, currency: 'USD' },
      maxDiscount: { amount: 50000, currency: 'USD' },
    };
    expect(toFormValues(percentCoupon).currency).toBe('USD');
    expect(toUpdateBody(toFormValues(percentCoupon), percentCoupon)).toEqual({});
  });

  it('only sends changed fields and clears an emptied description', () => {
    const values = toFormValues(coupon);
    expect(toUpdateBody({ ...values, name: 'New name', description: '' }, coupon)).toEqual({
      name: 'New name',
      description: null,
    });
    expect(toUpdateBody({ ...values, scopeType: 'ALL', targetIds: [] }, coupon)).toEqual({
      scope: { type: 'ALL' },
    });
  });

  it('validates the discount, selected targets and schedule', () => {
    const values = toFormValues(coupon);
    expect(CouponFormSchema.safeParse(values).success).toBe(true);
    expect(
      CouponFormSchema.safeParse({ ...values, discountType: 'PERCENTAGE', discountValue: '1e-7' })
        .success,
    ).toBe(true);
    expect(
      CouponFormSchema.safeParse({ ...values, discountType: 'PERCENTAGE', discountValue: '101' })
        .success,
    ).toBe(false);
    expect(CouponFormSchema.safeParse({ ...values, targetIds: [] }).success).toBe(false);
    expect(CouponFormSchema.safeParse({ ...values, endsAt: values.startsAt }).success).toBe(false);
  });

  it('normalizes the code and validates optional coupon restrictions', () => {
    const values = toFormValues(coupon);
    expect(CouponFormSchema.parse({ ...values, code: ' welcome-20 ' }).code).toBe('WELCOME-20');
    for (const invalid of [
      { code: 'WELCOME--20' },
      { minimumSubtotal: '0' },
      { maxDiscount: '1.001' },
      { totalUsageLimit: '1.5' },
      { totalUsageLimit: '9007199254740992' },
      { perCustomerLimit: '101' },
      { currency: 'ZZ' },
    ]) {
      expect(CouponFormSchema.safeParse({ ...values, ...invalid }).success).toBe(false);
    }
    expect(
      CouponFormSchema.safeParse({ ...values, totalUsageLimit: '', perCustomerLimit: '2' }).success,
    ).toBe(true);
  });
});
