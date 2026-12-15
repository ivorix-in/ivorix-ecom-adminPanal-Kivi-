import { useQuery } from '@tanstack/react-query';
import { getStoreHealth } from '@/shared/api';

export const systemKeys = {
  all: ['system'] as const,
  health: () => [...systemKeys.all, 'health'] as const,
};

export function useHealthQuery() {
  return useQuery({ queryKey: systemKeys.health(), queryFn: getStoreHealth });
}
