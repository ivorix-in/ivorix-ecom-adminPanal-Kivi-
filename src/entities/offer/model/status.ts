import type { PillTone } from '@/shared/core-components';
import type { OfferDto, OfferStatus } from './types';

export const offerStatuses: OfferStatus[] = ['ACTIVE', 'SCHEDULED', 'INACTIVE', 'EXPIRED'];

export const offerStatusMeta: Record<OfferStatus, { label: string; tone: PillTone }> = {
  ACTIVE: { label: 'Active', tone: 'success' },
  SCHEDULED: { label: 'Scheduled', tone: 'accent' },
  INACTIVE: { label: 'Inactive', tone: 'neutral' },
  EXPIRED: { label: 'Expired', tone: 'warning' },
};

/** An expired enabled offer can still be disabled. A past schedule must be edited before enabling. */
export const canToggleOffer = (offer: OfferDto): boolean =>
  offer.isEnabled || new Date(offer.endsAt).getTime() > Date.now();

export const canDeleteOffer = (offer: OfferDto): boolean =>
  offer.status === 'INACTIVE' || offer.status === 'EXPIRED';
