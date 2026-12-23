import type { components, paths } from '@/shared/api';

export type OfferDto = components['schemas']['OfferDto'];
export type OfferStatus = components['schemas']['OfferStatus'];
export type OfferSummary = components['schemas']['OfferSummaryDto'];
export type OfferDiscount = components['schemas']['OfferDiscount'];
export type OfferScope = components['schemas']['OfferScope'];
export type OfferListQuery = NonNullable<paths['/admin/offers']['get']['parameters']['query']>;
