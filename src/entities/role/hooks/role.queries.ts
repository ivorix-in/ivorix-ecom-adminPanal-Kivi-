import { useQuery } from '@tanstack/react-query';
import { getAdminRoles, getAdminRolesById } from '@/shared/api';

export const roleKeys = {
  all: ['roles'] as const,
  list: () => [...roleKeys.all, 'list'] as const,
  details: () => [...roleKeys.all, 'detail'] as const,
  detail: (id: string) => [...roleKeys.details(), id] as const,
};

/** Every role, built-in first. A shop has a handful, so there are no pages. */
export function useRolesQuery() {
  return useQuery({ queryKey: roleKeys.list(), queryFn: getAdminRoles });
}

export function useRoleQuery(id: string) {
  return useQuery({
    queryKey: roleKeys.detail(id),
    queryFn: () => getAdminRolesById({ path: { id } }),
  });
}
