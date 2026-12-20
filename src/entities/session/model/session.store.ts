import { useSyncExternalStore } from 'react';
import { onAdminRefreshed, onAuthLost, setAccessToken } from '@/shared/api';
import type { AdminDto, AuthSessionDto, SessionState } from './types';

/**
 * Who is signed in. The access token itself lives in shared/api (in memory); this only
 * holds the admin profile and whether the startup check has finished.
 */
let state: SessionState = { status: 'unknown', admin: null };
const listeners = new Set<() => void>();

function set(next: SessionState): void {
  state = next;
  listeners.forEach((listener) => {
    listener();
  });
}

export function getSession(): SessionState {
  return state;
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useSession(): SessionState {
  return useSyncExternalStore(subscribeSession, getSession, getSession);
}

/** Call after a successful login or refresh. */
export function startSession(session: AuthSessionDto): void {
  setAccessToken(session.accessToken);
  set({ status: 'authenticated', admin: session.admin });
}

/** Call after logout, or when the session can no longer be renewed. */
export function endSession(): void {
  setAccessToken(null);
  set({ status: 'anonymous', admin: null });
}

export function setAdmin(admin: AdminDto): void {
  if (state.status === 'authenticated') set({ status: 'authenticated', admin });
}

// The API client gives up renewing the token → show the login screen.
onAuthLost(endSession);
// A renewed token comes with the current profile: menus and buttons follow a changed role.
onAdminRefreshed(setAdmin);
