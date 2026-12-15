import { api, unwrap } from '@/shared/api';
import type { HealthDto } from '../model/types';

export async function fetchHealth(): Promise<HealthDto> {
  const body = await unwrap(api.GET('/store/health'));
  return body.data;
}
