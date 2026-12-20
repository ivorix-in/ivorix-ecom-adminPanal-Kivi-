import { describe, expect, it } from 'vitest';
import { togglePermission } from './toggle';

describe('togglePermission', () => {
  it('ticks the view permission a change needs', () => {
    expect(togglePermission([], 'orders:refund')).toEqual(['orders:read', 'orders:refund']);
    expect(togglePermission(['catalog:read'], 'catalog:write')).toEqual([
      'catalog:read',
      'catalog:write',
    ]);
  });

  it('keeps brands and categories apart', () => {
    const selected = togglePermission(['categories:read'], 'brands:unblock');
    expect(selected).toEqual(['categories:read', 'brands:read', 'brands:unblock']);
    expect(togglePermission(selected, 'brands:read')).toEqual(['categories:read']);
  });

  it('unticks what depends on a removed view', () => {
    expect(
      togglePermission(
        ['orders:read', 'orders:manage', 'orders:refund', 'catalog:read'],
        'orders:read',
      ),
    ).toEqual(['catalog:read']);
  });

  it('unticks only the change itself', () => {
    expect(togglePermission(['catalog:read', 'catalog:write'], 'catalog:write')).toEqual([
      'catalog:read',
    ]);
  });
});
