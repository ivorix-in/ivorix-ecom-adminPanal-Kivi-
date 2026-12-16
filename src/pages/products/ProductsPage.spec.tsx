import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/shared/test';
import { ProductsPage } from './ProductsPage';

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);
const details = () => screen.getByRole('complementary', { name: 'Selected product' });

describe('ProductsPage', () => {
  it('filters the table by stock tab', async () => {
    renderWithProviders(<ProductsPage />);
    expect(bodyRows()).toHaveLength(9);

    await userEvent.click(screen.getByRole('button', { name: /^Reorder \d/ }));

    expect(bodyRows()).toHaveLength(3);
  });

  it('filters by the search text in the URL', () => {
    renderWithProviders(<ProductsPage />, { route: '/?q=mug' });

    expect(bodyRows()).toHaveLength(1);
    expect(bodyRows()[0]).toHaveTextContent('Stoneware mug');
  });

  it('shows details of the clicked product', async () => {
    renderWithProviders(<ProductsPage />);
    expect(within(details()).getByRole('heading', { name: 'Linen shirt' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: /Field watch/ }));

    expect(within(details()).getByRole('heading', { name: 'Field watch' })).toBeInTheDocument();
  });
});
