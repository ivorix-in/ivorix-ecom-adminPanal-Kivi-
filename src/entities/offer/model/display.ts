import type { OfferDiscount, OfferScope } from './types';

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function formatOfferDiscount(discount: OfferDiscount): string {
  if (discount.type === 'PERCENTAGE') return `${discount.percent}%`;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: discount.value.currency,
  }).format(discount.value.amount / 100);
}

export function formatOfferScope(scope: OfferScope): string {
  if (scope.type === 'ALL') return 'All products';
  const noun = scope.type === 'BRANDS' ? 'brand' : 'category';
  const plural = scope.type === 'BRANDS' ? 'brands' : 'categories';
  return `${scope.ids.length} ${scope.ids.length === 1 ? noun : plural}`;
}

export const formatOfferDate = (iso: string): string => dateTime.format(new Date(iso));
