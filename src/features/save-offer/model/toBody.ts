import type { OfferDto } from '@/entities/offer';
import type { components } from '@/shared/api';
import { toIso } from '@/shared/lib';
import { parseMinorUnits, type OfferFormValues } from './schema';

type CreateBody = components['schemas']['CreateOfferInput'];
type UpdateBody = components['schemas']['UpdateOfferInput'];

const pad = (value: number): string => String(value).padStart(2, '0');

/** The form displays local time. Preserve seconds and milliseconds when editing an existing offer. */
export function toLocalDateTime(date: Date): string {
  const minutes = `${toIso(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const seconds = date.getSeconds();
  const millis = date.getMilliseconds();
  if (millis)
    return `${minutes}:${pad(seconds)}.${String(millis).padStart(3, '0').replace(/0+$/, '')}`;
  return seconds ? `${minutes}:${pad(seconds)}` : minutes;
}

export function toFormValues(offer?: OfferDto): OfferFormValues {
  const now = new Date();
  now.setSeconds(0, 0);
  const discount = offer?.discount;
  const scope = offer?.scope;
  return {
    name: offer?.name ?? '',
    description: offer?.description ?? '',
    discountType: discount?.type ?? 'PERCENTAGE',
    discountValue:
      discount?.type === 'PERCENTAGE'
        ? String(discount.percent)
        : discount
          ? formatMinorUnits(discount.value.amount)
          : '',
    currency: discount?.type === 'FIXED_AMOUNT' ? discount.value.currency : 'INR',
    scopeType: scope?.type ?? 'ALL',
    targetIds: scope && scope.type !== 'ALL' ? [...scope.ids] : [],
    startsAt: toLocalDateTime(offer ? new Date(offer.startsAt) : now),
    endsAt: toLocalDateTime(offer ? new Date(offer.endsAt) : new Date(now.getTime() + 86_400_000)),
  };
}

function formatMinorUnits(amount: number): string {
  const digits = String(amount).padStart(3, '0');
  return `${digits.slice(0, -2)}.${digits.slice(-2)}`;
}

function toDiscount(values: OfferFormValues): CreateBody['discount'] {
  if (values.discountType === 'PERCENTAGE')
    return { type: 'PERCENTAGE', percent: Number(values.discountValue) };
  const amount = parseMinorUnits(values.discountValue);
  // The resolver checks this before submitting, but the mapper also protects direct callers.
  if (amount === undefined) throw new Error('Invalid fixed discount');
  return { type: 'FIXED_AMOUNT', value: { amount, currency: values.currency } };
}

function toScope(values: OfferFormValues): CreateBody['scope'] {
  return values.scopeType === 'ALL'
    ? { type: 'ALL' }
    : { type: values.scopeType, ids: values.targetIds };
}

export function toCreateBody(values: OfferFormValues): CreateBody {
  return {
    name: values.name,
    ...(values.description && { description: values.description }),
    discount: toDiscount(values),
    scope: toScope(values),
    startsAt: new Date(values.startsAt).toISOString(),
    endsAt: new Date(values.endsAt).toISOString(),
  };
}

/** Send changed fields only, so editing the name preserves the saved schedule and catalog targets. */
export function toUpdateBody(values: OfferFormValues, offer: OfferDto): UpdateBody {
  const initial = toFormValues(offer);
  const discountChanged =
    values.discountType !== initial.discountType ||
    values.discountValue !== initial.discountValue ||
    (values.discountType === 'FIXED_AMOUNT' && values.currency !== initial.currency);
  const scopeChanged =
    values.scopeType !== initial.scopeType ||
    JSON.stringify(values.targetIds) !== JSON.stringify(initial.targetIds);
  return {
    ...(values.name !== initial.name && { name: values.name }),
    ...(values.description !== initial.description && { description: values.description || null }),
    ...(discountChanged && { discount: toDiscount(values) }),
    ...(scopeChanged && { scope: toScope(values) }),
    ...(values.startsAt !== initial.startsAt && {
      startsAt: new Date(values.startsAt).toISOString(),
    }),
    ...(values.endsAt !== initial.endsAt && { endsAt: new Date(values.endsAt).toISOString() }),
  };
}
