import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { getAdminAdmins, getAdminAdminsById } from '@/shared/api';
import type { AdminListQuery } from '../model/types';

export const adminKeys = {
  all: ['admins'] as const,
  lists: () => [...adminKeys.all, 'list'] as const,
  list: (query: AdminListQuery) => [...adminKeys.lists(), query] as const,
  details: () => [...adminKeys.all, 'detail'] as const,
  detail: (id: string) => [...adminKeys.details(), id] as const,
};

/** One page of staff accounts; the previous page stays on screen while the next one loads. */
export function useAdminsQuery(query: AdminListQuery) {
  return useQuery({
    queryKey: adminKeys.list(query),
    queryFn: () => getAdminAdmins({ query }),
    placeholderData: keepPreviousData,
  });
}

export function useAdminQuery(id: string) {
  return useQuery({
    queryKey: adminKeys.detail(id),
    queryFn: () => getAdminAdminsById({ path: { id } }),
  });
}
