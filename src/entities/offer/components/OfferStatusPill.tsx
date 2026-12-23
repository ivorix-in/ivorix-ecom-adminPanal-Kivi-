import { StatusPill } from '@/shared/core-components';
import { offerStatusMeta } from '../model/status';
import type { OfferStatus } from '../model/types';

export function OfferStatusPill({ status }: { status: OfferStatus }) {
  const { label, tone } = offerStatusMeta[status];
  return <StatusPill tone={tone} label={label} dot={false} />;
}
