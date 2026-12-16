import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/shared/test';
import { DashboardPage } from './DashboardPage';

describe('DashboardPage', () => {
  it('shows the weekly totals and recent orders from the sample data', () => {
    renderWithProviders(<DashboardPage />);

    expect(screen.getByText('₹3,68,000')).toBeInTheDocument();
    const rows = within(screen.getByRole('table')).getAllByRole('row');
    expect(rows).toHaveLength(6);
    expect(screen.getByText('Payment failed')).toBeInTheDocument();
  });
});
