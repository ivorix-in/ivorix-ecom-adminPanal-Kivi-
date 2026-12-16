import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Illustration } from './illustration';

const art = { body: 'M0 0', trim: 'M0 0', detail: 'M0 0', color: '#000', image: '/a.jpg' };

describe('Illustration', () => {
  it('shows the photo, and the drawing if the photo cannot load', () => {
    const { container } = render(<Illustration art={art} size={36} />);
    const photo = container.querySelector('img');
    expect(photo).toHaveAttribute('src', '/a.jpg');

    if (photo) fireEvent.error(photo);

    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });
});
