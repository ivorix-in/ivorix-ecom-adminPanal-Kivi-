import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ErrorPage } from './ErrorPage';

function Broken(): never {
  throw new Error('Boom');
}

describe('ErrorPage', () => {
  it('replaces a crashed screen with recovery actions', async () => {
    // React and the router both log the thrown error; keep the test output clean.
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const router = createMemoryRouter([
      { path: '/', Component: Broken, errorElement: <ErrorPage /> },
    ]);

    render(<RouterProvider router={router} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', { name: 'Reload page' })).toBeInTheDocument();
    expect(screen.getByText('Boom')).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
