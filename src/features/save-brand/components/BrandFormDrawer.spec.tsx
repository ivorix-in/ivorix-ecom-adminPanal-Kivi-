import { File as NodeFile } from 'node:buffer';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';
import type { BrandDto } from '@/entities/brand';
import { renderWithProviders, server } from '@/shared/test';
import { BrandFormDrawer } from './BrandFormDrawer';

const API = 'http://api.test/api/v1/admin';

const saved: BrandDto = {
  id: 'b1',
  name: 'Acme Sports',
  slug: 'acme-sports',
  description: 'Gear',
  logo: { key: 'brands/66f1c2a9e4b0a1b2c3d4e5f6.png', url: 'http://cdn.test/logo.png' },
  websiteUrl: 'https://acme.example.com',
  origin: 'India',
  isFeatured: true,
  sortOrder: 4,
  status: 'LISTED',
  blockedReason: null,
  blockedAt: null,
  version: 3,
  createdAt: '2030-01-01T00:00:00.000Z',
  updatedAt: '2030-01-01T00:00:00.000Z',
};

function renderDrawer(props: { brand?: BrandDto; onSaved?: (brand: BrandDto) => void } = {}) {
  return renderWithProviders(
    <BrandFormDrawer
      {...(props.brand && { brand: props.brand })}
      onClose={vi.fn()}
      onSaved={props.onSaved ?? vi.fn()}
    />,
  );
}

describe('BrandFormDrawer: add', () => {
  it('asks for a name before anything is sent', async () => {
    let called = false;
    server.use(
      http.post(`${API}/brands`, () => {
        called = true;
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    renderDrawer();

    await userEvent.click(screen.getByRole('button', { name: 'Add brand', hidden: false }));

    expect(await screen.findByText('Enter at least 2 characters')).toBeInTheDocument();
    expect(called).toBe(false);
  });

  it('makes the slug from the name until the slug is typed by hand', async () => {
    renderDrawer();
    const user = userEvent.setup();
    const name = screen.getByLabelText('Brand name');
    const slug = screen.getByLabelText('Slug');

    await user.type(name, 'Acme Sports & Co.');
    expect(slug).toHaveValue('acme-sports-co');

    await user.clear(slug);
    await user.type(slug, 'my-own');
    await user.type(name, ' Extra');
    expect(slug).toHaveValue('my-own');
  });

  it('sends only what was filled in and reports the created brand', async () => {
    let body: unknown;
    server.use(
      http.post(`${API}/brands`, async ({ request }) => {
        body = await request.json();
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    renderDrawer({ onSaved });

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Brand name'), 'Acme Sports');
    await user.type(screen.getByLabelText('Country of origin'), 'India');
    await user.click(screen.getByRole('button', { name: 'Add brand' }));

    await vi.waitFor(() => {
      expect(onSaved).toHaveBeenCalledWith(saved);
    });
    expect(body).toEqual({
      name: 'Acme Sports',
      slug: 'acme-sports',
      origin: 'India',
      isFeatured: false,
      sortOrder: 0,
      status: 'UNLISTED',
    });
  });

  it('puts the server message on the name field when the name is taken', async () => {
    server.use(
      http.post(`${API}/brands`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'CONFLICT',
              message: 'A brand with this name already exists',
              details: [{ path: 'name', message: 'This name is already used by another brand' }],
            },
          },
          { status: 409 },
        ),
      ),
    );
    const onSaved = vi.fn();
    renderDrawer({ onSaved });

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Brand name'), 'Acme Sports');
    await user.click(screen.getByRole('button', { name: 'Add brand' }));

    expect(
      await screen.findByText('This name is already used by another brand'),
    ).toBeInTheDocument();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('uploads the logo first and then saves its key with the brand', async () => {
    let body: { logo?: { key: string } } | undefined;
    server.use(
      http.post(`${API}/media/images`, () =>
        HttpResponse.json(
          {
            data: {
              key: 'brands/66f1c2a9e4b0a1b2c3d4e5f6.png',
              url: 'http://cdn.test/logo.png',
              contentType: 'image/png',
              size: 9,
            },
          },
          { status: 201 },
        ),
      ),
      http.post(`${API}/brands`, async ({ request }) => {
        body = (await request.json()) as typeof body;
        return HttpResponse.json({ data: saved }, { status: 201 });
      }),
    );
    const onSaved = vi.fn();
    renderDrawer({ onSaved });

    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Brand name'), 'Acme Sports');
    // jsdom's File cannot be read by fetch, so the test picks Node's own File.
    await user.upload(
      screen.getByLabelText(/Upload a logo/),
      new NodeFile(['png-bytes'], 'logo.png', { type: 'image/png' }) as unknown as File,
    );
    expect(await screen.findByRole('button', { name: 'Remove logo' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add brand' }));

    await vi.waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(body?.logo).toEqual({ key: 'brands/66f1c2a9e4b0a1b2c3d4e5f6.png' });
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

    const user = userEvent.setup();
    await user.upload(
      screen.getByLabelText(/Upload a logo/),
      new NodeFile(['png-bytes'], 'logo.png', { type: 'image/png' }) as unknown as File,
    );

    expect(await screen.findByText(/Image storage is not available right now/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remove logo' })).not.toBeInTheDocument();
  });

  it('refuses a file that is not an image without calling the API', async () => {
    renderDrawer();
    const user = userEvent.setup({ applyAccept: false });

    await user.upload(
      screen.getByLabelText(/Upload a logo/),
      new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' }),
    );

    expect(await screen.findByText('Use a PNG, JPEG or WebP image.')).toBeInTheDocument();
  });
});

describe('BrandFormDrawer: edit', () => {
  it('shows the saved values, sends the loaded version, and clears emptied fields with null', async () => {
    let body: unknown;
    let ifMatch: string | null = null;
    server.use(
      http.patch(`${API}/brands/b1`, async ({ request }) => {
        body = await request.json();
        ifMatch = request.headers.get('if-match');
        return HttpResponse.json({ data: saved });
      }),
    );
    const onSaved = vi.fn();
    renderDrawer({ brand: saved, onSaved });

    const user = userEvent.setup();
    expect(screen.getByLabelText('Brand name')).toHaveValue('Acme Sports');
    expect(screen.getByLabelText('Slug')).toHaveValue('acme-sports');
    expect(screen.queryByLabelText('Starting status')).not.toBeInTheDocument();

    await user.clear(screen.getByLabelText('Website'));
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await vi.waitFor(() => {
      expect(onSaved).toHaveBeenCalled();
    });
    expect(ifMatch).toBe('3');
    expect(body).toMatchObject({
      name: 'Acme Sports',
      slug: 'acme-sports',
      websiteUrl: null,
      origin: 'India',
      logo: { key: 'brands/66f1c2a9e4b0a1b2c3d4e5f6.png' },
      isFeatured: true,
      sortOrder: 4,
    });
  });

  it('tells the admin when someone else changed the brand first', async () => {
    server.use(
      http.patch(`${API}/brands/b1`, () =>
        HttpResponse.json(
          {
            error: {
              code: 'CONFLICT',
              message: 'This brand was changed by someone else. Reload it and try again.',
            },
          },
          { status: 409 },
        ),
      ),
    );
    renderDrawer({ brand: saved });

    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(
      await screen.findByText('This brand was changed by someone else. Reload it and try again.'),
    ).toBeInTheDocument();
  });
});
