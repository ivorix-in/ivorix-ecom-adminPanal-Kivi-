import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import type { BrandDto } from '@/entities/brand';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { BrandDetailsPage } from './BrandDetailsPage';

const API = 'http://api.test/api/v1/admin';

const brand = (overrides: Partial<BrandDto>): BrandDto => ({
  id: 'b1',
  name: 'Delta Audio',
  slug: 'delta-audio',
  description: 'Studio headphones and speakers for people who care how music sounds.',
  logo: null,
  websiteUrl: 'https://delta.example.com',
  origin: 'India',
  isFeatured: true,
  sortOrder: 7,
  status: 'LISTED',
  blockedReason: null,
  blockedAt: null,
  version: 1,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-15T00:00:00.000Z',
  ...overrides,
});

const listed = brand({});
const unlisted = brand({
  id: 'b2',
  name: 'Bravo',
  slug: 'bravo',
  status: 'UNLISTED',
  description: null,
  websiteUrl: null,
  origin: null,
  isFeatured: false,
});
const blocked = brand({
  id: 'b3',
  name: 'Charlie',
  slug: 'charlie',
  status: 'BLOCKED',
  description: null,
  blockedReason: 'Counterfeit goods',
  blockedAt: '2030-01-10T00:00:00.000Z',
});

function signIn(permissions: Permission[]) {
  startSession({
    accessToken: 'token',
    tokenType: 'Bearer',
    expiresIn: 900,
    admin: {
      id: 'a1',
      email: 'a@example.com',
      name: 'Asha',
      role: 'MANAGER',
      roleName: 'Manager',
      mustChangePassword: false,
      permissions,
    },
  });
}

function serveBrands(rows: BrandDto[] = [listed, unlisted, blocked]) {
  server.use(
    http.get(`${API}/brands/summary`, () =>
      HttpResponse.json({ data: { total: 3, listed: 1, unlisted: 1, blocked: 1 } }),
    ),
    http.get(`${API}/brands/:id`, ({ params }) => {
      const found = rows.find((row) => row.id === params.id);
      return found
        ? HttpResponse.json({ data: found })
        : HttpResponse.json(
            { error: { code: 'NOT_FOUND', message: 'Brand not found' } },
            { status: 404 },
          );
    }),
  );
}

function renderPage(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/brands/:id" element={<BrandDetailsPage />} />
      <Route path="/brands" element={<p>Brands list</p>} />
    </Routes>,
    { route },
  );
}

const buttonNames = () =>
  screen
    .getAllByRole('button')
    .map((button) => button.textContent)
    .filter((text): text is string => Boolean(text));

describe('BrandDetailsPage', () => {
  beforeEach(() => {
    endSession();
    signIn([
      'brands:read',
      'brands:create',
      'brands:update',
      'brands:publish',
      'brands:block',
      'brands:unblock',
      'brands:delete',
    ]);
  });

  it('shows the brand on its own page with every detail', async () => {
    serveBrands();
    renderPage('/brands/b1');

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Delta Audio' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Listed, from India.')).toBeInTheDocument();
    expect(screen.getByText('delta-audio')).toBeInTheDocument();
    expect(screen.getByText(/Studio headphones and speakers/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'https://delta.example.com' })).toHaveAttribute(
      'href',
      'https://delta.example.com',
    );
    const facts = screen.getByText('Country of origin').closest('dl');
    if (!facts) throw new Error('The details list is missing');
    expect(within(facts).getByText('India')).toBeInTheDocument();
    expect(within(facts).getByText('Yes')).toBeInTheDocument();
    expect(within(facts).getByText('7')).toBeInTheDocument();
    expect(within(facts).getByText('Added')).toBeInTheDocument();
    expect(within(facts).getByText('Last changed')).toBeInTheDocument();
  });

  it('shows a breadcrumb back to the list', async () => {
    serveBrands();
    renderPage('/brands/b1');

    await screen.findByRole('heading', { level: 1, name: 'Delta Audio' });
    const crumbs = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
    expect(crumbs.getByRole('link', { name: 'Brands' })).toHaveAttribute('href', '/brands');
    expect(crumbs.getByText('Delta Audio')).toHaveAttribute('aria-current', 'page');
  });

  it('says so when there is no description', async () => {
    serveBrands();
    renderPage('/brands/b2');

    expect(await screen.findByText('No description yet.')).toBeInTheDocument();
  });

  it('explains why a blocked brand is blocked', async () => {
    serveBrands();
    renderPage('/brands/b3');

    expect(await screen.findByText('This brand is blocked')).toBeInTheDocument();
    expect(screen.getByText(/Counterfeit goods/)).toBeInTheDocument();
  });

  it('only offers the changes that fit the status', async () => {
    serveBrands();

    // A listed brand can't be deleted until it is unlisted.
    const first = renderPage('/brands/b1');
    await screen.findByRole('heading', { level: 1, name: 'Delta Audio' });
    expect(buttonNames()).toEqual(expect.arrayContaining(['Edit', 'Unlist', 'Block']));
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
    first.unmount();

    const second = renderPage('/brands/b2');
    await screen.findByRole('heading', { level: 1, name: 'Bravo' });
    expect(buttonNames()).toEqual(expect.arrayContaining(['Edit', 'List', 'Block', 'Delete']));
    second.unmount();

    renderPage('/brands/b3');
    await screen.findByRole('heading', { level: 1, name: 'Charlie' });
    expect(buttonNames()).toEqual(expect.arrayContaining(['Edit', 'Unblock', 'Delete']));
    expect(screen.queryByRole('button', { name: 'Block' })).not.toBeInTheDocument();
  });

  it('lists an unlisted brand with one click and reports it', async () => {
    serveBrands();
    let listedCalls = 0;
    server.use(
      http.post(`${API}/brands/b2/list`, () => {
        listedCalls += 1;
        return HttpResponse.json({ data: { ...unlisted, status: 'LISTED' } });
      }),
    );
    renderPage('/brands/b2');

    await userEvent.click(await screen.findByRole('button', { name: 'List' }));

    expect(await screen.findByText('Bravo is now listed')).toBeInTheDocument();
    expect(listedCalls).toBe(1);
  });

  it('shows the server message when a change is refused', async () => {
    serveBrands();
    server.use(
      http.post(`${API}/brands/b1/unlist`, () =>
        HttpResponse.json(
          { error: { code: 'BUSINESS_RULE_VIOLATION', message: 'This brand is blocked.' } },
          { status: 422 },
        ),
      ),
    );
    renderPage('/brands/b1');

    await userEvent.click(await screen.findByRole('button', { name: 'Unlist' }));

    expect(await screen.findByText('This brand is blocked.')).toBeInTheDocument();
  });

  it('blocks a brand only after a reason is given', async () => {
    serveBrands();
    let sent: unknown;
    server.use(
      http.post(`${API}/brands/b2/block`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ data: { ...unlisted, status: 'BLOCKED' } });
      }),
    );
    renderPage('/brands/b2');

    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Block' }));
    expect(screen.getByRole('button', { name: 'Block brand' })).toBeDisabled();
    await user.type(screen.getByLabelText('Reason'), 'Counterfeit goods');
    await user.click(screen.getByRole('button', { name: 'Block brand' }));

    expect(await screen.findByText('Bravo is blocked')).toBeInTheDocument();
    expect(sent).toEqual({ reason: 'Counterfeit goods' });
  });

  it('opens the edit form for the brand', async () => {
    serveBrands();
    renderPage('/brands/b1');

    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));

    expect(await screen.findByRole('dialog', { name: 'Edit brand' })).toBeInTheDocument();
  });

  it('deletes a brand after a confirmation and goes back to the list', async () => {
    serveBrands();
    let deleted = false;
    server.use(
      http.delete(`${API}/brands/b2`, () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage('/brands/b2');

    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(deleted).toBe(false);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Brands list')).toBeInTheDocument();
    expect(deleted).toBe(true);
    expect(screen.queryByText('Brand not found')).not.toBeInTheDocument();
  });

  it('answers with a not found screen for a brand that does not exist', async () => {
    serveBrands();
    renderPage('/brands/nope');

    expect(await screen.findByText('Brand not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to brands' })).toHaveAttribute('href', '/brands');
  });

  it('shows the error and tries again on request', async () => {
    serveBrands();
    let calls = 0;
    server.use(
      http.get(`${API}/brands/b1`, () => {
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json(
            { error: { code: 'INTERNAL', message: 'Something broke' } },
            { status: 500 },
          );
        }
        return HttpResponse.json({ data: listed });
      }),
    );
    renderPage('/brands/b1');

    expect(await screen.findByText('Could not load the brand')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Delta Audio' }),
    ).toBeInTheDocument();
  });

  it('hides every write action from an admin who can only read', async () => {
    endSession();
    signIn(['brands:read']);
    serveBrands();
    renderPage('/brands/b2');

    await screen.findByRole('heading', { level: 1, name: 'Bravo' });
    for (const name of ['Edit', 'List', 'Unlist', 'Unblock', 'Block', 'Delete']) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    }
  });
});
