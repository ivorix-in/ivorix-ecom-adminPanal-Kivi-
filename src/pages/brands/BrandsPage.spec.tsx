import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BrandDto } from '@/entities/brand';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { BrandsPage } from './BrandsPage';

const API = 'http://api.test/api/v1/admin';

const brand = (overrides: Partial<BrandDto>): BrandDto => ({
  id: 'b1',
  name: 'Acme Sports',
  slug: 'acme-sports',
  description: null,
  logo: null,
  websiteUrl: null,
  origin: 'India',
  isFeatured: false,
  sortOrder: 0,
  status: 'LISTED',
  blockedReason: null,
  blockedAt: null,
  version: 1,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-15T00:00:00.000Z',
  ...overrides,
});

const acme = brand({});
const bravo = brand({ id: 'b2', name: 'Bravo', slug: 'bravo', status: 'UNLISTED', origin: null });
const charlie = brand({
  id: 'b3',
  name: 'Charlie',
  slug: 'charlie',
  status: 'BLOCKED',
  blockedReason: 'Counterfeit goods',
});

const delta = brand({
  id: 'b4',
  name: 'Delta Audio',
  slug: 'delta-audio',
  description: 'Studio headphones and speakers for people who care how music sounds.',
  websiteUrl: 'https://delta.example.com',
  isFeatured: true,
  sortOrder: 7,
});

const summary = { total: 3, listed: 1, unlisted: 1, blocked: 1 };
const meta = (total: number) => ({
  page: 1,
  limit: 10,
  total,
  totalPages: Math.max(1, Math.ceil(total / 10)),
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

/** Serves the list from `rows` (filtered by ?status=) and records the query strings it was asked for. */
function serveBrands(rows: BrandDto[], seen: URLSearchParams[] = []) {
  server.use(
    http.get(`${API}/brands/summary`, () => HttpResponse.json({ data: summary })),
    http.get(`${API}/brands`, ({ request }) => {
      const params = new URL(request.url).searchParams;
      seen.push(params);
      const status = params.get('status');
      const shown = status ? rows.filter((row) => row.status === status) : rows;
      return HttpResponse.json({ data: shown, meta: meta(shown.length) });
    }),
  );
  return seen;
}

/** Opens a row's three-dots menu and picks one of its items. */
async function chooseAction(brandName: string, item: string) {
  await userEvent.click(screen.getByRole('button', { name: `Actions for ${brandName}` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: item }));
}

/** The labels in a row's three-dots menu, in order. */
async function menuItemsOf(brandName: string): Promise<string[]> {
  await userEvent.click(screen.getByRole('button', { name: `Actions for ${brandName}` }));
  const menu = await screen.findByRole('menu');
  const labels = within(menu)
    .getAllByRole('menuitem')
    .map((item) => item.textContent);
  await userEvent.keyboard('{Escape}');
  return labels;
}

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1);
const rowAt = (index: number): HTMLElement => {
  const row = bodyRows()[index];
  if (!row) throw new Error(`No table row at ${String(index)}`);
  return row;
};

describe('BrandsPage', () => {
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

  it('lists brands with their status and shows the counts', async () => {
    serveBrands([acme, bravo, charlie]);
    renderWithProviders(<BrandsPage />);

    expect(await screen.findByText('Acme Sports')).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(3);
    expect(within(rowAt(0)).getByText('Listed')).toBeInTheDocument();
    expect(within(rowAt(2)).getByText('Blocked')).toBeInTheDocument();
    expect(within(rowAt(2)).getByText('Counterfeit goods')).toBeInTheDocument();
    expect(
      await screen.findByText('3 brands: 1 listed, 1 unlisted, 1 blocked.'),
    ).toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: /Blocked\s*1/ })).toBeInTheDocument();
  });

  it('asks the API for one status when a tab is chosen', async () => {
    const seen = serveBrands([acme, bravo, charlie]);
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Acme Sports');

    await userEvent.click(screen.getByRole('tab', { name: /Blocked/ }));

    expect(await screen.findByText('Counterfeit goods')).toBeInTheDocument();
    expect(screen.queryByText('Acme Sports')).not.toBeInTheDocument();
    expect(seen.at(-1)?.get('status')).toBe('BLOCKED');
    expect(seen.at(-1)?.get('page')).toBe('1');
  });

  it('reads the filter and search from the URL', async () => {
    const seen = serveBrands([acme, bravo, charlie]);
    renderWithProviders(<BrandsPage />, { route: '/brands?status=UNLISTED&q=bra' });

    expect(await screen.findByText('Bravo')).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(seen.at(-1)?.get('q')).toBe('bra');
    });
    expect(seen.at(-1)?.get('status')).toBe('UNLISTED');
  });

  it('shows an empty state with a way to add the first brand', async () => {
    serveBrands([]);
    renderWithProviders(<BrandsPage />);

    expect(await screen.findByText('No brands yet')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Add brand/ }).length).toBeGreaterThan(0);
  });

  it('says so when a filter matches nothing', async () => {
    serveBrands([acme]);
    renderWithProviders(<BrandsPage />, { route: '/brands?status=BLOCKED' });

    expect(await screen.findByText('No brands match')).toBeInTheDocument();
  });

  it('shows the error and tries again on request', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/brands/summary`, () => HttpResponse.json({ data: summary })),
      http.get(`${API}/brands`, () => {
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json(
            { error: { code: 'INTERNAL', message: 'Something broke' } },
            { status: 500 },
          );
        }
        return HttpResponse.json({ data: [acme], meta: meta(1) });
      }),
    );
    renderWithProviders(<BrandsPage />);

    expect(await screen.findByText('Could not load the brands')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Acme Sports')).toBeInTheDocument();
  });

  it('only offers the changes that fit each status', async () => {
    serveBrands([acme, bravo, charlie]);
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Acme Sports');

    // Listed / unlisted is the switch in the Status column, so it is not in the menu.
    expect(await menuItemsOf('Acme Sports')).toEqual(['View details', 'Edit', 'Block']);
    expect(await menuItemsOf('Bravo')).toEqual(['View details', 'Edit', 'Block', 'Delete']);
    expect(await menuItemsOf('Charlie')).toEqual(['View details', 'Edit', 'Unblock', 'Delete']);
  });

  it('shows a switch for listed and unlisted brands, and none for a blocked one', async () => {
    serveBrands([acme, bravo, charlie]);
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Acme Sports');

    expect(within(rowAt(0)).getByRole('switch', { name: 'Acme Sports is listed' })).toBeChecked();
    expect(within(rowAt(1)).getByRole('switch', { name: 'Bravo is listed' })).not.toBeChecked();
    expect(within(rowAt(2)).queryByRole('switch')).not.toBeInTheDocument();
    expect(within(rowAt(2)).getByText('Blocked')).toBeInTheDocument();
  });

  it('lists an unlisted brand from its switch and reports it', async () => {
    serveBrands([acme, bravo, charlie]);
    let listed = false;
    server.use(
      http.post(`${API}/brands/b2/list`, () => {
        listed = true;
        return HttpResponse.json({ data: { ...bravo, status: 'LISTED' } });
      }),
    );
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Bravo');

    await userEvent.click(screen.getByRole('switch', { name: 'Bravo is listed' }));

    expect(await screen.findByText('Bravo is now listed')).toBeInTheDocument();
    expect(listed).toBe(true);
  });

  it('unlists a listed brand from its switch and reports it', async () => {
    serveBrands([acme, bravo, charlie]);
    server.use(
      http.post(`${API}/brands/b1/unlist`, () =>
        HttpResponse.json({ data: { ...acme, status: 'UNLISTED' } }),
      ),
    );
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Acme Sports');

    await userEvent.click(screen.getByRole('switch', { name: 'Acme Sports is listed' }));

    expect(await screen.findByText('Acme Sports is now unlisted')).toBeInTheDocument();
  });

  it('shows the server message when a change is refused', async () => {
    serveBrands([acme, bravo, charlie]);
    server.use(
      http.post(`${API}/brands/b2/list`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'BUSINESS_RULE_VIOLATION',
              message: 'This brand is blocked. Unblock it before listing it.',
            },
          },
          { status: 422 },
        ),
      ),
    );
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Bravo');

    await userEvent.click(screen.getByRole('switch', { name: 'Bravo is listed' }));

    expect(
      await screen.findByText('This brand is blocked. Unblock it before listing it.'),
    ).toBeInTheDocument();
  });

  it('blocks a brand only after a reason is given', async () => {
    serveBrands([acme, bravo, charlie]);
    let sent: unknown;
    server.use(
      http.post(`${API}/brands/b2/block`, async ({ request }) => {
        sent = await request.json();
        return HttpResponse.json({ data: { ...bravo, status: 'BLOCKED' } });
      }),
    );
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Bravo');

    const user = userEvent.setup();
    await chooseAction('Bravo', 'Block');
    expect(screen.getByRole('button', { name: 'Block brand' })).toBeDisabled();
    await user.type(screen.getByLabelText('Reason'), 'Counterfeit goods');
    await user.click(screen.getByRole('button', { name: 'Block brand' }));

    expect(await screen.findByText('Bravo is blocked')).toBeInTheDocument();
    expect(sent).toEqual({ reason: 'Counterfeit goods' });
  });

  it('deletes after a confirmation', async () => {
    serveBrands([acme, bravo, charlie]);
    let deleted = false;
    server.use(
      http.delete(`${API}/brands/b2`, () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Bravo');

    const user = userEvent.setup();
    await chooseAction('Bravo', 'Delete');
    expect(deleted).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Bravo was deleted')).toBeInTheDocument();
    expect(deleted).toBe(true);
  });

  it('shows each brand description in the table, or a dash when there is none', async () => {
    serveBrands([delta, bravo]);
    renderWithProviders(<BrandsPage />);

    expect(await screen.findByRole('columnheader', { name: 'Description' })).toBeInTheDocument();
    expect(within(rowAt(0)).getByText(/Studio headphones and speakers/)).toBeInTheDocument();
    expect(within(rowAt(1)).queryByText(/Studio headphones/)).not.toBeInTheDocument();
  });

  it('always shows the page numbers, and asks for the page that is chosen', async () => {
    const seen: URLSearchParams[] = [];
    server.use(
      http.get(`${API}/brands/summary`, () => HttpResponse.json({ data: summary })),
      http.get(`${API}/brands`, ({ request }) => {
        const params = new URL(request.url).searchParams;
        seen.push(params);
        return HttpResponse.json({
          data: [acme],
          meta: { page: Number(params.get('page') ?? 1), limit: 10, total: 25, totalPages: 3 },
        });
      }),
    );
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Acme Sports');

    expect(screen.getByRole('button', { name: 'Page 3' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Page 2' }));

    await vi.waitFor(() => {
      expect(seen.at(-1)?.get('page')).toBe('2');
    });
  });

  it('shows page 1 of 1 when everything fits on one page', async () => {
    serveBrands([acme]);
    renderWithProviders(<BrandsPage />);
    await screen.findByText('Acme Sports');

    expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
  });

  it('opens the page of the brand from View details', async () => {
    serveBrands([delta]);
    renderWithProviders(
      <Routes>
        <Route path="/brands" element={<BrandsPage />} />
        <Route path="/brands/:id" element={<p>Page of brand</p>} />
      </Routes>,
      { route: '/brands' },
    );
    await screen.findByText('Delta Audio');

    await chooseAction('Delta Audio', 'View details');

    expect(await screen.findByText('Page of brand')).toBeInTheDocument();
  });

  it('links each brand name to its page', async () => {
    serveBrands([delta]);
    renderWithProviders(<BrandsPage />);

    const link = await screen.findByRole('link', { name: 'Delta Audio' });
    expect(link).toHaveAttribute('href', '/brands/b4');
  });

  it('offers only the changes the role allows', async () => {
    endSession();
    signIn(['brands:read', 'brands:publish', 'brands:block']);
    serveBrands([acme]);
    renderWithProviders(<BrandsPage />);

    expect(await screen.findByText('Acme Sports')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add brand/ })).not.toBeInTheDocument();
    expect(screen.getByRole('switch')).toBeInTheDocument();
    expect(await menuItemsOf('Acme Sports')).toEqual(['View details', 'Block']);
  });

  it('hides every write action from an admin who can only read', async () => {
    endSession();
    signIn(['brands:read']);
    serveBrands([acme, bravo, charlie]);
    renderWithProviders(<BrandsPage />);

    expect(await screen.findByText('Acme Sports')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add brand/ })).not.toBeInTheDocument();
    // Looking is allowed for everyone; nothing else is in the menu.
    expect(await menuItemsOf('Acme Sports')).toEqual(['View details']);
    // The status is shown, but only an admin who may write gets the switch.
    expect(within(rowAt(0)).getByText('Listed')).toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });
});
