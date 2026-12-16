import { ArtTile, DataTable, Icon, Switch, type Column } from '@/shared/core-components';
import { cn } from '@/shared/lib';
import type { CategoryRow } from '../model/rows';

export function CategoryTree({
  rows,
  open,
  hidden,
  selectedId,
  onSelect,
  onToggleOpen,
  onToggleVisible,
}: {
  rows: CategoryRow[];
  open: ReadonlySet<string>;
  hidden: ReadonlySet<string>;
  selectedId: string;
  onSelect: (id: string) => void;
  onToggleOpen: (id: string) => void;
  onToggleVisible: (id: string) => void;
}) {
  const columns: Column<CategoryRow>[] = [
    {
      header: 'Category',
      rowHeader: true,
      cell: (row) => (
        <div className={cn('flex items-center gap-1.5', !row.isTop && 'pl-24')}>
          {row.isTop && (
            <button
              type="button"
              aria-label={`${open.has(row.id) ? 'Collapse' : 'Expand'} ${row.name}`}
              aria-expanded={open.has(row.id)}
              onClick={() => {
                onToggleOpen(row.id);
              }}
              className="grid h-11 w-8 flex-none cursor-pointer place-items-center text-muted-foreground"
            >
              <Icon name={open.has(row.id) ? 'chevronDown' : 'chevronRight'} size={18} />
            </button>
          )}
          <button
            type="button"
            aria-pressed={row.id === selectedId}
            onClick={() => {
              onSelect(row.id);
            }}
            className={cn(
              'flex min-h-12 flex-1 cursor-pointer items-center gap-3 text-left text-[15px]',
              row.isTop ? 'font-semibold' : 'font-medium',
            )}
          >
            {row.isTop && <ArtTile art={row.category.art} />}
            {row.name}
          </button>
        </div>
      ),
    },
    { header: 'Products', numeric: true, cell: (row) => row.productCount },
    {
      header: 'Variant options',
      className: 'text-muted-foreground',
      cell: (row) => row.category.options.map((option) => option.name).join(', '),
    },
    {
      header: 'In store',
      cell: (row) => (
        <Switch
          label={`Show ${row.name} in store`}
          checked={!hidden.has(row.id) && !hidden.has(row.category.id)}
          onToggle={() => {
            onToggleVisible(row.id);
          }}
        />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={rows}
      getRowKey={(row) => row.id}
      isSelected={(row) => row.id === selectedId}
      className="min-w-[620px]"
    />
  );
}
