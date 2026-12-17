import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { BrandDto } from '@/entities/brand';
import { renderWithProviders, server } from '@/shared/test';
import { BlockBrandDialog } from './BlockBrandDialog';

const brand: BrandDto = {
  id: 'b1',
  name: 'Acme Sports',
  slug: 'acme-sports',
  description: null,
  logo: null,
  websiteUrl: null,
  origin: null,
  isFeatured: false,
  sortOrder: 0,
  status: 'UNLISTED',
  blockedReason: null,
  blockedAt: null,
  version: 1,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-01T00:00:00.000Z',
};

const BLOCK_URL = 'http://api.test/api/v1/admin/brands/b1/block';

describe('BlockBrandDialog', () => {
  it('cannot confirm until a reason is typed', async () => {
    renderWithProviders(<BlockBrandDialog brand={brand} onClose={vi.fn()} onBlocked={vi.fn()} />);
    const confirm = screen.getByRole('button', { name: 'Block brand' });
    expect(confirm).toBeDisabled();

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Reason'), 'ab');
    expect(confirm).toBeDisabled();

    await user.type(screen.getByLabelText('Reason'), 'c');
    expect(confirm).toBeEnabled();
  });

  it('sends the trimmed reason and reports the blocked brand', async () => {
    let sent: unknown;
    server.use(
      http.post(BLOCK_URL, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({
          data: { ...brand, status: 'BLOCKED', blockedReason: 'Counterfeit goods' },
        });
      }),
    );
    const onBlocked = vi.fn();
    renderWithProviders(<BlockBrandDialog brand={brand} onClose={vi.fn()} onBlocked={onBlocked} />);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Reason'), '  Counterfeit goods ');
    await user.click(screen.getByRole('button', { name: 'Block brand' }));

    await vi.waitFor(() => {
      expect(onBlocked).toHaveBeenCalledTimes(1);
    });
    expect(sent).toEqual({ reason: 'Counterfeit goods' });
  });

  it('shows the server message when blocking fails', async () => {
    server.use(
      http.post(BLOCK_URL, () =>
        HttpResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Brand not found' } },
          { status: 404 },
        ),
      ),
    );
    const onBlocked = vi.fn();
    renderWithProviders(<BlockBrandDialog brand={brand} onClose={vi.fn()} onBlocked={onBlocked} />);

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Reason'), 'Counterfeit goods');
    await user.click(screen.getByRole('button', { name: 'Block brand' }));

    expect(await screen.findByText('Brand not found')).toBeInTheDocument();
    expect(onBlocked).not.toHaveBeenCalled();
  });
});
