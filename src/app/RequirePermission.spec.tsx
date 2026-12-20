import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders } from '@/shared/test';
import { RequireAuth } from './RequireAuth';
import { RequirePermission } from './RequirePermission';

function signIn(permissions: Permission[], mustChangePassword = false) {
  startSession({
    accessToken: 'token',
    tokenType: 'Bearer',
    expiresIn: 900,
    admin: {
      id: 'a1',
      email: 'a@example.com',
      name: 'Asha',
      role: 'packer',
      roleName: 'Packer',
      mustChangePassword,
      permissions,
    },
  });
}

const app = (
  <Routes>
    <Route element={<RequireAuth />}>
      <Route path="/change-password" element={<p>Change password screen</p>} />
      <Route element={<RequirePermission perm="admin:manage" />}>
        <Route path="/roles" element={<p>Roles screen</p>} />
      </Route>
    </Route>
  </Routes>
);

describe('route guards', () => {
  beforeEach(() => {
    endSession();
  });

  it('opens the page for someone who holds the permission', () => {
    signIn(['admin:manage']);

    renderWithProviders(app, { route: '/roles' });

    expect(screen.getByText('Roles screen')).toBeInTheDocument();
  });

  it('shows "No access" to someone who does not', () => {
    signIn(['catalog:read']);

    renderWithProviders(app, { route: '/roles' });

    expect(screen.getByText('No access')).toBeInTheDocument();
    expect(screen.queryByText('Roles screen')).not.toBeInTheDocument();
  });

  it('sends someone with a temporary password to change it first', () => {
    signIn([], true);

    renderWithProviders(app, { route: '/roles' });

    expect(screen.getByText('Change password screen')).toBeInTheDocument();
  });
});
