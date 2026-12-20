import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CategoryDto } from '@/entities/category';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { CategoryDetailsPage } from './CategoryDetailsPage';

const API = 'http://api.test/api/v1/admin';

const category = (overrides: Partial<CategoryDto>): CategoryDto => ({
  id: 'c1',
  name: 'Footwear',
  slug: 'footwear',
  description: 'Shoes, sandals and boots for every day.',
  image: null,
  parentId: null,
  ancestors: [],
  depth: 1,
  childCount: 2,
  sortOrder: 3,
  isActive: true,
  version: 1,
  createdAt: '2030-01-01T10:00:00.000Z',
  updatedAt: '2030-01-15T10:00:00.000Z',
  ...overrides,
});

const footwear = category({});
const running = category({
  id: 'c2',
  name: 'Running',
  slug: 'running',
  description: 'Cushioned shoes for road and track.',
  parentId: 'c1',
  ancestors: [{ id: 'c1', name: 'Footwear', slug: 'footwear' }],
  depth: 2,
  childCount: 1,
  sortOrder: 0,
  isActive: false,
});
const sandals = category({
  id: 'c4',
  name: 'Sandals',
  slug: 'sandals',
  description: null,
  parentId: 'c1',
  ancestors: [{ id: 'c1', name: 'Footwear', slug: 'footwear' }],
  depth: 2,
  childCount: 0,
  sortOrder: 1,
});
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
  childCount: 0,
});
const all = [footwear, running, sandals, trail];

const tree = all.map((row) => ({
  id: row.id,
  name: row.name,
  slug: row.slug,
  parentId: row.parentId,
  depth: row.depth,
  path: [...row.ancestors.map((a) => a.name), row.name].join(' › '),
  isActive: row.isActive,
}));

const meta = (total: number) => ({ page: 1, limit: 100, total, totalPages: 1 });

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

/** Serves every category by id, and the list filtered by `parentId`; records the list queries. */
function serveCategories(rows: CategoryDto[] = all, seen: URLSearchParams[] = []) {
  server.use(
    http.get(`${API}/categories/tree`, () => HttpResponse.json({ data: tree })),
    http.get(`${API}/categories/:id`, ({ params }) => {
      const found = rows.find((row) => row.id === params.id);
      return found
        ? HttpResponse.json({ data: found })
        : HttpResponse.json(
            { error: { code: 'NOT_FOUND', message: 'Category not found' } },
            { status: 404 },
          );
    }),
    http.get(`${API}/categories`, ({ request }) => {
      const params = new URL(request.url).searchParams;
      seen.push(params);
      const children = rows.filter((row) => row.parentId === params.get('parentId'));
      return HttpResponse.json({ data: children, meta: meta(children.length) });
    }),
  );
  return seen;
}

const at = (list: HTMLElement[], index: number): HTMLElement => {
  const item = list[index];
  if (!item) throw new Error(`Nothing at ${String(index)}`);
  return item;
};

function renderPage(route: string) {
  return renderWithProviders(
    <Routes>
      <Route path="/categories/:id" element={<CategoryDetailsPage />} />
      <Route path="/categories" element={<p>Categories list</p>} />
    </Routes>,
    { route },
  );
}

describe('CategoryDetailsPage', () => {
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

  it('shows the category on its own page with all its details', async () => {
    serveCategories();
    renderPage('/categories/c2');

    expect(await screen.findByRole('heading', { level: 1, name: 'Running' })).toBeInTheDocument();
    expect(screen.getByText('A subcategory of Footwear.')).toBeInTheDocument();
    expect(screen.getByText('Cushioned shoes for road and track.')).toBeInTheDocument();
    expect(screen.getByText('running')).toBeInTheDocument();
    expect(screen.getByText('Inactive')).toBeInTheDocument();
    const facts = screen.getByText('Where it sits').closest('dl');
    if (!facts) throw new Error('The details list is missing');
    expect(within(facts).getByText('Footwear › Running')).toBeInTheDocument();
    expect(within(facts).getByText('Level')).toBeInTheDocument();
    expect(within(facts).getByText('Sort order')).toBeInTheDocument();
    expect(within(facts).getByText('Added')).toBeInTheDocument();
    expect(within(facts).getByText('Last changed')).toBeInTheDocument();
  });

  it('says so when there is no description', async () => {
    serveCategories();
    renderPage('/categories/c4');

    expect(await screen.findByText('No description yet.')).toBeInTheDocument();
  });

  it('shows a breadcrumb back through the parents', async () => {
    serveCategories();
    renderPage('/categories/c3');

    await screen.findByRole('heading', { level: 1, name: 'Trail' });
    const crumbs = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
    expect(crumbs.getByRole('link', { name: 'Categories' })).toHaveAttribute('href', '/categories');
    expect(crumbs.getByRole('link', { name: 'Footwear' })).toHaveAttribute(
      'href',
      '/categories/c1',
    );
    expect(crumbs.getByRole('link', { name: 'Running' })).toHaveAttribute('href', '/categories/c2');
    expect(crumbs.getByText('Trail')).toHaveAttribute('aria-current', 'page');
  });

  it('lists the subcategories in a table, asking for the direct children only', async () => {
    const seen = serveCategories();
    renderPage('/categories/c1');

    expect(await screen.findByRole('heading', { name: 'Subcategories (2)' })).toBeInTheDocument();
    const table = await screen.findByRole('table');
    expect(within(table).getByRole('columnheader', { name: 'Description' })).toBeInTheDocument();
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows).toHaveLength(2);
    expect(within(at(rows, 0)).getByText('Running')).toBeInTheDocument();
    expect(within(at(rows, 0)).getByText('Cushioned shoes for road and track.')).toBeVisible();
    expect(within(at(rows, 0)).getByText('Inactive')).toBeInTheDocument();
    expect(within(at(rows, 1)).getByText('Sandals')).toBeInTheDocument();
    expect(within(at(rows, 1)).getByText('Active')).toBeInTheDocument();

    const asked = seen.filter((params) => params.get('parentId') === 'c1');
    expect(asked.at(-1)?.get('sort')).toBe('sortOrder');
  });

  it('opens a subcategory on its own page from the table', async () => {
    serveCategories();
    renderPage('/categories/c1');

    const link = await screen.findByRole('link', { name: 'Running' });
    expect(link).toHaveAttribute('href', '/categories/c2');
    await userEvent.click(link);

    expect(await screen.findByRole('heading', { level: 1, name: 'Running' })).toBeInTheDocument();
    expect(screen.getByText('A subcategory of Footwear.')).toBeInTheDocument();
  });

  it('shows an empty state with a way to add the first subcategory', async () => {
    serveCategories();
    renderPage('/categories/c4');

    expect(await screen.findByText('No subcategories yet')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Add subcategory' }).length).toBeGreaterThan(0);
  });

  it('offers no subcategory on the deepest level, and says why', async () => {
    serveCategories();
    renderPage('/categories/c3');

    expect(await screen.findByText(/deepest level \(3\)/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Add subcategory' })).not.toBeInTheDocument();
  });

  it('answers with a not found screen for a category that does not exist', async () => {
    serveCategories();
    renderPage('/categories/nope');

    expect(await screen.findByText('Category not found')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to categories' })).toHaveAttribute(
      'href',
      '/categories',
    );
  });

  it('shows the error and tries again on request', async () => {
    serveCategories();
    let calls = 0;
    server.use(
      http.get(`${API}/categories/c2`, () => {
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json(
            { error: { code: 'INTERNAL', message: 'Something broke' } },
            { status: 500 },
          );
        }
        return HttpResponse.json({ data: running });
      }),
    );
    renderPage('/categories/c2');

    expect(await screen.findByText('Could not load the category')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Running' })).toBeInTheDocument();
  });

  it('says so when the subcategories cannot be loaded, and tries again on request', async () => {
    serveCategories();
    let calls = 0;
    server.use(
      http.get(`${API}/categories`, ({ request }) => {
        if (new URL(request.url).searchParams.get('parentId') !== 'c1') return undefined;
        calls += 1;
        if (calls === 1) {
          return HttpResponse.json(
            { error: { code: 'INTERNAL', message: 'Something broke' } },
            { status: 500 },
          );
        }
        return HttpResponse.json({ data: [running], meta: meta(1) });
      }),
    );
    renderPage('/categories/c1');

    expect(await screen.findByText('Could not load the subcategories')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('link', { name: 'Running' })).toBeInTheDocument();
  });

  it('activates an inactive category and reports it', async () => {
    serveCategories();
    let activated = false;
    server.use(
      http.post(`${API}/categories/c2/activate`, () => {
        activated = true;
        return HttpResponse.json({ data: { ...running, isActive: true } });
      }),
    );
    renderPage('/categories/c2');

    await userEvent.click(await screen.findByRole('button', { name: 'Activate' }));

    expect(await screen.findByText('Running is now active')).toBeInTheDocument();
    expect(activated).toBe(true);
  });

  it('deactivates an active category and shows the server message when refused', async () => {
    serveCategories();
    server.use(
      http.post(`${API}/categories/c4/deactivate`, () =>
        HttpResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Category not found' } },
          { status: 404 },
        ),
      ),
    );
    renderPage('/categories/c4');

    await userEvent.click(await screen.findByRole('button', { name: 'Deactivate' }));

    expect(await screen.findByText('Category not found')).toBeInTheDocument();
  });

  it('edits the category in a side form that starts with the saved values', async () => {
    serveCategories();
    renderPage('/categories/c2');

    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));

    const drawer = await screen.findByRole('dialog', { name: 'Edit category' });
    expect(within(drawer).getByLabelText('Category name')).toHaveValue('Running');
  });

  it('adds a subcategory under this category', async () => {
    serveCategories();
    renderPage('/categories/c1');

    await userEvent.click(await screen.findByRole('button', { name: 'Add subcategory' }));

    const drawer = await screen.findByRole('dialog', { name: 'Add category' });
    const parent = within(drawer).getByRole('button', { name: 'Parent category' });
    await vi.waitFor(() => {
      expect(parent).toHaveTextContent('Footwear');
    });
  });

  it('deletes a category after a confirmation and continues on its parent', async () => {
    serveCategories();
    let deleted = false;
    server.use(
      http.delete(`${API}/categories/c4`, () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage('/categories/c4');

    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(deleted).toBe(false);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Footwear' })).toBeInTheDocument();
    expect(deleted).toBe(true);
    expect(screen.queryByText('Category not found')).not.toBeInTheDocument();
  });

  it('goes back to the list after deleting a top-level category', async () => {
    const lonely = category({ id: 'c9', name: 'Gifts', slug: 'gifts', childCount: 0 });
    serveCategories([lonely]);
    server.use(http.delete(`${API}/categories/c9`, () => new HttpResponse(null, { status: 204 })));
    renderPage('/categories/c9');

    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Categories list')).toBeInTheDocument();
  });

  it('can delete a category that has subcategories, after a warning about them', async () => {
    serveCategories();
    let deleted = false;
    server.use(
      http.delete(`${API}/categories/c1`, () => {
        deleted = true;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderPage('/categories/c1');

    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Its subcategories are deleted too')).toBeInTheDocument();
    expect(deleted).toBe(false);
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Categories list')).toBeInTheDocument();
    expect(deleted).toBe(true);
  });

  it('hides every write action from an admin who can only read', async () => {
    endSession();
    signIn(['categories:read']);
    serveCategories();
    renderPage('/categories/c4');

    await screen.findByRole('heading', { level: 1, name: 'Sandals' });
    for (const name of ['Edit', 'Deactivate', 'Activate', 'Add subcategory', 'Delete']) {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    }
  });
});
