import { Link } from 'react-router';
import { CategoryImage, CategoryStatusPill, type CategoryDto } from '@/entities/category';
import { useCan } from '@/entities/session';
import { DataTable, Switch, type Column } from '@/shared/core-components';
import { CategoryRowActions, type RowAction } from './CategoryRowActions';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function CategoryTable({
  categories,
  busyId,
  onAction,
  onToggleActive,
}: {
  categories: CategoryDto[];
  /** The category whose change is being sent right now. */
  busyId: string | null;
  onAction: (action: RowAction, category: CategoryDto) => void;
  /** The Status switch of a row was flipped. */
  onToggleActive: (category: CategoryDto) => void;
}) {
  const canPublish = useCan('categories:publish');
  const columns: Column<CategoryDto>[] = [
    {
      header: 'Category',
      rowHeader: true,
      cell: (category) => (
        <div className="flex min-h-12 items-center gap-3">
          <CategoryImage category={category} />
          <span className="min-w-0">
            <Link
              to={`/categories/${category.id}`}
              className="block text-[15px] font-semibold whitespace-nowrap hover:text-primary hover:underline"
            >
              {category.name}
            </Link>
            <span className="block text-[13px] text-muted-foreground">{category.slug}</span>
          </span>
        </div>
      ),
    },
    {
      header: 'Description',
      hideBelow: 'lg',
      cell: (category) =>
        category.description ? (
          <span
            title={category.description}
            className="line-clamp-2 max-w-64 text-[14px] text-muted-foreground"
          >
            {category.description}
          </span>
        ) : (
          '–'
        ),
    },
    {
      header: 'Parent',
      hideBelow: 'md',
      cell: (category) =>
        category.ancestors.length > 0 ? (
          <span className="text-[14px]">
            {category.ancestors.map((parent) => parent.name).join(' › ')}
          </span>
        ) : (
          <span className="text-[14px] text-muted-foreground">Top level</span>
        ),
    },
    { header: 'Subcategories', hideBelow: 'sm', cell: (category) => category.childCount },
    {
      header: 'Status',
      cell: (category) => (
        <div className="flex items-center gap-2">
          {canPublish && (
            <Switch
              checked={category.isActive}
              label={`${category.name} is active`}
              onToggle={() => {
                // One change at a time: ignore clicks while this row is being saved.
                if (busyId !== category.id) onToggleActive(category);
              }}
            />
          )}
          {/* With the switch, a phone shows the state by the switch alone. */}
          <span className={canPublish ? 'max-sm:hidden' : undefined}>
            <CategoryStatusPill isActive={category.isActive} />
          </span>
        </div>
      ),
    },
    { header: 'Sort', hideBelow: 'lg', cell: (category) => category.sortOrder },
    {
      header: 'Updated',
      hideBelow: 'lg',
      cell: (category) => (
        <span className="whitespace-nowrap">{dateFormat.format(new Date(category.updatedAt))}</span>
      ),
    },
    {
      header: 'Actions',
      cell: (category) => (
        <CategoryRowActions category={category} busy={busyId === category.id} onAction={onAction} />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={categories}
      getRowKey={(category) => category.id}
      className="sm:min-w-[560px] md:min-w-[760px] lg:min-w-[1100px]"
    />
  );
}
