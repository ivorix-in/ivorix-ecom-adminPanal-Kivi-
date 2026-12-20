import { StatusPill } from '@/shared/core-components';
import type { AdminAccountDto } from '../model/types';

export function AdminStatusPill({ account }: { account: AdminAccountDto }) {
  if (!account.isActive) return <StatusPill tone="neutral" label="Inactive" />;
  if (account.mustChangePassword) return <StatusPill tone="warning" label="Temporary password" />;
  return <StatusPill tone="success" label="Active" />;
}
