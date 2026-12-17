import { MAX_CATEGORY_DEPTH, type CategoryDto } from '@/entities/category';
import { useCan } from '@/entities/session';
import { Menu, type MenuItem } from '@/shared/core-components';

export type RowAction = 'view' | 'add-sub' | 'edit' | 'delete';

interface Entry {
  action: RowAction;
  item: Omit<MenuItem, 'onSelect'>;
}

/** Only the changes that make sense for this category. */
function changesFor(category: CategoryDto): Entry[] {
  const entries: Entry[] = [];
  if (category.depth < MAX_CATEGORY_DEPTH) {
    entries.push({ action: 'add-sub', item: { label: 'Add subcategory', icon: 'plus' } });
  }
  entries.push({ action: 'edit', item: { label: 'Edit', icon: 'pencil' } });
  // Active / inactive is the switch in the Status column, not a menu item.
  // Delete takes the subcategories with it; the dialog says so.
  entries.push({ action: 'delete', item: { label: 'Delete', icon: 'trash', danger: true } });
  return entries;
}

/**
 * The three-dots menu of a table row.
 * Everyone can view a category; the changes are only for admins who may write to the catalog.
 */
export function CategoryRowActions({
  category,
  busy,
  onAction,
}: {
  category: CategoryDto;
  busy: boolean;
  onAction: (action: RowAction, category: CategoryDto) => void;
}) {
  const canWrite = useCan('catalog:write');
  const entries: Entry[] = [
    { action: 'view', item: { label: 'View details', icon: 'info' } },
    ...(canWrite ? changesFor(category) : []),
  ];

  return (
    <div className="flex justify-start">
      <Menu
        iconOnly
        disabled={busy}
        label={`Actions for ${category.name}`}
        items={entries.map(({ action, item }) => ({
          ...item,
          onSelect: () => {
            onAction(action, category);
          },
        }))}
      />
    </div>
  );
}
