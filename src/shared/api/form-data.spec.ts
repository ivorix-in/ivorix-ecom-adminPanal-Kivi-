import { File as NodeFile } from 'node:buffer';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '@/shared/test';
import { postAdminMediaImages } from './generated/media.endpoints';
import { toFormData } from './form-data';

describe('toFormData', () => {
  it('sends files as they are and everything else as text', () => {
    const file = new File(['png-bytes'], 'logo.png', { type: 'image/png' });

    const form = toFormData({ file, folder: 'brands', count: 3, flag: false });

    expect(form.get('folder')).toBe('brands');
    expect(form.get('count')).toBe('3');
    expect(form.get('flag')).toBe('false');
    const sent = form.get('file');
    expect(sent).toBeInstanceOf(File);
    expect((sent as File).name).toBe('logo.png');
  });

  it('leaves out empty values', () => {
    const form = toFormData({ a: undefined, b: null, c: 'x' });
    expect([...form.keys()]).toEqual(['c']);
  });
});

describe('postAdminMediaImages (generated)', () => {
  it('posts a form instead of JSON and returns the stored image', async () => {
    let contentType: string | null = null;
    server.use(
      http.post('http://api.test/api/v1/admin/media/images', ({ request }) => {
        contentType = request.headers.get('content-type');
        return HttpResponse.json(
          {
            data: {
              key: 'brands/66f1c2a9e4b0a1b2c3d4e5f6.png',
              url: 'http://cdn.test/brands/66f1c2a9e4b0a1b2c3d4e5f6.png',
              contentType: 'image/png',
              size: 9,
            },
          },
          { status: 201 },
        );
      }),
    );

    // jsdom's File cannot be read by fetch, so the test sends Node's own File.
    const image = await postAdminMediaImages({
      file: new NodeFile(['png-bytes'], 'logo.png', { type: 'image/png' }) as unknown as File,
      folder: 'brands',
    });

    expect(image.key).toBe('brands/66f1c2a9e4b0a1b2c3d4e5f6.png');
    expect(contentType).not.toContain('application/json');
  });
});
