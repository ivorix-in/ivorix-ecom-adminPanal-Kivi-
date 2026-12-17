import { StatusPill } from '@/shared/core-components';
import { brandStatusMeta } from '../model/status';
import type { BrandStatus } from '../model/types';

export function BrandStatusPill({ status }: { status: BrandStatus }) {
  const { label, tone } = brandStatusMeta[status];
  return <StatusPill tone={tone} label={label} dot={false} />;
}
