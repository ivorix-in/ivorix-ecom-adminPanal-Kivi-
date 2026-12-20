import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RoleDto } from '@/entities/role';
import { endSession, startSession } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { AdminForm } from './AdminForm';

const API = 'http://api.test/api/v1/admin';

const role = (id: string, name: string, permissions: RoleDto['permissions']): RoleDto => ({
  id,
  name,
  description: null,
  permissions,
  isSystem: false,
  staffCount: 0,
  version: 1,
});

const roles = [role('packer', 'Packer', ['catalog:read']), role('boss', 'Boss', ['orders:refund'])];

async function fillIn() {
  await userEvent.type(screen.getByLabelText('Full name'), 'Ravi');
  await userEvent.type(screen.getByLabelText('Email'), 'ravi@example.com');
  await userEvent.click(screen.getByRole('button', { name: 'Role' }));
  await userEvent.click(await screen.findByRole('option', { name: 'Packer' }));
  await userEvent.type(screen.getByLabelText('Temporary password'), 'temporary-pass-1');
}

describe('AdminForm', () => {
  beforeEach(() => {
    endSession();
    startSession({
      accessToken: 'token',
      tokenType: 'Bearer',
      expiresIn: 900,
      admin: {
        id: 'a1',
        email: 'a@example.com',
        name: 'Asha',
        role: 'MANAGER',
        roleName: 'Manager',
        mustChangePassword: false,
        permissions: ['catalog:read', 'admin:manage'],
      },
    });
  });

  it('creates an account with the chosen role and temporary password', async () => {
    let sent: unknown;
    server.use(
      http.post(`${API}/admins`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ data: { id: 'a2', name: 'Ravi' } }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    renderWithProviders(<AdminForm roles={roles} onSaved={onSaved} />);

    await fillIn();
    await userEvent.click(screen.getByRole('button', { name: 'Add staff' }));

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(sent).toEqual({
      name: 'Ravi',
      email: 'ravi@example.com',
      role: 'packer',
      password: 'temporary-pass-1',
    });
  });

  it('puts a server error on the field it is about', async () => {
    server.use(
      http.post(`${API}/admins`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'CONFLICT',
              message: 'An account with this email already exists',
              details: [{ path: 'email', message: 'This email is already used' }],
            },
          },
          { status: 409 },
        ),
      ),
    );
    const onSaved = vi.fn();
    renderWithProviders(<AdminForm roles={roles} onSaved={onSaved} />);

    await fillIn();
    await userEvent.click(screen.getByRole('button', { name: 'Add staff' }));

    expect(await screen.findByText('This email is already used')).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('does not offer a role that allows more than yours', async () => {
    renderWithProviders(<AdminForm roles={roles} onSaved={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Role' }));

    expect(await screen.findByRole('option', { name: 'Packer' })).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'Boss' })).not.toBeInTheDocument();
  });
});
