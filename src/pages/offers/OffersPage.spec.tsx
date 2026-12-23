import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import type { OfferDto } from '@/entities/offer';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { OffersPage } from './OffersPage';

const API = 'http://api.test/api/v1/admin';
const inactive: OfferDto = {
  id: 'o1',
  name: 'Weekend Sale',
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
const active: OfferDto = {
  ...inactive,
  id: 'o2',
  name: 'Summer Sale',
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

function serveOffers(rows: OfferDto[], seen: URLSearchParams[] = []) {
  server.use(
    http.get(`${API}/offers/summary`, () =>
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
    http.get(`${API}/offers`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      seen.push(query);
      const status = query.get('status');
      const shown = status ? rows.filter((row) => row.status === status) : rows;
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

describe('OffersPage', () => {
  beforeEach(() => {
    endSession();
    signIn(['offers:read', 'offers:create', 'offers:update', 'offers:publish', 'offers:delete']);
  });

  it('uses URL state for filters and shows the backend status counts', async () => {
    const queries: URLSearchParams[] = [];
    serveOffers([inactive, active], queries);
    renderWithProviders(<OffersPage />, { route: '/offers?q=Sale&limit=20' });
    expect(await screen.findByRole('link', { name: 'Weekend Sale' })).toHaveAttribute(
      'href',
      '/offers/o1',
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

  it('activates an offer and refreshes the list', async () => {
    const rows = [inactive];
    serveOffers(rows);
    server.use(
      http.post(`${API}/offers/${inactive.id}/activate`, () => {
        const updated: OfferDto = { ...inactive, status: 'SCHEDULED', isEnabled: true, version: 2 };
        rows[0] = updated;
        return HttpResponse.json({ data: updated });
      }),
    );
    renderWithProviders(<OffersPage />);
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

  it('requires deactivation before allowing deletion', async () => {
    serveOffers([active, inactive]);
    renderWithProviders(<OffersPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Actions for Summer Sale' }));
    expect(screen.queryByRole('menuitem', { name: 'Delete' })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Weekend Sale' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(screen.getByRole('dialog', { name: 'Delete Weekend Sale?' })).toBeInTheDocument();
  });

  it('deletes after confirmation and refreshes the list', async () => {
    const rows = [inactive];
    serveOffers(rows);
    server.use(
      http.delete(`${API}/offers/${inactive.id}`, () => {
        rows.splice(0, 1);
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<OffersPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Actions for Weekend Sale' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete Weekend Sale?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('No offers yet')).toBeInTheDocument();
  });

  it('hides mutation controls for a read-only role', async () => {
    signIn(['offers:read']);
    serveOffers([inactive]);
    renderWithProviders(<OffersPage />);
    expect(await screen.findByRole('link', { name: 'Weekend Sale' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add offer' })).not.toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Actions for Weekend Sale' }));
    expect(
      within(screen.getByRole('menu'))
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['View details']);
  });
});
