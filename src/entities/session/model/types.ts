import type { components } from '@/shared/api';

export type AdminDto = components['schemas']['AdminDto'];
export type AdminRole = components['schemas']['AdminRole'];
export type Permission = components['schemas']['Permission'];
export type AuthSessionDto = components['schemas']['AuthSessionDto'];

/** unknown = still checking the refresh cookie at startup. */
export type SessionState =
  | { status: 'unknown'; admin: null }
  | { status: 'anonymous'; admin: null }
  | { status: 'authenticated'; admin: AdminDto };
