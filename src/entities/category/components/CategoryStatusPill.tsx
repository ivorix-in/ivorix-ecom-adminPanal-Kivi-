import { StatusPill } from '@/shared/core-components';
import { categoryStateMeta } from '../model/status';

export function CategoryStatusPill({ isActive }: { isActive: boolean }) {
  const { label, tone } = categoryStateMeta[isActive ? 'active' : 'inactive'];
  return <StatusPill tone={tone} label={label} dot={false} />;
}
