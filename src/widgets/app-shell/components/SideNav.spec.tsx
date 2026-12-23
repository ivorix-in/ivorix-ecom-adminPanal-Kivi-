import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders } from '@/shared/test';
import { SideNav } from './SideNav';

function signIn(permissions: Permission[]) {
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
      mustChangePassword: false,
      permissions,
    },
  });
}

describe('SideNav', () => {
  afterEach(() => {
    localStorage.clear();
    endSession();
  });

  it('starts narrow, widens on request and remembers it', async () => {
    const first = renderWithProviders(<SideNav />);
    await userEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
    first.unmount();

    renderWithProviders(<SideNav />);

    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
  });

  it('only lists what the role allows', () => {
    signIn(['brands:read']);

    renderWithProviders(<SideNav />);

    expect(screen.getByRole('link', { name: 'Brands' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Categories' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Coupons' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Staff' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Roles' })).not.toBeInTheDocument();
  });

  it('shows Coupons to admins with coupon read permission', () => {
    signIn(['coupons:read']);
    renderWithProviders(<SideNav />);
    expect(screen.getByRole('link', { name: 'Coupons' })).toHaveAttribute('href', '/coupons');
  });

  it('lists Staff and Roles for someone who manages them', () => {
    signIn(['admin:manage']);

    renderWithProviders(<SideNav />);

    expect(screen.getByRole('link', { name: 'Staff' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Roles' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Catalog' })).not.toBeInTheDocument();
  });
});
