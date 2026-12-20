import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { endSession, startSession } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { RoleForm } from './RoleForm';

const API = 'http://api.test/api/v1/admin';

describe('RoleForm', () => {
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
        permissions: ['brands:read', 'brands:block', 'admin:manage'],
      },
    });
  });

  it('ticks "view" along with "change" and sends both', async () => {
    let sent: unknown;
    server.use(
      http.post(`${API}/roles`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ data: { id: 'r1', name: 'Editor' } }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    renderWithProviders(<RoleForm onSaved={onSaved} />);

    await userEvent.type(screen.getByLabelText('Role name'), 'Editor');
    await userEvent.click(screen.getByRole('checkbox', { name: 'Block brands' }));
    expect(screen.getByRole('checkbox', { name: 'View brands' })).toBeChecked();
    await userEvent.click(screen.getByRole('button', { name: 'Add role' }));

    await waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(sent).toEqual({
      name: 'Editor',
      permissions: expect.arrayContaining(['brands:read', 'brands:block']) as unknown,
    });
  });

  it('will not grant a permission you do not hold', () => {
    renderWithProviders(<RoleForm onSaved={vi.fn()} />);

    expect(screen.getByRole('checkbox', { name: 'Refund orders' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'Manage staff and roles' })).toBeEnabled();
  });

  it('asks for at least one permission', async () => {
    renderWithProviders(<RoleForm onSaved={vi.fn()} />);

    await userEvent.type(screen.getByLabelText('Role name'), 'Editor');
    await userEvent.click(screen.getByRole('button', { name: 'Add role' }));

    expect(await screen.findByText('Choose at least one permission')).toBeInTheDocument();
  });
});
