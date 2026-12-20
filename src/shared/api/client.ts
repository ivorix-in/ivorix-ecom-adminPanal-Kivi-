import createClient, { type Middleware } from 'openapi-fetch';
import { env } from '@/shared/config';
import { getAccessToken, notifyAdminRefreshed, notifyAuthLost, setAccessToken } from './token';
import type { components, paths } from './schema';

type AuthSession = components['schemas']['AuthSessionDto'];

const AUTH_PATH = '/admin/auth/';
/** Copy of each request, kept so it can be replayed once after a token refresh. */
const replayable = new WeakMap<Request, Request>();
let refreshing: Promise<boolean> | null = null;

/** One refresh at a time: parallel 401s share the same attempt. */
function refreshAccessToken(): Promise<boolean> {
  refreshing ??= (async () => {
    try {
      const response = await fetch(`${env.apiUrl}${AUTH_PATH}refresh`, {
        method: 'POST',
        credentials: 'include',
      });
      if (!response.ok) return false;
      const body = (await response.json()) as { data: AuthSession };
      setAccessToken(body.data.accessToken);
      notifyAdminRefreshed(body.data.admin);
      return true;
    } catch {
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

const authMiddleware: Middleware = {
  onRequest({ request }) {
    replayable.set(request, request.clone());
    const token = getAccessToken();
    if (token) request.headers.set('Authorization', `Bearer ${token}`);
    return request;
  },
  async onResponse({ request, response }) {
    const isAuthCall = new URL(request.url).pathname.includes(AUTH_PATH);
    if (response.status !== 401 || isAuthCall) return response;

    // Access token expired: renew it once and replay the request.
    if (!(await refreshAccessToken())) {
      notifyAuthLost();
      return response;
    }
    const original = replayable.get(request);
    if (!original) return response;
    original.headers.set('Authorization', `Bearer ${getAccessToken() ?? ''}`);
    return fetch(original);
  },
};

export const api = createClient<paths>({
  baseUrl: env.apiUrl,
  credentials: 'include',
  // Look up fetch on every call (not once at startup) so test mocks installed later still apply.
  fetch: (request) => globalThis.fetch(request),
});
api.use(authMiddleware);
