import { describe, expect, it } from 'vitest';
import type { OfferDto } from '@/entities/offer';
import { parseMinorUnits } from '@/shared/lib';
import { OfferFormSchema } from './schema';
import { toCreateBody, toFormValues, toUpdateBody } from './toBody';

const offer: OfferDto = {
  id: 'o1',
  name: 'Weekend Sale',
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

describe('offer form mapping', () => {
  it('converts fixed money without rounding fractional minor units', () => {
    expect(parseMinorUnits('100.01')).toBe(10001);
    expect(parseMinorUnits('0.1')).toBe(10);
    for (const value of ['0', '-1', '1.001', '1e2', '99999999999999999999'])
      expect(parseMinorUnits(value)).toBeUndefined();
    const values = toFormValues(offer);
    expect(values.discountValue).toBe('100.01');
    expect(toCreateBody(values)).toMatchObject({
      discount: offer.discount,
      scope: offer.scope,
      startsAt: offer.startsAt,
      endsAt: offer.endsAt,
    });
  });

  it('only sends changed fields and clears an emptied description', () => {
    const values = toFormValues(offer);
    expect(toUpdateBody({ ...values, name: 'New name', description: '' }, offer)).toEqual({
      name: 'New name',
      description: null,
    });
    expect(toUpdateBody({ ...values, scopeType: 'ALL', targetIds: [] }, offer)).toEqual({
      scope: { type: 'ALL' },
    });
  });

  it('validates the discount, selected targets and schedule', () => {
    const values = toFormValues(offer);
    expect(OfferFormSchema.safeParse(values).success).toBe(true);
    expect(
      OfferFormSchema.safeParse({ ...values, discountType: 'PERCENTAGE', discountValue: '1e-7' })
        .success,
    ).toBe(true);
    expect(
      OfferFormSchema.safeParse({ ...values, discountType: 'PERCENTAGE', discountValue: '101' })
        .success,
    ).toBe(false);
    expect(OfferFormSchema.safeParse({ ...values, targetIds: [] }).success).toBe(false);
    expect(OfferFormSchema.safeParse({ ...values, endsAt: values.startsAt }).success).toBe(false);
  });
});
