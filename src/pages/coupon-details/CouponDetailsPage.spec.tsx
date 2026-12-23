import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import type { CouponDto } from '@/entities/coupon';
import { endSession, startSession } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { CouponDetailsPage } from './CouponDetailsPage';

const API = 'http://api.test/api/v1/admin';
const row: CouponDto = {
  id: 'c1',
  name: 'Weekend Sale',
  code: 'WEEKEND20',
  minimumSubtotal: { amount: 100000, currency: 'INR' },
  maxDiscount: { amount: 50000, currency: 'INR' },
  totalUsageLimit: 100,
  perCustomerLimit: 1,
  redeemedCount: 12,
  reservedCount: 2,
  remainingUses: 86,
  description: '20% off all stock',
  discount: { type: 'PERCENTAGE', percent: 20 },
  scope: { type: 'ALL' },
  startsAt: '2030-01-01T00:00:00.000Z',
  endsAt: '2030-01-03T00:00:00.000Z',
  isEnabled: true,
  status: 'SCHEDULED',
  version: 1,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-01T00:00:00.000Z',
};

function renderPage() {
  return renderWithProviders(
    <Routes>
      <Route path="/coupons/:id" element={<CouponDetailsPage />} />
    </Routes>,
    { route: '/coupons/c1' },
  );
}

describe('CouponDetailsPage', () => {
  beforeEach(() => {
    endSession();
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
        permissions: ['coupons:read', 'coupons:publish', 'coupons:delete', 'coupons:update'],
      },
    });
  });

  it('shows the schedule and appropriate actions for a scheduled coupon', async () => {
    server.use(http.get(`${API}/coupons/c1`, () => HttpResponse.json({ data: row })));
    renderPage();
    expect(await screen.findByRole('heading', { name: row.name })).toBeInTheDocument();
    expect(screen.getByText('All products')).toBeInTheDocument();
    expect(screen.getByText('Starts at')).toBeInTheDocument();
    expect(screen.getByText('WEEKEND20')).toBeInTheDocument();
    expect(screen.getByText('Minimum eligible subtotal')).toBeInTheDocument();
    expect(screen.getByText('Maximum discount')).toBeInTheDocument();
    expect(screen.getByText('Remaining uses')).toBeInTheDocument();
    expect(screen.getByText('86')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Deactivate' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('provides a way back when the coupon has been deleted', async () => {
    server.use(
      http.get(`${API}/coupons/c1`, () =>
        HttpResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Coupon not found' } },
          { status: 404 },
        ),
      ),
    );
    renderPage();
    expect(await screen.findByText('Coupon not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to coupons' })).toHaveAttribute(
      'href',
      '/coupons',
    );
  });
});
