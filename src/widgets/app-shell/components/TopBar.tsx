import { useLocation, useSearchParams } from 'react-router';
import { cn } from '@/shared/lib';
import { Icon, surface } from '@/shared/core-components';
import { ThemeToggle } from '@/features/toggle-theme';
import { useScrolled } from '../hooks/useScrolled';

const searchHints: Record<string, string> = {
  '/products': 'Search by product name, SKU or category',
  '/categories': 'Search categories',
  '/brands': 'Search brands by name',
  '/offers': 'Search offers by name',
  '/coupons': 'Search coupons by name or code',
  '/staff': 'Search staff by name or email',
};

/**
 * Store switcher, page search (kept in `?q=`) and account controls.
 * On a phone it has a menu button, and the search moves to a second row.
 */
export function TopBar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { pathname } = useLocation();
  const scrolled = useScrolled();
  const [params, setParams] = useSearchParams();
  const hint = searchHints[pathname] ?? 'Search orders, products or customers';

  return (
    <header
      className={cn(
        surface,
        'flex flex-wrap items-center justify-between gap-x-3 gap-y-3 px-3 py-3 transition-[background-color,border-color,box-shadow] duration-300 sm:px-4 md:gap-x-5',
        // Liquid glass: content stays visible, blurred, behind a see-through bar with a lit rim.
        scrolled &&
          'border-white/80 bg-white/45 shadow-[0_10px_34px_rgba(40,44,110,.16),inset_0_1px_0_rgba(255,255,255,.95),inset_0_-8px_20px_rgba(255,255,255,.35)] backdrop-blur-xl backdrop-saturate-200 dark:border-white/10 dark:bg-[#171926]/55 dark:shadow-[0_10px_34px_rgba(0,0,0,.45),inset_0_1px_0_rgba(255,255,255,.08)]',
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 md:flex-none">
        <button
          type="button"
          aria-label="Open menu"
          onClick={onOpenMenu}
          className="grid size-11 flex-none cursor-pointer place-items-center rounded-full border border-input bg-card text-(--icon-strong) hover:bg-muted md:hidden"
        >
          <Icon name="menu" />
        </button>
        <button
          type="button"
          aria-label="Switch store, Ivorix Store selected"
          className="flex min-w-0 cursor-pointer items-center gap-3 text-left"
        >
          <span className="grid size-11 flex-none place-items-center rounded-full bg-linear-to-br from-[#7573ee] to-[#4341c4] text-white">
            <Icon name="store" size={21} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-base font-semibold">Ivorix Store</span>
            <span className="hidden text-[13px] text-muted-foreground sm:block">
              Live, updated 4:10 PM
            </span>
          </span>
          <Icon name="chevronDown" size={14} className="flex-none text-muted-foreground" />
        </button>
      </div>

      <label className="order-last flex h-11 w-full items-center gap-2.5 rounded-full bg-(--field) px-4 text-muted-foreground md:order-none md:w-auto md:min-w-[220px] md:flex-[0_1_500px]">
        <Icon name="search" size={18} />
        <input
          type="search"
          aria-label={hint}
          placeholder={hint}
          value={params.get('q') ?? ''}
          onChange={(event) => {
            const q = event.target.value;
            // Keeps the other filters (tab, ...) but goes back to the first page.
            setParams(
              (current) => {
                const next = new URLSearchParams(current);
                if (q) next.set('q', q);
                else next.delete('q');
                next.delete('page');
                return next;
              },
              { replace: true },
            );
          }}
          className="min-w-0 flex-1 bg-transparent text-foreground outline-none"
        />
        <span aria-hidden="true" className="hidden text-[13px] font-medium md:inline">
          ⌘K
        </span>
      </label>

      <div className="flex flex-none items-center gap-2.5">
        <ThemeToggle />
        <button
          type="button"
          aria-label="Notifications"
          className="relative grid size-11 cursor-pointer place-items-center rounded-full border border-input bg-card text-(--icon-strong) hover:bg-muted"
        >
          <Icon name="bell" />
          <span className="absolute top-3 right-3 size-2 rounded-full border border-card bg-[#cf4040]" />
        </button>
      </div>
    </header>
  );
}
