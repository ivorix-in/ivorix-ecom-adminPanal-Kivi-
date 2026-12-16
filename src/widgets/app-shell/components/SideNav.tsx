import { ordersToPack } from '@/entities/order';
import { Icon, surface } from '@/shared/core-components';
import { cn } from '@/shared/lib';
import { useSidebar } from '../hooks/useSidebar';
import { AccountMenu } from './AccountMenu';
import { NavItem, type Item } from './NavItem';

const sections: { title: string; items: Item[] }[] = [
  {
    title: 'Overview',
    items: [
      { label: 'Dashboard', icon: 'home', to: '/' },
      { label: 'Orders', icon: 'bag', badge: ordersToPack },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { label: 'Products', icon: 'box', to: '/products' },
      { label: 'Categories', icon: 'grid', to: '/categories' },
    ],
  },
  {
    title: 'Marketing',
    items: [
      { label: 'Customers', icon: 'user' },
      { label: 'Offers', icon: 'tag' },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Reports', icon: 'report' },
      { label: 'Settings', icon: 'settings' },
      { label: 'UI Kit', icon: 'layers', to: '/ui-kit' },
    ],
  },
];

export function SideNav() {
  const { wide, toggle } = useSidebar();

  return (
    <nav
      aria-label="Main"
      className={cn(
        surface,
        'z-20 flex flex-col gap-3 py-4 transition-[width] duration-200 md:sticky md:top-5 md:h-[calc(100vh-2.5rem)] md:flex-none',
        wide ? 'md:w-60' : 'md:w-24',
      )}
    >
      <div
        className={cn(
          'flex flex-none flex-col items-center gap-2',
          wide && 'md:flex-row md:gap-3 md:px-3',
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-[46px] flex-none place-items-center rounded-[15px] bg-linear-to-br from-[#7573ee] to-[#4341c4] text-xl font-bold text-white"
        >
          iv
        </span>
        {wide && <span className="hidden text-base font-semibold md:block">Ivorix</span>}
        <button
          type="button"
          aria-label={wide ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={wide}
          onClick={toggle}
          className={cn(
            'hidden size-9 flex-none cursor-pointer place-items-center rounded-lg text-muted-foreground hover:bg-muted md:grid',
            wide && 'md:ml-auto',
          )}
        >
          <Icon name="panel" size={20} />
        </button>
      </div>

      {/* Only the links scroll, so the logo and the account stay put. */}
      <div
        className={cn(
          'flex flex-wrap justify-center gap-2.5 md:min-h-0 md:flex-1 md:flex-col md:flex-nowrap md:items-center md:justify-start md:overflow-y-auto md:[scrollbar-width:none]',
          wide && 'md:mt-5 md:items-stretch md:gap-4 md:px-2',
        )}
      >
        {sections.map(({ title, items }) => (
          // `contents` on mobile keeps all links in one wrapping row.
          <div
            key={title}
            role="group"
            aria-label={title}
            className={cn(
              'contents md:flex md:flex-col md:items-center md:gap-2.5',
              wide && 'md:items-stretch md:gap-1',
            )}
          >
            {wide && (
              <span
                aria-hidden="true"
                className="hidden px-3 text-[11px] font-semibold tracking-wider text-foreground uppercase md:block"
              >
                {title}
              </span>
            )}
            {items.map((item) => (
              <NavItem key={item.label} item={item} wide={wide} />
            ))}
          </div>
        ))}
      </div>

      {/* Inset, so the divider stops short of the card edges. */}
      <div className={cn('mx-4 flex flex-none justify-center border-t pt-3', wide && 'md:mx-3')}>
        <AccountMenu wide={wide} />
      </div>
    </nav>
  );
}
