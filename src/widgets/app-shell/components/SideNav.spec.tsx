import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/shared/test';
import { SideNav } from './SideNav';

describe('SideNav', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('starts narrow, widens on request and remembers it', async () => {
    const first = renderWithProviders(<SideNav />);
    await userEvent.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
    first.unmount();

    renderWithProviders(<SideNav />);

    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument();
  });
});
