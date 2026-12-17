import type { ReactNode } from 'react';
import { useCan } from '../hooks/useCan';
import type { Permission } from '../model/types';

/** Shows its children only to admins who hold the permission, e.g. to hide write actions. */
export function Can({ permission, children }: { permission: Permission; children: ReactNode }) {
  return useCan(permission) ? children : null;
}
