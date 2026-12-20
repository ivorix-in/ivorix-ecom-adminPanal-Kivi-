/**
 * The access token lives in memory only (never localStorage): a page reload gets a fresh one
 * from the httpOnly refresh cookie. `onAuthLost` fires when the session can no longer be renewed.
 */
import type { components } from './schema';

type AdminProfile = components['schemas']['AdminDto'];

let accessToken: string | null = null;
const authLostListeners = new Set<() => void>();
const refreshListeners = new Set<(admin: AdminProfile) => void>();

export function getAccessToken(): string | null {
  return accessToken;
}

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function onAuthLost(listener: () => void): () => void {
  authLostListeners.add(listener);
  return () => authLostListeners.delete(listener);
}

export function notifyAuthLost(): void {
  accessToken = null;
  authLostListeners.forEach((listener) => {
    listener();
  });
}

/** Fires after a silent token refresh, with the profile as it is now (the role may have changed). */
export function onAdminRefreshed(listener: (admin: AdminProfile) => void): () => void {
  refreshListeners.add(listener);
  return () => refreshListeners.delete(listener);
}

export function notifyAdminRefreshed(admin: AdminProfile): void {
  refreshListeners.forEach((listener) => {
    listener(admin);
  });
}
