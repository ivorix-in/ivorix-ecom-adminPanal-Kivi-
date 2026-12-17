import { PAGE_SIZES } from '@/shared/lib';
import { Button } from './button';
import { Icon } from './icon';
import { Select } from './select';

/** "Per page" dropdown that goes with `Pagination`: how many rows the table shows. */
export function PageSizeSelect({
  value,
  onChange,
  sizes = PAGE_SIZES,
}: {
  value: number;
  onChange: (size: number) => void;
  /** The sizes to offer; defaults to the ones every table uses. */
  sizes?: readonly number[];
}) {
  return (
    <div className="w-44">
      <Select
        inline
        dropUp
        label="Per page"
        options={sizes.map((size) => ({ value: String(size), label: String(size) }))}
        value={String(value)}
        onChange={(next) => {
          onChange(Number(next));
        }}
      />
    </div>
  );
}

export function Pagination({
  page,
  pageCount,
  onChange,
}: {
  /** Starts at 1. */
  page: number;
  pageCount: number;
  onChange: (page: number) => void;
}) {
  return (
    <nav aria-label="Pages" className="flex flex-wrap gap-1.5">
      <Button
        type="button"
        variant="surface"
        size="round"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => {
          onChange(page - 1);
        }}
      >
        <Icon name="chevronLeft" size={18} />
      </Button>
      {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
        <Button
          key={number}
          type="button"
          variant={number === page ? 'brand' : 'surface'}
          size="round"
          aria-label={`Page ${String(number)}`}
          aria-current={number === page ? 'page' : undefined}
          onClick={() => {
            onChange(number);
          }}
        >
          {number}
        </Button>
      ))}
      <Button
        type="button"
        variant="surface"
        size="round"
        aria-label="Next page"
        disabled={page >= pageCount}
        onClick={() => {
          onChange(page + 1);
        }}
      >
        <Icon name="chevronRight" size={18} />
      </Button>
    </nav>
  );
}
