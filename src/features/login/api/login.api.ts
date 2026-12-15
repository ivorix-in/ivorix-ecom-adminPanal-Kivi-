import { api, unwrap } from '@/shared/api';
import type { LoginInput } from '../model/schema';

export async function login(input: LoginInput) {
  const body = await unwrap(api.POST('/admin/auth/login', { body: input }));
  return body.data;
}
