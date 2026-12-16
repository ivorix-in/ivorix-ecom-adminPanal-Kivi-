import { useLocation, useSearchParams } from 'react-router';
import { cn } from '@/shared/lib';
import { Icon, surface } from '@/shared/core-components';
import { ThemeToggle } from '@/features/toggle-theme';
import { useScrolled } from '../hooks/useScrolled';

const searchHints: Record<string, string> = {
  '/products': 'Search by product name, SKU or category',
  '/categories': 'Search categories',
};

/** Store switcher, page search (kept in `?q=`) and account controls. */
export function TopBar() {
  const { pathname } = useLocation();
  const scrolled = useScrolled();
  const [params, setParams] = useSearchParams();
  const hint = searchHints[pathname] ?? 'Search orders, products or customers';

  return (
    <header
      className={cn(
        surface,
        'flex flex-wrap items-center justify-between gap-x-5 gap-y-3 px-4 py-3 transition-[background-color,border-color,box-shadow] duration-300',
        // Liquid glass: content stays visible, blurred, behind a see-through bar with a lit rim.
        scrolled &&
          'border-white/80 bg-white/45 shadow-[0_10px_34px_rgba(40,44,110,.16),inset_0_1px_0_rgba(255,255,255,.95),inset_0_-8px_20px_rgba(255,255,255,.35)] backdrop-blur-xl backdrop-saturate-200 dark:border-white/10 dark:bg-[#171926]/55 dark:shadow-[0_10px_34px_rgba(0,0,0,.45),inset_0_1px_0_rgba(255,255,255,.08)]',
      )}
    >
      <button
        type="button"
        aria-label="Switch store, Ivorix Store selected"
        className="flex cursor-pointer items-center gap-3 text-left"
      >
        <span className="grid size-11 place-items-center rounded-full bg-linear-to-br from-[#7573ee] to-[#4341c4] text-white">
          <Icon name="store" size={21} />
        </span>
        <span>
          <span className="block text-base font-semibold">Ivorix Store</span>
          <span className="block text-[13px] text-muted-foreground">Live, updated 4:10 PM</span>
        </span>
        <Icon name="chevronDown" size={14} className="text-muted-foreground" />
      </button>

      <label className="flex h-11 min-w-[220px] flex-[0_1_500px] items-center gap-2.5 rounded-full bg-(--field) px-4 text-muted-foreground">
        <Icon name="search" size={18} />
        <input
          type="search"
          aria-label={hint}
          placeholder={hint}
          value={params.get('q') ?? ''}
          onChange={(event) => {
            const q = event.target.value;
            setParams(q ? { q } : {}, { replace: true });
          }}
          className="min-w-0 flex-1 bg-transparent text-foreground outline-none"
        />
        <span aria-hidden="true" className="text-[13px] font-medium">
          ⌘K
        </span>
      </label>

      <div className="flex items-center gap-2.5">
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
