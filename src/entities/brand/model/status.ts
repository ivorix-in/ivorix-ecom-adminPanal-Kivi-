import type { PillTone } from '@/shared/core-components';
import type { BrandStatus } from './types';

export const brandStatuses: BrandStatus[] = ['LISTED', 'UNLISTED', 'BLOCKED'];

/** How each status is named and coloured everywhere in the panel. */
export const brandStatusMeta: Record<BrandStatus, { label: string; tone: PillTone }> = {
  LISTED: { label: 'Listed', tone: 'success' },
  UNLISTED: { label: 'Unlisted', tone: 'neutral' },
  BLOCKED: { label: 'Blocked', tone: 'danger' },
};
