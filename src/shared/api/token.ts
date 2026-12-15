/**
 * The access token lives in memory only (never localStorage): a page reload gets a fresh one
 * from the httpOnly refresh cookie. `onAuthLost` fires when the session can no longer be renewed.
 */
let accessToken: string | null = null;
const authLostListeners = new Set<() => void>();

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
