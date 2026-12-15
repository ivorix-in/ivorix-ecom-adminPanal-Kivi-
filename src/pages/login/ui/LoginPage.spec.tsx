import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { endSession, getSession } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { LoginPage } from './LoginPage';

const LOGIN_URL = 'http://api.test/api/v1/admin/auth/login';

function renderLogin() {
  return renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<p>Signed-in home</p>} />
    </Routes>,
    { route: '/login' },
  );
}

async function fillAndSubmit(email: string, password: string) {
  const user = userEvent.setup();
  await user.type(screen.getByPlaceholderText('Email'), email);
  await user.type(screen.getByPlaceholderText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Sign In' }));
}

describe('LoginPage', () => {
  beforeEach(() => {
    endSession();
  });

  it('signs in and moves to the app', async () => {
    server.use(
      http.post(LOGIN_URL, () =>
        HttpResponse.json({
          data: {
            accessToken: 'token-123',
            tokenType: 'Bearer',
            expiresIn: 900,
            admin: {
              id: 'a1',
              email: 'owner@example.com',
              name: 'Asha',
              role: 'OWNER',
              permissions: [],
            },
          },
        }),
      ),
    );

    renderLogin();
    await fillAndSubmit('owner@example.com', 'correct-horse-battery');

    expect(await screen.findByText('Signed-in home')).toBeInTheDocument();
    expect(getSession().admin?.name).toBe('Asha');
  });

  it('shows the server message for wrong credentials and stays on the page', async () => {
    server.use(
      http.post(LOGIN_URL, () =>
        HttpResponse.json(
          { error: { code: 'UNAUTHENTICATED', message: 'Invalid email or password' } },
          { status: 401 },
        ),
      ),
    );

    renderLogin();
    await fillAndSubmit('owner@example.com', 'wrong-password');

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
    expect(getSession().status).toBe('anonymous');
  });

  it('asks the user to wait when rate limited', async () => {
    server.use(
      http.post(LOGIN_URL, () =>
        HttpResponse.json(
          { error: { code: 'RATE_LIMITED', message: 'Too many' } },
          { status: 429 },
        ),
      ),
    );

    renderLogin();
    await fillAndSubmit('owner@example.com', 'whatever-password');

    expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts');
  });

  it('validates the form before calling the API', async () => {
    renderLogin();
    await userEvent.setup().click(screen.getByRole('button', { name: 'Sign In' }));

    expect(await screen.findByText('Enter your email')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
  });

  it('toggles password visibility', async () => {
    renderLogin();
    const password = screen.getByPlaceholderText('Password');
    expect(password).toHaveAttribute('type', 'password');

    await userEvent.setup().click(screen.getByRole('button', { name: 'Show password' }));

    expect(password).toHaveAttribute('type', 'text');
  });
});
