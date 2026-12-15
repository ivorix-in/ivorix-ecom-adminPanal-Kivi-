import { api, unwrap } from '@/shared/api';
import type { AuthSessionDto } from '../model/types';

/** Exchanges the httpOnly refresh cookie for a new access token. */
export async function refreshSession(): Promise<AuthSessionDto> {
  const body = await unwrap(api.POST('/admin/auth/refresh'));
  return body.data;
}
