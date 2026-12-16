import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/shared/test';
import { UiKitPage } from './UiKitPage';

describe('UiKitPage', () => {
  it('renders every component group', async () => {
    renderWithProviders(<UiKitPage />);

    const groups = [
      'Form controls',
      'Dates',
      'Tables and tabs',
      'Menus and messages',
      'Cards and charts',
    ];
    for (const name of groups) {
      await userEvent.click(screen.getByRole('tab', { name }));
      expect(screen.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true');
    }
    expect(screen.getByRole('heading', { name: 'Product cards' })).toBeInTheDocument();
  });

  it('picks from a dropdown', async () => {
    renderWithProviders(<UiKitPage />);
    await userEvent.click(screen.getByRole('tab', { name: 'Form controls' }));

    await userEvent.click(screen.getByRole('button', { name: 'Single choice' }));
    await userEvent.click(screen.getByRole('option', { name: 'Bags' }));

    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Single choice' })).toHaveTextContent('Bags');
  });

  it('pages through the table and closes a dialog', async () => {
    renderWithProviders(<UiKitPage />);
    await userEvent.click(screen.getByRole('tab', { name: 'Tables and tabs' }));
    await userEvent.click(screen.getByRole('button', { name: 'Page 2' }));
    expect(screen.getByRole('rowheader', { name: '#1079' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Menus and messages' }));
    await userEvent.click(screen.getByRole('button', { name: 'Open dialog' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep product' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
