import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';

/** Screen widths a column is hidden below, so phones keep only the columns that matter. */
const hiddenBelow = {
  sm: 'max-sm:hidden',
  md: 'max-md:hidden',
  lg: 'max-lg:hidden',
} as const;

export interface Column<Row> {
  header: string;
  cell: (row: Row) => ReactNode;
  /** Right-aligned with equal-width digits. */
  numeric?: boolean;
  /** The cell that names the row; rendered as a row header. */
  rowHeader?: boolean;
  className?: string;
  /** Hides the column (header and cells) on screens narrower than this: `sm` 640px, `md` 768px, `lg` 1024px. */
  hideBelow?: keyof typeof hiddenBelow;
  /** Replaces the header text, e.g. with a sort button; `header` stays the column's key. */
  headerContent?: ReactNode;
  ariaSort?: 'ascending' | 'descending' | 'none';
}

/** The one table used across screens: pass the columns and the rows. */
export function DataTable<Row>({
  columns,
  rows,
  getRowKey,
  isSelected,
  className,
}: {
  columns: Column<Row>[];
  rows: Row[];
  getRowKey: (row: Row) => string;
  isSelected?: (row: Row) => boolean;
  className?: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className={cn('data-table', className)}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.header}
                scope="col"
                aria-sort={column.ariaSort}
                className={cn(
                  column.numeric && 'numeric',
                  column.hideBelow && hiddenBelow[column.hideBelow],
                )}
              >
                {column.headerContent ?? column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={getRowKey(row)} className={cn(isSelected?.(row) && 'bg-(--selected)')}>
              {columns.map((column) => {
                const Cell = column.rowHeader ? 'th' : 'td';
                return (
                  <Cell
                    key={column.header}
                    {...(column.rowHeader && { scope: 'row' })}
                    className={cn(
                      column.numeric && 'numeric',
                      column.hideBelow && hiddenBelow[column.hideBelow],
                      column.className,
                    )}
                  >
                    {column.cell(row)}
                  </Cell>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
