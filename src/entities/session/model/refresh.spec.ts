import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { getAdminRoles } from '@/shared/api';
import { server } from '@/shared/test';
import { endSession, getSession, startSession } from './session.store';

const API = 'http://api.test/api/v1/admin';

const admin = {
  id: 'a1',
  email: 'a@example.com',
  name: 'Asha',
  role: 'packer',
  roleName: 'Packer',
  mustChangePassword: false,
};

describe('token refresh', () => {
  beforeEach(() => {
    endSession();
    startSession({
      accessToken: 'old',
      tokenType: 'Bearer',
      expiresIn: 900,
      admin: { ...admin, permissions: ['admin:manage'] },
    });
  });

  it('takes over the permissions the account has now', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/roles`, () => {
        calls += 1;
        return calls === 1
          ? HttpResponse.json(
              { error: { code: 'UNAUTHORIZED', message: 'Expired' } },
              { status: 401 },
            )
          : HttpResponse.json({ data: [] });
      }),
      http.post(`${API}/auth/refresh`, () =>
        HttpResponse.json({
          data: {
            accessToken: 'new',
            tokenType: 'Bearer',
            expiresIn: 900,
            admin: { ...admin, permissions: ['catalog:read'] },
          },
        }),
      ),
    );

    await getAdminRoles();

    expect(getSession().admin?.permissions).toEqual(['catalog:read']);
  });
});
