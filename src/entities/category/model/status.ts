import type { PillTone } from '@/shared/core-components';

/** How the active flag is named and coloured everywhere in the panel. */
export const categoryStateMeta: Record<'active' | 'inactive', { label: string; tone: PillTone }> = {
  active: { label: 'Active', tone: 'success' },
  inactive: { label: 'Inactive', tone: 'neutral' },
};
