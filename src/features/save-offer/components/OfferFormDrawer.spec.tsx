import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { OfferDto } from '@/entities/offer';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { OfferFormDrawer } from './OfferFormDrawer';

const API = 'http://api.test/api/v1/admin';
const CATEGORY = '000000000000000000000001';
const saved: OfferDto = {
  id: 'o1',
  name: 'Weekend Sale',
  description: null,
  discount: { type: 'PERCENTAGE', percent: 20 },
  scope: { type: 'ALL' },
  startsAt: '2030-01-01T12:00:00.000Z',
  endsAt: '2030-01-02T12:00:00.000Z',
  isEnabled: false,
  status: 'INACTIVE',
  version: 3,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-01T00:00:00.000Z',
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

describe('OfferFormDrawer', () => {
  beforeEach(() => {
    endSession();
    signIn(['offers:create', 'offers:update', 'categories:read']);
  });

  it('creates a fixed discount scoped to a selected category', async () => {
    let body: unknown;
    server.use(
      http.get(`${API}/categories/tree`, () =>
        HttpResponse.json({ data: [{ id: CATEGORY, path: 'Fitness / Weights' }] }),
      ),
      http.post(`${API}/offers`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<OfferFormDrawer onClose={vi.fn()} onSaved={onSaved} />);
    await user.type(screen.getByLabelText('Offer name'), 'Weekend Sale');
    await user.click(screen.getByRole('button', { name: 'Discount type' }));
    await user.click(screen.getByRole('option', { name: 'Fixed amount' }));
    await user.type(screen.getByLabelText('Discount amount'), '100.01');
    await user.click(screen.getByRole('button', { name: 'Applies to' }));
    await user.click(screen.getByRole('option', { name: 'Selected categories' }));
    await user.click(await screen.findByRole('button', { name: 'Categories' }));
    await user.click(screen.getByRole('checkbox', { name: 'Fitness / Weights' }));
    await user.click(screen.getByRole('button', { name: 'Add offer' }));
    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(saved);
    });
    expect(body).toMatchObject({
      name: 'Weekend Sale',
      discount: { type: 'FIXED_AMOUNT', value: { amount: 10001, currency: 'INR' } },
      scope: { type: 'CATEGORIES', ids: [CATEGORY] },
    });
  });

  it('sends the loaded version and changed fields when editing', async () => {
    let header: string | null = null;
    let body: unknown;
    server.use(
      http.patch(`${API}/offers/${saved.id}`, async ({ request }) => {
        header = request.headers.get('If-Match');
        body = await request.json();
        return HttpResponse.json({ data: { ...saved, name: 'New offer name', version: 4 } });
      }),
    );
    const onSaved = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<OfferFormDrawer offer={saved} onClose={vi.fn()} onSaved={onSaved} />);
    await user.clear(screen.getByLabelText('Offer name'));
    await user.type(screen.getByLabelText('Offer name'), 'New offer name');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledTimes(1);
    });
    expect(header).toBe('3');
    expect(body).toEqual({ name: 'New offer name' });
  });

  it('shows API validation errors on the nested discount field', async () => {
    server.use(
      http.post(`${API}/offers`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid offer',
              details: [{ path: 'body.discount.percent', message: 'Discount is not allowed' }],
            },
          },
          { status: 400 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<OfferFormDrawer onClose={vi.fn()} onSaved={vi.fn()} />);
    await user.type(screen.getByLabelText('Offer name'), 'Weekend Sale');
    await user.type(screen.getByLabelText('Percentage (%)'), '20');
    await user.click(screen.getByRole('button', { name: 'Add offer' }));
    expect(await screen.findByText('Discount is not allowed')).toBeInTheDocument();
  });
});
