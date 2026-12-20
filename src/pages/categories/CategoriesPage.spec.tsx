import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CategoryDto } from '@/entities/category';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { CategoriesPage } from './CategoriesPage';

const API = 'http://api.test/api/v1/admin';

const category = (overrides: Partial<CategoryDto>): CategoryDto => ({
  id: 'c1',
  name: 'Footwear',
  slug: 'footwear',
  description: null,
  image: null,
  parentId: null,
  ancestors: [],
  depth: 1,
  childCount: 0,
  sortOrder: 0,
  isActive: true,
  version: 1,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-15T00:00:00.000Z',
  ...overrides,
});

/** Top level, active, has a subcategory. */
const footwear = category({
  description: 'Shoes, sandals and boots for every day.',
  childCount: 1,
});
/** Second level, inactive, no subcategories. */
const running = category({
  id: 'c2',
  name: 'Running',
  slug: 'running',
  parentId: 'c1',
  ancestors: [{ id: 'c1', name: 'Footwear', slug: 'footwear' }],
  depth: 2,
  isActive: false,
});
/** Third level, the deepest allowed: no subcategory can be added under it. */
const trail = category({
  id: 'c3',
  name: 'Trail',
  slug: 'trail',
  parentId: 'c2',
  ancestors: [
    { id: 'c1', name: 'Footwear', slug: 'footwear' },
    { id: 'c2', name: 'Running', slug: 'running' },
  ],
  depth: 3,
});

const summary = { total: 3, active: 2, inactive: 1 };
const tree = [
  { id: 'c1', name: 'Footwear', slug: 'footwear', parentId: null, depth: 1, path: 'Footwear' },
  {
    id: 'c2',
    name: 'Running',
    slug: 'running',
    parentId: 'c1',
    depth: 2,
    path: 'Footwear › Running',
  },
  {
    id: 'c3',
    name: 'Trail',
    slug: 'trail',
    parentId: 'c2',
    depth: 3,
    path: 'Footwear › Running › Trail',
  },
].map((node) => ({ ...node, isActive: true }));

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

/** Serves the list from `rows` (filtered by ?active=) and records the query strings it was asked for. */
function serveCategories(rows: CategoryDto[], seen: URLSearchParams[] = []) {
  server.use(
    http.get(`${API}/categories/summary`, () => HttpResponse.json({ data: summary })),
    http.get(`${API}/categories/tree`, () => HttpResponse.json({ data: tree })),
    http.get(`${API}/categories`, ({ request }) => {
      const params = new URL(request.url).searchParams;
      seen.push(params);
      const active = params.get('active');
      const parent = params.get('parentId');
      const byState = active ? rows.filter((row) => String(row.isActive) === active) : rows;
      const shown =
        parent === null
          ? byState
          : byState.filter((row) => row.parentId === (parent === 'root' ? null : parent));
      return HttpResponse.json({ data: shown, meta: meta(shown.length) });
    }),
  );
  return seen;
}

/** Opens a row's three-dots menu and picks one of its items. */
async function chooseAction(name: string, item: string) {
  await userEvent.click(screen.getByRole('button', { name: `Actions for ${name}` }));
  await userEvent.click(await screen.findByRole('menuitem', { name: item }));
}

/** The labels in a row's three-dots menu, in order. */
async function menuItemsOf(name: string): Promise<string[]> {
  await userEvent.click(screen.getByRole('button', { name: `Actions for ${name}` }));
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

describe('CategoriesPage', () => {
  beforeEach(() => {
    endSession();
    signIn([
      'categories:read',
      'categories:create',
      'categories:update',
      'categories:publish',
      'categories:delete',
    ]);
  });

  it('lists categories with their state and parent, and shows the counts', async () => {
    serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />);

    expect(await screen.findByText('Running')).toBeInTheDocument();
    expect(bodyRows()).toHaveLength(3);
    expect(within(rowAt(0)).getByText('Top level')).toBeInTheDocument();
    expect(within(rowAt(0)).getByText('Active')).toBeInTheDocument();
    expect(within(rowAt(1)).getByText('Inactive')).toBeInTheDocument();
    expect(within(rowAt(1)).getByText('Footwear')).toBeInTheDocument();
    expect(within(rowAt(2)).getByText('Footwear › Running')).toBeInTheDocument();
    expect(await screen.findByText('3 categories: 2 active, 1 inactive.')).toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: /Inactive\s*1/ })).toBeInTheDocument();
  });

  it('shows each description, or a dash when there is none', async () => {
    serveCategories([footwear, running]);
    renderWithProviders(<CategoriesPage />);

    expect(await screen.findByRole('columnheader', { name: 'Description' })).toBeInTheDocument();
    expect(within(rowAt(0)).getByText(/Shoes, sandals and boots/)).toBeInTheDocument();
    expect(within(rowAt(1)).queryByText(/Shoes, sandals/)).not.toBeInTheDocument();
  });

  it('asks the API for one state when a tab is chosen', async () => {
    const seen = serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Footwear', { selector: 'a' });

    await userEvent.click(screen.getByRole('tab', { name: /Inactive/ }));

    await vi.waitFor(() => {
      expect(bodyRows()).toHaveLength(1);
    });
    expect(seen.at(-1)?.get('active')).toBe('false');
    expect(seen.at(-1)?.get('page')).toBe('1');
  });

  it('asks only for the top level when that parent filter is chosen', async () => {
    const seen = serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    await userEvent.click(screen.getByRole('button', { name: 'Show' }));
    await userEvent.click(await screen.findByRole('option', { name: 'Top level only' }));

    await vi.waitFor(() => {
      expect(seen.at(-1)?.get('parentId')).toBe('root');
    });
  });

  it('asks for the chosen number of rows per page and goes back to the first page', async () => {
    const seen = serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />, { route: '/categories?page=2' });
    await screen.findByText('Footwear', { selector: 'a' });

    await userEvent.click(screen.getByRole('button', { name: 'Per page' }));
    await userEvent.click(await screen.findByRole('option', { name: '50' }));

    await vi.waitFor(() => {
      expect(seen.at(-1)?.get('limit')).toBe('50');
    });
    expect(seen.at(-1)?.get('page')).toBe('1');
  });

  it('starts with 10 rows per page', async () => {
    const seen = serveCategories([footwear]);
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Footwear', { selector: 'a' });

    expect(seen.at(0)?.get('limit')).toBe('10');
    expect(screen.getByRole('button', { name: 'Per page' })).toHaveTextContent('10');
  });

  it('offers the categories that can hold subcategories as parent filters', async () => {
    serveCategories([footwear]);
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Footwear', { selector: 'a' });

    await userEvent.click(screen.getByRole('button', { name: 'Show' }));
    const list = await screen.findByRole('listbox', { name: 'Show' });

    expect(
      await within(list).findByRole('option', { name: 'Inside Footwear' }),
    ).toBeInTheDocument();
    expect(within(list).getByRole('option', { name: 'Inside Footwear › Running' })).toBeVisible();
    // Third-level categories can't have subcategories, so they are no use as a filter.
    expect(within(list).queryByRole('option', { name: /Trail/ })).not.toBeInTheDocument();
  });

  it('reads the filters and search from the URL', async () => {
    const seen = serveCategories([footwear, running]);
    renderWithProviders(<CategoriesPage />, {
      route: '/categories?state=INACTIVE&parent=c1&q=run',
    });

    expect(await screen.findByText('Running')).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(seen.at(-1)?.get('q')).toBe('run');
    });
    expect(seen.at(-1)?.get('active')).toBe('false');
    expect(seen.at(-1)?.get('parentId')).toBe('c1');
  });

  it('shows an empty state with a way to add the first category', async () => {
    serveCategories([]);
    renderWithProviders(<CategoriesPage />);

    expect(await screen.findByText('No categories yet')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /Add category/ }).length).toBeGreaterThan(0);
  });

  it('says so when a filter matches nothing', async () => {
    serveCategories([footwear]);
    renderWithProviders(<CategoriesPage />, { route: '/categories?state=INACTIVE' });

    expect(await screen.findByText('No categories match')).toBeInTheDocument();
  });

  it('shows the error and tries again on request', async () => {
    let calls = 0;
    server.use(
      http.get(`${API}/categories/summary`, () => HttpResponse.json({ data: summary })),
      http.get(`${API}/categories/tree`, () => HttpResponse.json({ data: tree })),
      http.get(`${API}/categories`, () => {
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json(
            { error: { code: 'INTERNAL', message: 'Something broke' } },
            { status: 500 },
          );
        }
        return HttpResponse.json({ data: [footwear], meta: meta(1) });
      }),
    );
    renderWithProviders(<CategoriesPage />);

    expect(await screen.findByText('Could not load the categories')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByText('Footwear')).toBeInTheDocument();
  });

  it('only offers the changes that fit each category', async () => {
    serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    // Delete is always there (a parent takes its subcategories with it); active / inactive is the
    // switch in the Status column, not a menu item.
    expect(await menuItemsOf('Footwear')).toEqual([
      'View details',
      'Add subcategory',
      'Edit',
      'Delete',
    ]);
    expect(await menuItemsOf('Running')).toEqual([
      'View details',
      'Add subcategory',
      'Edit',
      'Delete',
    ]);
    // Third level: the tree can't go deeper.
    expect(await menuItemsOf('Trail')).toEqual(['View details', 'Edit', 'Delete']);
  });

  it('shows a switch in each row that matches the state of the category', async () => {
    serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    expect(within(rowAt(0)).getByRole('switch', { name: 'Footwear is active' })).toBeChecked();
    expect(within(rowAt(1)).getByRole('switch', { name: 'Running is active' })).not.toBeChecked();
  });

  it('activates an inactive category from its switch and reports it', async () => {
    serveCategories([footwear, running, trail]);
    let activated = false;
    server.use(
      http.post(`${API}/categories/c2/activate`, () => {
        activated = true;
        return HttpResponse.json({ data: { ...running, isActive: true } });
      }),
    );
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    await userEvent.click(screen.getByRole('switch', { name: 'Running is active' }));

    expect(await screen.findByText('Running is now active')).toBeInTheDocument();
    expect(activated).toBe(true);
  });

  it('deactivates a category from its switch and reports it', async () => {
    serveCategories([footwear, running, trail]);
    server.use(
      http.post(`${API}/categories/c3/deactivate`, () =>
        HttpResponse.json({ data: { ...trail, isActive: false } }),
      ),
    );
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    await userEvent.click(screen.getByRole('switch', { name: 'Trail is active' }));

    expect(await screen.findByText('Trail is now inactive')).toBeInTheDocument();
  });

  it('shows the server message when a change is refused', async () => {
    serveCategories([footwear, running, trail]);
    server.use(
      http.post(`${API}/categories/c2/activate`, () =>
        HttpResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Category not found' } },
          { status: 404 },
        ),
      ),
    );
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    await userEvent.click(screen.getByRole('switch', { name: 'Running is active' }));

    expect(await screen.findByText('Category not found')).toBeInTheDocument();
  });

  it('opens the add form under the chosen category', async () => {
    serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    await chooseAction('Footwear', 'Add subcategory');

    expect(await screen.findByRole('dialog', { name: 'Add category' })).toBeInTheDocument();
    const parent = screen.getByRole('button', { name: 'Parent category' });
    await vi.waitFor(() => {
      expect(parent).toHaveTextContent('Footwear');
    });
  });

  it('deletes after a confirmation', async () => {
    serveCategories([footwear, running, trail]);
    let deleted = false;
    server.use(
      http.delete(`${API}/categories/c2`, () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    const user = userEvent.setup();
    await chooseAction('Running', 'Delete');
    expect(deleted).toBe(false);
    await user.click(screen.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Running was deleted')).toBeInTheDocument();
    expect(deleted).toBe(true);
  });

  it('shows the server message when a delete is refused', async () => {
    serveCategories([footwear, running, trail]);
    server.use(
      http.delete(`${API}/categories/c2`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'BUSINESS_RULE_VIOLATION',
              message: 'Products still use this category.',
            },
          },
          { status: 422 },
        ),
      ),
    );
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    await chooseAction('Running', 'Delete');
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Products still use this category.')).toBeInTheDocument();
  });

  it('warns that subcategories go with the category, then deletes it', async () => {
    serveCategories([footwear, running, trail]);
    let deleted = false;
    server.use(
      http.delete(`${API}/categories/c1`, () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    await chooseAction('Footwear', 'Delete');

    expect(await screen.findByText('Its subcategories are deleted too')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('Footwear was deleted')).toBeInTheDocument();
    expect(deleted).toBe(true);
  });

  it('gives no subcategory warning for a category without subcategories', async () => {
    serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />);
    await screen.findByText('Running');

    await chooseAction('Running', 'Delete');

    expect(await screen.findByRole('dialog', { name: 'Delete Running?' })).toBeInTheDocument();
    expect(screen.queryByText('Its subcategories are deleted too')).not.toBeInTheDocument();
  });

  it('opens the page of the category from View details', async () => {
    serveCategories([footwear, running, trail]);
    renderWithProviders(
      <Routes>
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/categories/:id" element={<p>Page of category</p>} />
      </Routes>,
      { route: '/categories' },
    );
    await screen.findByText('Running');

    await chooseAction('Running', 'View details');

    expect(await screen.findByText('Page of category')).toBeInTheDocument();
  });

  it('links each category name to its page', async () => {
    serveCategories([footwear, running]);
    renderWithProviders(<CategoriesPage />);

    const link = await screen.findByRole('link', { name: 'Running' });
    expect(link).toHaveAttribute('href', '/categories/c2');
  });

  it('hides every write action from an admin who can only read', async () => {
    endSession();
    signIn(['categories:read']);
    serveCategories([footwear, running, trail]);
    renderWithProviders(<CategoriesPage />);

    expect(await screen.findByText('Running')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Add category/ })).not.toBeInTheDocument();
    // Looking is allowed for everyone; nothing else is in the menu.
    expect(await menuItemsOf('Footwear')).toEqual(['View details']);
    // The status is shown, but only an admin who may write gets the switch.
    expect(within(rowAt(0)).getByText('Active')).toBeInTheDocument();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
  });
});
