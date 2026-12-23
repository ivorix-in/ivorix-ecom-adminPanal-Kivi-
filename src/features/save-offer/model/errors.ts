import { ApiError, problemText } from '@/shared/api';
import type { OfferFormValues } from './schema';

const fields: Record<string, keyof OfferFormValues> = {
  name: 'name',
  description: 'description',
  startsAt: 'startsAt',
  endsAt: 'endsAt',
  'discount.type': 'discountType',
  'discount.percent': 'discountValue',
  'discount.value.amount': 'discountValue',
  'discount.value.currency': 'currency',
  'scope.type': 'scopeType',
  'scope.ids': 'targetIds',
};

/** Map the nested API contract onto the simpler form fields. */
export function applyOfferErrors(
  failure: Error,
  setError: (field: keyof OfferFormValues, error: { message: string }) => void,
): string | undefined {
  if (!(failure instanceof ApiError)) return problemText(failure);
  let placed = false;
  let other: string | undefined;
  for (const detail of failure.details) {
    const path = detail.path.replace(/^body\./, '');
    const key = Object.keys(fields).find((name) => path === name || path.startsWith(`${name}.`));
    const field = key ? fields[key] : undefined;
    if (field) {
      setError(field, { message: detail.message });
      placed = true;
    } else other ??= detail.message;
  }
  return other ?? (placed ? undefined : failure.message);
}
