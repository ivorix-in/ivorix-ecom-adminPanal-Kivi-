import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import type { OfferDto } from '@/entities/offer';
import { endSession, startSession } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { OfferDetailsPage } from './OfferDetailsPage';

const API = 'http://api.test/api/v1/admin';
const row: OfferDto = {
  id: 'o1',
  name: 'Weekend Sale',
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
      <Route path="/offers/:id" element={<OfferDetailsPage />} />
    </Routes>,
    { route: '/offers/o1' },
  );
}

describe('OfferDetailsPage', () => {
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
        permissions: ['offers:read', 'offers:publish', 'offers:delete', 'offers:update'],
      },
    });
  });

  it('shows the schedule and appropriate actions for a scheduled offer', async () => {
    server.use(http.get(`${API}/offers/o1`, () => HttpResponse.json({ data: row })));
    renderPage();
    expect(await screen.findByRole('heading', { name: row.name })).toBeInTheDocument();
    expect(screen.getByText('All products')).toBeInTheDocument();
    expect(screen.getByText('Starts at')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Deactivate' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('provides a way back when the offer has been deleted', async () => {
    server.use(
      http.get(`${API}/offers/o1`, () =>
        HttpResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Offer not found' } },
          { status: 404 },
        ),
      ),
    );
    renderPage();
    expect(await screen.findByText('Offer not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to offers' })).toHaveAttribute('href', '/offers');
  });
});
