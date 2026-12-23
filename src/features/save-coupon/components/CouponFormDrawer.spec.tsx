import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CouponDto } from '@/entities/coupon';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { CouponFormDrawer } from './CouponFormDrawer';

const API = 'http://api.test/api/v1/admin';
const CATEGORY = '000000000000000000000001';
const saved: CouponDto = {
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

describe('CouponFormDrawer', () => {
  beforeEach(() => {
    endSession();
    signIn(['coupons:create', 'coupons:update', 'categories:read']);
  });

  it('creates a fixed discount scoped to a selected category', async () => {
    let body: unknown;
    server.use(
      http.get(`${API}/categories/tree`, () =>
        HttpResponse.json({ data: [{ id: CATEGORY, path: 'Fitness / Weights' }] }),
      ),
      http.post(`${API}/coupons`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<CouponFormDrawer onClose={vi.fn()} onSaved={onSaved} />);
    await user.type(screen.getByLabelText('Coupon name'), 'Weekend Sale');
    await user.type(screen.getByLabelText('Coupon code'), 'weekend-20');
    await user.click(screen.getByRole('button', { name: 'Discount type' }));
    await user.click(screen.getByRole('option', { name: 'Fixed amount' }));
    await user.type(screen.getByLabelText('Discount amount'), '100.01');
    fireEvent.change(screen.getByLabelText('Minimum eligible subtotal'), {
      target: { value: '1000.09' },
    });
    fireEvent.change(screen.getByLabelText('Maximum discount'), { target: { value: '500' } });
    fireEvent.change(screen.getByLabelText('Total usage limit'), { target: { value: '100' } });
    fireEvent.change(screen.getByLabelText('Per-customer limit'), { target: { value: '2' } });
    await user.click(screen.getByRole('button', { name: 'Applies to' }));
    await user.click(screen.getByRole('option', { name: 'Selected categories' }));
    await user.click(await screen.findByRole('button', { name: 'Categories' }));
    await user.click(screen.getByRole('checkbox', { name: 'Fitness / Weights' }));
    await user.click(screen.getByRole('button', { name: 'Add coupon' }));
    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(saved);
    });
    expect(body).toMatchObject({
      name: 'Weekend Sale',
      code: 'WEEKEND-20',
      minimumSubtotal: { amount: 100009, currency: 'INR' },
      maxDiscount: { amount: 50000, currency: 'INR' },
      totalUsageLimit: 100,
      perCustomerLimit: 2,
      discount: { type: 'FIXED_AMOUNT', value: { amount: 10001, currency: 'INR' } },
      scope: { type: 'CATEGORIES', ids: [CATEGORY] },
    });
  });

  it('sends the loaded version and changed fields when editing', async () => {
    let header: string | null = null;
    let body: unknown;
    server.use(
      http.patch(`${API}/coupons/${saved.id}`, async ({ request }) => {
        header = request.headers.get('If-Match');
        body = await request.json();
        return HttpResponse.json({ data: { ...saved, name: 'New coupon name', version: 4 } });
      }),
    );
    const onSaved = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<CouponFormDrawer coupon={saved} onClose={vi.fn()} onSaved={onSaved} />);
    expect(screen.getByLabelText('Coupon code')).toHaveAttribute('readonly');
    await user.clear(screen.getByLabelText('Coupon name'));
    await user.type(screen.getByLabelText('Coupon name'), 'New coupon name');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => {
      expect(onSaved).toHaveBeenCalledTimes(1);
    });
    expect(header).toBe('3');
    expect(body).toEqual({ name: 'New coupon name' });
  });

  it('shows API validation errors on the nested discount field', async () => {
    server.use(
      http.post(`${API}/coupons`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid coupon',
              details: [{ path: 'body.discount.percent', message: 'Discount is not allowed' }],
            },
          },
          { status: 400 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<CouponFormDrawer onClose={vi.fn()} onSaved={vi.fn()} />);
    await user.type(screen.getByLabelText('Coupon name'), 'Weekend Sale');
    await user.type(screen.getByLabelText('Coupon code'), 'WEEKEND20');
    await user.type(screen.getByLabelText('Percentage (%)'), '20');
    await user.click(screen.getByRole('button', { name: 'Add coupon' }));
    expect(await screen.findByText('Discount is not allowed')).toBeInTheDocument();
  });

  it('shows a duplicate code conflict on the code field', async () => {
    server.use(
      http.post(`${API}/coupons`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'CONFLICT',
              message: 'This coupon code is already in use',
              details: [{ path: 'code', message: 'Choose a unique coupon code' }],
            },
          },
          { status: 409 },
        ),
      ),
    );
    const user = userEvent.setup();
    renderWithProviders(<CouponFormDrawer onClose={vi.fn()} onSaved={vi.fn()} />);
    await user.type(screen.getByLabelText('Coupon name'), 'Weekend Sale');
    await user.type(screen.getByLabelText('Coupon code'), 'WEEKEND20');
    await user.type(screen.getByLabelText('Percentage (%)'), '20');
    await user.click(screen.getByRole('button', { name: 'Add coupon' }));
    expect(await screen.findByText('Choose a unique coupon code')).toBeInTheDocument();
    expect(screen.getByLabelText('Coupon code')).toHaveAttribute('aria-invalid', 'true');
  });

  it('blocks a usage limit below already redeemed and reserved uses', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <CouponFormDrawer
        coupon={{
          ...saved,
          totalUsageLimit: 10,
          redeemedCount: 4,
          reservedCount: 2,
          remainingUses: 4,
        }}
        onClose={vi.fn()}
        onSaved={vi.fn()}
      />,
    );
    await user.clear(screen.getByLabelText('Total usage limit'));
    await user.type(screen.getByLabelText('Total usage limit'), '5');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(
      await screen.findByText('The limit must cover all redeemed and reserved uses'),
    ).toBeInTheDocument();
  });
});
