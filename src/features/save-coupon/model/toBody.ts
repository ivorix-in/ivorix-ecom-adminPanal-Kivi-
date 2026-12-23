import type { CouponDto } from '@/entities/coupon';
import type { components } from '@/shared/api';
import { formatMinorUnits, parseMinorUnits, toLocalDateTime } from '@/shared/lib';
import type { CouponFormValues } from './schema';

type CreateBody = components['schemas']['CreateCouponInput'];
type UpdateBody = components['schemas']['UpdateCouponInput'];

type Money = NonNullable<CreateBody['minimumSubtotal']>;

export function toFormValues(coupon?: CouponDto): CouponFormValues {
  const now = new Date();
  now.setSeconds(0, 0);
  const discount = coupon?.discount;
  const scope = coupon?.scope;
  return {
    name: coupon?.name ?? '',
    code: coupon?.code ?? '',
    description: coupon?.description ?? '',
    discountType: discount?.type ?? 'PERCENTAGE',
    discountValue:
      discount?.type === 'PERCENTAGE'
        ? String(discount.percent)
        : discount
          ? formatMinorUnits(discount.value.amount)
          : '',
    currency:
      discount?.type === 'FIXED_AMOUNT'
        ? discount.value.currency
        : (coupon?.minimumSubtotal?.currency ?? coupon?.maxDiscount?.currency ?? 'INR'),
    scopeType: scope?.type ?? 'ALL',
    targetIds: scope && scope.type !== 'ALL' ? [...scope.ids] : [],
    minimumSubtotal: coupon?.minimumSubtotal ? formatMinorUnits(coupon.minimumSubtotal.amount) : '',
    maxDiscount: coupon?.maxDiscount ? formatMinorUnits(coupon.maxDiscount.amount) : '',
    totalUsageLimit: String(coupon?.totalUsageLimit ?? ''),
    perCustomerLimit: String(coupon?.perCustomerLimit ?? ''),
    startsAt: toLocalDateTime(coupon ? new Date(coupon.startsAt) : now),
    endsAt: toLocalDateTime(
      coupon ? new Date(coupon.endsAt) : new Date(now.getTime() + 86_400_000),
    ),
  };
}

function toMoney(value: string, currency: string): Money {
  const amount = parseMinorUnits(value);
  if (amount === undefined) throw new Error('Invalid monetary amount');
  return { amount, currency };
}

function toDiscount(values: CouponFormValues): CreateBody['discount'] {
  if (values.discountType === 'PERCENTAGE')
    return { type: 'PERCENTAGE', percent: Number(values.discountValue) };
  return { type: 'FIXED_AMOUNT', value: toMoney(values.discountValue, values.currency) };
}

function toScope(values: CouponFormValues): CreateBody['scope'] {
  return values.scopeType === 'ALL'
    ? { type: 'ALL' }
    : { type: values.scopeType, ids: values.targetIds };
}

export function toCreateBody(values: CouponFormValues): CreateBody {
  return {
    name: values.name,
    code: values.code,
    ...(values.description && { description: values.description }),
    discount: toDiscount(values),
    scope: toScope(values),
    ...(values.minimumSubtotal && {
      minimumSubtotal: toMoney(values.minimumSubtotal, values.currency),
    }),
    ...(values.maxDiscount && { maxDiscount: toMoney(values.maxDiscount, values.currency) }),
    ...(values.totalUsageLimit && { totalUsageLimit: Number(values.totalUsageLimit) }),
    ...(values.perCustomerLimit && { perCustomerLimit: Number(values.perCustomerLimit) }),
    startsAt: new Date(values.startsAt).toISOString(),
    endsAt: new Date(values.endsAt).toISOString(),
  };
}

/** Send changed fields only, so editing the name preserves the saved schedule and catalog targets. */
export function toUpdateBody(values: CouponFormValues, coupon: CouponDto): UpdateBody {
  const initial = toFormValues(coupon);
  const discountChanged =
    values.discountType !== initial.discountType ||
    values.discountValue !== initial.discountValue ||
    (values.discountType === 'FIXED_AMOUNT' && values.currency !== initial.currency);
  const scopeChanged =
    values.scopeType !== initial.scopeType ||
    JSON.stringify(values.targetIds) !== JSON.stringify(initial.targetIds);
  const currencyChanged = values.currency !== initial.currency;
  const minimumChanged =
    values.minimumSubtotal !== initial.minimumSubtotal ||
    (values.minimumSubtotal !== '' && currencyChanged);
  const maxChanged =
    values.maxDiscount !== initial.maxDiscount || (values.maxDiscount !== '' && currencyChanged);
  return {
    ...(values.name !== initial.name && { name: values.name }),
    ...(values.description !== initial.description && { description: values.description || null }),
    ...(discountChanged && { discount: toDiscount(values) }),
    ...(scopeChanged && { scope: toScope(values) }),
    ...(minimumChanged && {
      minimumSubtotal: values.minimumSubtotal
        ? toMoney(values.minimumSubtotal, values.currency)
        : null,
    }),
    ...(maxChanged && {
      maxDiscount: values.maxDiscount ? toMoney(values.maxDiscount, values.currency) : null,
    }),
    ...(values.totalUsageLimit !== initial.totalUsageLimit && {
      totalUsageLimit: values.totalUsageLimit ? Number(values.totalUsageLimit) : null,
    }),
    ...(values.perCustomerLimit !== initial.perCustomerLimit && {
      perCustomerLimit: values.perCustomerLimit ? Number(values.perCustomerLimit) : null,
    }),
    ...(values.startsAt !== initial.startsAt && {
      startsAt: new Date(values.startsAt).toISOString(),
    }),
    ...(values.endsAt !== initial.endsAt && { endsAt: new Date(values.endsAt).toISOString() }),
  };
}
