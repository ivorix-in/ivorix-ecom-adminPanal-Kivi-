import { Link } from 'react-router';
import { ApiError } from '@/shared/api';
import { Alert, Button, DataTable, SkeletonRows, type Column } from '@/shared/core-components';
import { useCategoriesQuery } from '../hooks/category.queries';
import type { CategoryDto } from '../model/types';
import { CategoryImage } from './CategoryImage';
import { CategoryStatusPill } from './CategoryStatusPill';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** The API returns at most this many per request; no category is expected to have more. */
const LIMIT = 100;

/**
 * The subcategories directly under `parentId`, as a table.
 * Render it only for a category that has some: it asks the API as soon as it is shown.
 * Pass `linkTo` to make each name a link, for example to the subcategory's own page.
 */
export function SubcategoryTable({
  parentId,
  linkTo,
}: {
  parentId: string;
  linkTo?: (category: CategoryDto) => string;
}) {
  const subcategories = useCategoriesQuery({ page: 1, limit: LIMIT, sort: 'sortOrder', parentId });

  if (subcategories.isPending) return <SkeletonRows rows={3} />;

  if (subcategories.isError) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Alert tone="danger" title="Could not load the subcategories">
          {subcategories.error instanceof ApiError
            ? subcategories.error.message
            : 'Something went wrong. Please try again.'}
        </Alert>
        <Button
          variant="surface"
          size="pill"
          onClick={() => {
            void subcategories.refetch();
          }}
        >
          Try again
        </Button>
      </div>
    );
  }

  const { data: rows, meta } = subcategories.data;
  if (rows.length === 0) {
    return <p className="text-[15px] text-muted-foreground">No subcategories yet.</p>;
  }

  const columns: Column<CategoryDto>[] = [
    {
      header: 'Subcategory',
      rowHeader: true,
      cell: (category) => (
        <div className="flex min-h-12 items-center gap-3">
          <CategoryImage category={category} className="size-10" />
          <span className="min-w-0">
            {linkTo ? (
              <Link
                to={linkTo(category)}
                className="block text-[15px] font-semibold whitespace-nowrap hover:text-primary hover:underline"
              >
                {category.name}
              </Link>
            ) : (
              <span className="block text-[15px] font-semibold whitespace-nowrap">
                {category.name}
              </span>
            )}
            <span className="block text-[13px] text-muted-foreground">{category.slug}</span>
          </span>
        </div>
      ),
    },
    {
      header: 'Description',
      hideBelow: 'md',
      cell: (category) =>
        category.description ? (
          <span
            title={category.description}
            className="line-clamp-2 max-w-48 text-[14px] text-muted-foreground"
          >
            {category.description}
          </span>
        ) : (
          '–'
        ),
    },
    { header: 'Status', cell: (category) => <CategoryStatusPill isActive={category.isActive} /> },
    { header: 'Sub', numeric: true, cell: (category) => category.childCount },
    { header: 'Sort', numeric: true, hideBelow: 'sm', cell: (category) => category.sortOrder },
    {
      header: 'Updated',
      hideBelow: 'md',
      cell: (category) => (
        <span className="whitespace-nowrap">{dateFormat.format(new Date(category.updatedAt))}</span>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={rows}
        getRowKey={(category) => category.id}
        className="sm:min-w-[480px] md:min-w-[640px]"
      />
      {meta.total > rows.length && (
        <p className="text-[13px] text-muted-foreground">
          Showing the first {rows.length} of {meta.total} subcategories.
        </p>
      )}
    </>
  );
}
