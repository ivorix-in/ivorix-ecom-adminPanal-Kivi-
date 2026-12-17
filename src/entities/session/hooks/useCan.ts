import { useSession } from '../model/session.store';
import type { Permission } from '../model/types';

/** True when the signed-in admin holds the permission. The API checks it again on every call. */
export function useCan(permission: Permission): boolean {
  const { admin } = useSession();
  return admin?.permissions.includes(permission) ?? false;
}
