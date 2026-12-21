import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CouponDto } from '@/entities/coupon';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { CouponsPage } from './CouponsPage';

const API = 'http://api.test/api/v1/admin';
const inactive: CouponDto = {
  id: 'c1',
  name: 'Weekend Sale',
  code: 'WEEKEND20',
  minimumSubtotal: null,
  maxDiscount: null,
  totalUsageLimit: null,
  perCustomerLimit: null,
  redeemedCount: 0,
  reservedCount: 0,
  remainingUses: null,
  description: 'Clearance',
  discount: { type: 'PERCENTAGE', percent: 20 },
  scope: { type: 'ALL' },
  startsAt: '2030-01-01T00:00:00.000Z',
  endsAt: '2030-01-03T00:00:00.000Z',
  isEnabled: false,
  status: 'INACTIVE',
  version: 1,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-01T00:00:00.000Z',
};
const active: CouponDto = {
  ...inactive,
  id: 'c2',
  name: 'Summer Sale',
  code: 'SUMMER20',
  isEnabled: true,
  status: 'ACTIVE',
};

function signIn(permissions: Permission[]) {
  startSession({
    accessToken: 'token',
    tokenType: 'Bearer',
    expiresIn: 900,
    admin: {
      id: 'a1',
      name: 'Asha',
      email: 'a@example.com',
      role: 'MANAGER',
      roleName: 'Manager',
      mustChangePassword: false,
      permissions,
    },
  });
}

function serveCoupons(rows: CouponDto[], seen: URLSearchParams[] = []) {
  server.use(
    http.get(`${API}/coupons/summary`, () =>
      HttpResponse.json({
        data: {
          total: rows.length,
          active: rows.filter((row) => row.status === 'ACTIVE').length,
          inactive: rows.filter((row) => row.status === 'INACTIVE').length,
          scheduled: rows.filter((row) => row.status === 'SCHEDULED').length,
          expired: rows.filter((row) => row.status === 'EXPIRED').length,
        },
      }),
    ),
    http.get(`${API}/coupons`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      seen.push(query);
      const status = query.get('status');
      const q = query.get('q')?.toLowerCase() ?? '';
      const shown = rows.filter(
        (row) =>
          (!status || row.status === status) &&
          (row.name.toLowerCase().includes(q) || row.code.toLowerCase().includes(q)),
      );
      return HttpResponse.json({
        data: shown,
        meta: {
          page: Number(query.get('page') ?? '1'),
          limit: Number(query.get('limit') ?? '10'),
          total: shown.length,
          totalPages: shown.length ? 1 : 0,
        },
      });
    }),
  );
}

describe('CouponsPage', () => {
  beforeEach(() => {
    endSession();
    signIn([
      'coupons:read',
      'coupons:create',
      'coupons:update',
      'coupons:publish',
      'coupons:delete',
    ]);
  });

  it('uses URL state for filters and shows the backend status counts', async () => {
    const queries: URLSearchParams[] = [];
    serveCoupons([inactive, active], queries);
    renderWithProviders(<CouponsPage />, { route: '/coupons?q=Sale&limit=20' });
    expect(await screen.findByRole('link', { name: 'Weekend Sale' })).toHaveAttribute(
      'href',
      '/coupons/c1',
    );
    expect(screen.getByRole('link', { name: 'Summer Sale' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('tab', { name: /^Active/ })).toHaveTextContent('Active1');
    });
    await userEvent.click(screen.getByRole('tab', { name: /^Active/ }));
    await waitFor(() => {
      expect(screen.queryByRole('link', { name: 'Weekend Sale' })).not.toBeInTheDocument();
    });
    expect(queries.at(-1)?.get('q')).toBe('Sale');
    expect(queries.at(-1)?.get('status')).toBe('ACTIVE');
    expect(queries.at(-1)?.get('limit')).toBe('20');
  });

  it('activates a coupon and refreshes the list', async () => {
    const rows = [inactive];
    serveCoupons(rows);
    server.use(
      http.post(`${API}/coupons/${inactive.id}/activate`, () => {
        const updated: CouponDto = {
          ...inactive,
          status: 'SCHEDULED',
          isEnabled: true,
          version: 2,
        };
        rows[0] = updated;
        return HttpResponse.json({ data: updated });
      }),
    );
    renderWithProviders(<CouponsPage />);
    const toggle = await screen.findByRole('switch', { name: 'Weekend Sale is enabled' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(toggle);
    await waitFor(() => {
      expect(screen.getByRole('switch', { name: 'Weekend Sale is enabled' })).toHaveAttribute(
        'aria-checked',
        'true',
      );
    });
    expect(await screen.findByText('Weekend Sale is now scheduled')).toBeInTheDocument();
  });

  it('searches by code and shows the coupon usage', async () => {
    const queries: URLSearchParams[] = [];
    serveCoupons(
      [
        {
          ...inactive,
          totalUsageLimit: 100,
          redeemedCount: 12,
          reservedCount: 1,
          remainingUses: 87,
        },
        active,
      ],
      queries,
    );
    renderWithProviders(<CouponsPage />, { route: '/coupons?q=weekend20' });
    expect(await screen.findByText('WEEKEND20')).toBeInTheDocument();
    expect(screen.getByText('12 / 100')).toBeInTheDocument();
    expect(screen.getByText('1 reserved')).toBeInTheDocument();
    expect(screen.queryByText('SUMMER20')).not.toBeInTheDocument();
    expect(queries.at(-1)?.get('q')).toBe('weekend20');
  });

  it('allows deactivation of exhausted enabled coupons and blocks reactivation', async () => {
    const exhausted: CouponDto = {
      ...active,
      totalUsageLimit: 1,
      redeemedCount: 1,
      remainingUses: 0,
    };
    const rows = [exhausted];
    serveCoupons(rows);
    server.use(
      http.post(`${API}/coupons/${active.id}/deactivate`, () => {
        const updated: CouponDto = {
          ...exhausted,
          isEnabled: false,
          status: 'INACTIVE',
          version: 2,
        };
        rows[0] = updated;
        return HttpResponse.json({ data: updated });
      }),
    );
    renderWithProviders(<CouponsPage />);
    await userEvent.click(await screen.findByRole('switch', { name: 'Summer Sale is enabled' }));
    expect(await screen.findByText('Summer Sale is now inactive')).toBeInTheDocument();
    expect(
      screen.queryByRole('switch', { name: 'Summer Sale is enabled' }),
    ).not.toBeInTheDocument();
  });

  it('prevents deletion when pending reservations remain', async () => {
    serveCoupons([{ ...inactive, totalUsageLimit: 1, reservedCount: 1, remainingUses: 0 }]);
    renderWithProviders(<CouponsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Actions for Weekend Sale' }));
    expect(screen.queryByRole('menuitem', { name: 'Delete' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });

  it('requires deactivation before allowing deletion', async () => {
    serveCoupons([active, inactive]);
    renderWithProviders(<CouponsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Actions for Summer Sale' }));
    expect(screen.queryByRole('menuitem', { name: 'Delete' })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Weekend Sale' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(screen.getByRole('dialog', { name: 'Delete Weekend Sale?' })).toBeInTheDocument();
  });

  it('deletes after confirmation and refreshes the list', async () => {
    const rows = [inactive];
    serveCoupons(rows);
    server.use(
      http.delete(`${API}/coupons/${inactive.id}`, () => {
        rows.splice(0, 1);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<CouponsPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Actions for Weekend Sale' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete Weekend Sale?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('No coupons yet')).toBeInTheDocument();
  });

  it('hides mutation controls for a read-only role', async () => {
    signIn(['coupons:read']);
    serveCoupons([inactive]);
    renderWithProviders(<CouponsPage />);
    expect(await screen.findByRole('link', { name: 'Weekend Sale' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add coupon' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Weekend Sale' }));
    expect(
      within(screen.getByRole('menu'))
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['View details']);
  });
});
