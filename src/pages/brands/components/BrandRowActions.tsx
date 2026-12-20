import type { BrandDto } from '@/entities/brand';
import { useCan } from '@/entities/session';
import { Menu, type MenuItem } from '@/shared/core-components';

export type RowAction = 'view' | 'edit' | 'block' | 'unblock' | 'delete';

/**
 * Only the changes that make sense for the brand's current status.
 * Listed / unlisted is the switch in the Status column, not a menu item.
 */
function changesFor(brand: BrandDto): { action: RowAction; item: Omit<MenuItem, 'onSelect'> }[] {
  const edit = { action: 'edit', item: { label: 'Edit', icon: 'pencil' } } as const;
  const block = {
    action: 'block',
    item: { label: 'Block', icon: 'ban', danger: true },
  } as const;
  const remove = {
    action: 'delete',
    item: { label: 'Delete', icon: 'trash', danger: true },
  } as const;

  switch (brand.status) {
    case 'LISTED':
      // A listed brand must be unlisted before it can be deleted.
      return [edit, block];
    case 'UNLISTED':
      return [edit, block, remove];
    case 'BLOCKED':
      return [edit, { action: 'unblock', item: { label: 'Unblock', icon: 'check' } }, remove];
  }
}

/**
 * The three-dots menu of a table row.
 * Each change needs its own permission; whoever can open the list can view a brand.
 */
export function BrandRowActions({
  brand,
  busy,
  onAction,
}: {
  brand: BrandDto;
  busy: boolean;
  onAction: (action: RowAction, brand: BrandDto) => void;
}) {
  const allowed: Record<RowAction, boolean> = {
    view: true,
    edit: useCan('brands:update'),
    block: useCan('brands:block'),
    unblock: useCan('brands:unblock'),
    delete: useCan('brands:delete'),
  };
  const view = { action: 'view', item: { label: 'View details', icon: 'info' } } as const;
  const entries = [view, ...changesFor(brand)].filter(({ action }) => allowed[action]);

  return (
    <div className="flex justify-start">
      <Menu
        iconOnly
        disabled={busy}
        label={`Actions for ${brand.name}`}
        items={entries.map(({ action, item }) => ({
          ...item,
          onSelect: () => {
            onAction(action, brand);
          },
        }))}
      />
    </div>
  );
}
