import { File as NodeFile } from 'node:buffer';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CategoryDto, CategoryNodeDto } from '@/entities/category';
import { endSession, startSession, type Permission } from '@/entities/session';
import { renderWithProviders, server } from '@/shared/test';
import { CategoryFormDrawer } from './CategoryFormDrawer';

const API = 'http://api.test/api/v1/admin';

const saved: CategoryDto = {
  id: 'c2',
  name: 'Running',
  slug: 'running',
  description: 'Shoes for the road',
  image: { key: 'categories/66f1c2a9e4b0a1b2c3d4e5f6.png', url: 'http://cdn.test/label.png' },
  parentId: 'c1',
  ancestors: [{ id: 'c1', name: 'Footwear', slug: 'footwear' }],
  depth: 2,
  childCount: 0,
  sortOrder: 4,
  isActive: true,
  version: 3,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-01T00:00:00.000Z',
};

const node = (id: string, path: string, parentId: string | null, depth: number) =>
  ({
    id,
    name: path.split(' › ').at(-1),
    slug: id,
    parentId,
    depth,
    path,
    isActive: true,
  }) as CategoryNodeDto;

const tree = [
  node('c1', 'Footwear', null, 1),
  node('c2', 'Footwear › Running', 'c1', 2),
  node('c4', 'Bags', null, 1),
];

function signIn(permissions: Permission[]) {
  endSession();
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

beforeEach(() => {
  signIn(['categories:read', 'categories:create', 'categories:publish']);
});

function serveTree() {
  server.use(http.get(`${API}/categories/tree`, () => HttpResponse.json({ data: tree })));
}

function renderDrawer(
  props: { category?: CategoryDto; parentId?: string; onSaved?: (c: CategoryDto) => void } = {},
) {
  serveTree();
  return renderWithProviders(
    <CategoryFormDrawer
      {...(props.category && { category: props.category })}
      {...(props.parentId && { parentId: props.parentId })}
      onClose={vi.fn()}
      onSaved={props.onSaved ?? vi.fn()}
    />,
  );
}

const imageResponse = () =>
  HttpResponse.json(
    {
      data: {
        key: 'categories/66f1c2a9e4b0a1b2c3d4e5f6.png',
        url: 'http://cdn.test/label.png',
        contentType: 'image/png',
        size: 9,
      },
    },
    { status: 201 },
  );

describe('CategoryFormDrawer: add', () => {
  it('asks for a name before anything is sent', async () => {
    let called = false;
    server.use(
      http.post(`${API}/categories`, () => {
        called = true;
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    renderDrawer();

    await userEvent.click(screen.getByRole('button', { name: 'Add category' }));

    expect(await screen.findByText('Enter at least 2 characters')).toBeInTheDocument();
    expect(called).toBe(false);
  });

  it('makes the slug from the name until the slug is typed by hand', async () => {
    renderDrawer();
    const user = userEvent.setup();
    const name = screen.getByLabelText('Category name');
    const slug = screen.getByLabelText('Slug');

    await user.type(name, 'Home & Kitchen');
    expect(slug).toHaveValue('home-kitchen');

    await user.clear(slug);
    await user.type(slug, 'my-own');
    await user.type(name, ' Extra');
    expect(slug).toHaveValue('my-own');
  });

  it('sends only what was filled in, as an active top-level category', async () => {
    let body: unknown;
    server.use(
      http.post(`${API}/categories`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    renderDrawer({ onSaved });

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Category name'), 'Footwear');
    await user.click(screen.getByRole('button', { name: 'Add category' }));

    await vi.waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(saved);
    });
    expect(body).toEqual({ name: 'Footwear', slug: 'footwear', sortOrder: 0, isActive: true });
  });

  it('sends the chosen parent and the inactive state', async () => {
    let body: unknown;
    server.use(
      http.post(`${API}/categories`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    renderDrawer({ onSaved });

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Category name'), 'Running');
    await user.click(screen.getByRole('button', { name: 'Parent category' }));
    await user.click(await screen.findByRole('option', { name: 'Footwear' }));
    await user.click(screen.getByRole('switch', { name: 'Active' }));
    await user.click(screen.getByRole('button', { name: 'Add category' }));

    await vi.waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(body).toMatchObject({ name: 'Running', parentId: 'c1', isActive: false });
  });

  it('adds it hidden for someone who may not activate categories', async () => {
    signIn(['categories:read', 'categories:create']);
    let body: unknown;
    server.use(
      http.post(`${API}/categories`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    renderDrawer();

    expect(screen.queryByRole('switch', { name: 'Active' })).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Category name'), 'Footwear');
    await userEvent.click(screen.getByRole('button', { name: 'Add category' }));

    await vi.waitFor(() => {
      expect(body).toMatchObject({ isActive: false });
    });
  });

  it('starts under the given parent when adding a subcategory', async () => {
    renderDrawer({ parentId: 'c1' });

    const trigger = screen.getByRole('button', { name: 'Parent category' });
    await vi.waitFor(() => {
      expect(trigger).toHaveTextContent('Footwear');
    });
  });

  it('only offers parents that leave room for a new level', async () => {
    server.use(
      http.get(`${API}/categories/tree`, () =>
        HttpResponse.json({ data: [...tree, node('c3', 'Footwear › Running › Trail', 'c2', 3)] }),
      ),
    );
    renderWithProviders(<CategoryFormDrawer onClose={vi.fn()} onSaved={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Parent category' }));
    const list = await screen.findByRole('listbox', { name: 'Parent category' });
    await vi.waitFor(() => {
      expect(within(list).getAllByRole('option').length).toBe(4);
    });
    expect(within(list).queryByRole('option', { name: /Trail/ })).not.toBeInTheDocument();
    expect(within(list).getByRole('option', { name: 'No parent (top level)' })).toBeInTheDocument();
  });

  it('puts the server message on the name field when the name is taken', async () => {
    server.use(
      http.post(`${API}/categories`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'CONFLICT',
              message: 'A category with this name already exists',
              details: [
                { path: 'name', message: 'This name is already used under the same parent' },
              ],
            },
          },
          { status: 409 },
        ),
      ),
    );
    const onSaved = vi.fn();
    renderDrawer({ onSaved });

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Category name'), 'Footwear');
    await user.click(screen.getByRole('button', { name: 'Add category' }));

    expect(
      await screen.findByText('This name is already used under the same parent'),
    ).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('uploads the label image first and then saves its key with the category', async () => {
    let body: { image?: { key: string } } | undefined;
    server.use(
      http.post(`${API}/media/images`, imageResponse),
      http.post(`${API}/categories`, async ({ request }) => {
        body = (await request.json()) as typeof body;
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    renderDrawer({ onSaved });

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Category name'), 'Footwear');
    // jsdom's File cannot be read by fetch, so the test picks Node's own File.
    await user.upload(
      screen.getByLabelText(/Upload a label image/),
      new NodeFile(['png-bytes'], 'label.png', { type: 'image/png' }) as unknown as File,
    );
    expect(await screen.findByRole('button', { name: 'Remove image' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add category' }));

    await vi.waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(body?.image).toEqual({ key: 'categories/66f1c2a9e4b0a1b2c3d4e5f6.png' });
  });

  it('uploads into the categories folder', async () => {
    let folder: FormDataEntryValue | null = null;
    server.use(
      http.post(`${API}/media/images`, async ({ request }) => {
        folder = (await request.formData()).get('folder');
        return imageResponse();
      }),
    );
    renderDrawer();

    await userEvent.upload(
      screen.getByLabelText(/Upload a label image/),
      new NodeFile(['png-bytes'], 'label.png', { type: 'image/png' }) as unknown as File,
    );

    expect(await screen.findByRole('button', { name: 'Remove image' })).toBeInTheDocument();
    expect(folder).toBe('categories');
  });

  it('shows the server message when the image storage is down', async () => {
    server.use(
      http.post(`${API}/media/images`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'SERVICE_UNAVAILABLE',
              message: 'Image storage is not available right now. Please try again in a moment.',
            },
          },
          { status: 503 },
        ),
      ),
    );
    renderDrawer();

    await userEvent.upload(
      screen.getByLabelText(/Upload a label image/),
      new NodeFile(['png-bytes'], 'label.png', { type: 'image/png' }) as unknown as File,
    );

    expect(await screen.findByText(/Image storage is not available right now/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remove image' })).not.toBeInTheDocument();
  });

  it('refuses a file that is not an image without calling the API', async () => {
    renderDrawer();
    const user = userEvent.setup({ applyAccept: false });

    await user.upload(
      screen.getByLabelText(/Upload a label image/),
      new File(['<svg/>'], 'label.svg', { type: 'image/svg+xml' }),
    );

    expect(await screen.findByText('Use a PNG, JPEG or WebP image.')).toBeInTheDocument();
  });
});

describe('CategoryFormDrawer: edit', () => {
  it('shows the saved values, sends the loaded version, and clears emptied fields with null', async () => {
    let body: unknown;
    let ifMatch: string | null = null;
    server.use(
      http.patch(`${API}/categories/c2`, async ({ request }) => {
        body = await request.json();
        ifMatch = request.headers.get('if-match');
        return HttpResponse.json({ data: saved });
      }),
    );
    const onSaved = vi.fn();
    renderDrawer({ category: saved, onSaved });

    const user = userEvent.setup();
    expect(screen.getByLabelText('Category name')).toHaveValue('Running');
    expect(screen.getByLabelText('Slug')).toHaveValue('running');
    expect(screen.getByLabelText('Description')).toHaveValue('Shoes for the road');
    expect(screen.getByRole('button', { name: 'Parent category' })).toHaveTextContent('Footwear');
    expect(screen.queryByRole('switch', { name: 'Active' })).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText('Description'));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await vi.waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(ifMatch).toBe('3');
    expect(body).toEqual({
      name: 'Running',
      slug: 'running',
      description: null,
      image: { key: 'categories/66f1c2a9e4b0a1b2c3d4e5f6.png' },
      parentId: 'c1',
      sortOrder: 4,
    });
  });

  it('moves a category to the top level with a null parent', async () => {
    let body: { parentId?: string | null } | undefined;
    server.use(
      http.patch(`${API}/categories/c2`, async ({ request }) => {
        body = (await request.json()) as typeof body;
        return HttpResponse.json({ data: saved });
      }),
    );
    const onSaved = vi.fn();
    renderDrawer({ category: saved, onSaved });

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Parent category' }));
    await user.click(await screen.findByRole('option', { name: 'No parent (top level)' }));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await vi.waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(body?.parentId).toBeNull();
  });

  it('does not offer the category itself as its parent', async () => {
    renderDrawer({ category: saved });

    await userEvent.click(screen.getByRole('button', { name: 'Parent category' }));
    const list = await screen.findByRole('listbox', { name: 'Parent category' });

    expect(within(list).queryByRole('option', { name: 'Footwear › Running' })).toBeNull();
    expect(await within(list).findByRole('option', { name: 'Bags' })).toBeInTheDocument();
  });

  it('puts a refused move on the parent field', async () => {
    server.use(
      http.patch(`${API}/categories/c2`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'VALIDATION_ERROR',
              message: 'Invalid input',
              details: [{ path: 'parentId', message: 'Categories can be at most 3 levels deep' }],
            },
          },
          { status: 400 },
        ),
      ),
    );
    renderDrawer({ category: saved });

    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Categories can be at most 3 levels deep')).toBeInTheDocument();
  });

  it('tells the admin when someone else changed the category first', async () => {
    server.use(
      http.patch(`${API}/categories/c2`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'CONFLICT',
              message: 'This category was changed by someone else. Reload it and try again.',
            },
          },
          { status: 409 },
        ),
      ),
    );
    renderDrawer({ category: saved });

    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(
      await screen.findByText(
        'This category was changed by someone else. Reload it and try again.',
      ),
    ).toBeInTheDocument();
  });
});
