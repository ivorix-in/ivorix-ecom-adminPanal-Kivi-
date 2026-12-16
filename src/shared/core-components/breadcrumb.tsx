import { Link } from 'react-router';
import { Icon } from './icon';

/** The last item is the current page and needs no link. */
export function Breadcrumb({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, index) => (
          <li key={item.label} className="flex min-h-11 items-center gap-2">
            {index > 0 && <Icon name="chevronRight" size={14} />}
            {item.to && index < items.length - 1 ? (
              <Link to={item.to} className="font-medium text-accent-foreground hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
