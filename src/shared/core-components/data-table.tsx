import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';

export interface Column<Row> {
  header: string;
  cell: (row: Row) => ReactNode;
  /** Right-aligned with equal-width digits. */
  numeric?: boolean;
  /** The cell that names the row; rendered as a row header. */
  rowHeader?: boolean;
  className?: string;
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
                className={cn(column.numeric && 'numeric')}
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
                    className={cn(column.numeric && 'numeric', column.className)}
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
