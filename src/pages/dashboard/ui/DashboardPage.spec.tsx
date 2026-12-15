import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { renderWithProviders, server } from '@/shared/test';
import { DashboardPage } from './DashboardPage';

const HEALTH_URL = 'http://api.test/api/v1/store/health';

describe('DashboardPage', () => {
  it('shows the API status when the backend is ok', async () => {
    server.use(
      http.get(HEALTH_URL, () =>
        HttpResponse.json({
          data: {
            status: 'ok',
            version: '1.2.3',
            uptimeSeconds: 42,
            timestamp: '2030-01-01T00:00:00Z',
          },
        }),
      ),
    );

    renderWithProviders(<DashboardPage />);

    expect(screen.getByLabelText('Loading API status')).toBeInTheDocument();
    expect(await screen.findByText('ok')).toBeInTheDocument();
    expect(screen.getByText('1.2.3')).toBeInTheDocument();
  });

  it('shows an error with a retry button when the backend fails', async () => {
    server.use(
      http.get(HEALTH_URL, () =>
        HttpResponse.json({ error: { code: 'INTERNAL', message: 'Boom' } }, { status: 500 }),
      ),
    );

    renderWithProviders(<DashboardPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Boom');
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});
