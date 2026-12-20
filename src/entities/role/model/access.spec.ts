import { describe, expect, it } from 'vitest';
import { isWithinReach, type Holder } from './access';
import { permissionGroups, permissionLabels } from './permissions';

describe('isWithinReach', () => {
  const me: Holder = { role: 'custom', permissions: ['admin:manage', 'catalog:read'] };

  it('allows roles that can do no more than you', () => {
    expect(isWithinReach({ id: 'r1', permissions: ['catalog:read'] }, me)).toBe(true);
    expect(isWithinReach({ id: 'r2', permissions: ['orders:refund'] }, me)).toBe(false);
  });

  it('keeps the owner role for owners', () => {
    expect(isWithinReach({ id: 'OWNER', permissions: [] }, me)).toBe(false);
    expect(isWithinReach({ id: 'OWNER', permissions: [] }, { ...me, role: 'OWNER' })).toBe(true);
  });
});

describe('permissionGroups', () => {
  it('shows every permission exactly once', () => {
    const grouped = permissionGroups.flatMap((group) => group.permissions);
    expect([...grouped].sort()).toEqual(Object.keys(permissionLabels).sort());
  });
});
