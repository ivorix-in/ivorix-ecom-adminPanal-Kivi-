import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import type { AdminAccountDto } from '@/entities/admin';
import type { RoleDto } from '@/entities/role';
import { endSession, startSession } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { StaffPage } from './StaffPage';

const API = 'http://api.test/api/v1/admin';

const account = (id: string, name: string): AdminAccountDto => ({
  id,
  name,
  email: `${id}@example.com`,
  role: 'packer',
  roleName: 'Packer',
  isActive: true,
  mustChangePassword: false,
  lastLoginAt: null,
  version: 1,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-01T00:00:00.000Z',
});

const packer: RoleDto = {
  id: 'packer',
  name: 'Packer',
  description: null,
  permissions: ['catalog:read'],
  isSystem: false,
  staffCount: 2,
  version: 1,
};

async function menuItemsOf(name: string): Promise<string[]> {
  await userEvent.click(screen.getByRole('button', { name: `Actions for ${name}` }));
  const menu = await screen.findByRole('menu');
  const labels = within(menu)
    .getAllByRole('menuitem')
    .map((item) => item.textContent);
  await userEvent.keyboard('{Escape}');
  return labels;
}

describe('StaffPage', () => {
  beforeEach(() => {
    endSession();
    startSession({
      accessToken: 'token',
      tokenType: 'Bearer',
      expiresIn: 900,
      admin: {
        id: 'me',
        email: 'me@example.com',
        name: 'Asha',
        role: 'MANAGER',
        roleName: 'Manager',
        mustChangePassword: false,
        permissions: ['catalog:read', 'admin:manage'],
      },
    });
    const rows = [account('me', 'Asha'), account('a2', 'Ravi')];
    server.use(
      http.get(`${API}/roles`, () => HttpResponse.json({ data: [packer] })),
      http.get(`${API}/admins`, () =>
        HttpResponse.json({ data: rows, meta: { page: 1, limit: 10, total: 2, totalPages: 1 } }),
      ),
    );
  });

  it('does not offer to deactivate or reset your own account', async () => {
    renderWithProviders(<StaffPage />);
    await screen.findByRole('table');

    expect(await menuItemsOf('Asha')).toEqual(['Edit']);
    expect(await menuItemsOf('Ravi')).toEqual(['Edit', 'Reset password', 'Deactivate']);
  });

  it('deactivates an account after confirming', async () => {
    let called = false;
    server.use(
      http.post(`${API}/admins/a2/deactivate`, () => {
        called = true;
        return HttpResponse.json({ data: { ...account('a2', 'Ravi'), isActive: false } });
      }),
    );
    renderWithProviders(<StaffPage />);
    await screen.findByRole('table');

    await userEvent.click(screen.getByRole('button', { name: 'Actions for Ravi' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Deactivate' }));
    await userEvent.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Deactivate' }),
    );

    expect(await screen.findByText('Ravi is deactivated')).toBeInTheDocument();
    expect(called).toBe(true);
  });
});
