import { Button } from './button';
import { Icon } from './icon';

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
