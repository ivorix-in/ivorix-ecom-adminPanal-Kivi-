import { useSession } from '@/entities/session';
import { Icon, surface } from '@/shared/core-components';
import { cn } from '@/shared/lib';
import { useSidebar } from '../hooks/useSidebar';
import { AccountMenu } from './AccountMenu';
import { NavItem, type Item } from './NavItem';

const sections: { title: string; items: Item[] }[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', icon: 'home', to: '/' }],
  },
  {
    title: 'Catalog',
    items: [
      { label: 'Products', icon: 'box', to: '/products', permission: 'catalog:read' },
      { label: 'Categories', icon: 'grid', to: '/categories', permission: 'categories:read' },
      { label: 'Brands', icon: 'award', to: '/brands', permission: 'brands:read' },
      { label: 'Offers', icon: 'tag', to: '/offers', permission: 'offers:read' },
      { label: 'Coupons', icon: 'tag', to: '/coupons', permission: 'coupons:read' },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Staff', icon: 'users', to: '/staff', permission: 'admin:manage' },
      { label: 'Roles', icon: 'shield', to: '/roles', permission: 'admin:manage' },
      { label: 'UI Kit', icon: 'layers', to: '/ui-kit' },
    ],
  },
];

/**
 * Main navigation. On a phone it is a menu that slides in from the left (`open`, `onClose`);
 * from `md` up it is a fixed column that is wide or narrow.
 * The base classes describe the phone menu, which looks like the wide sidebar.
 */
export function SideNav({ open = false, onClose }: { open?: boolean; onClose?: () => void }) {
  const { wide, toggle } = useSidebar();
  const { admin } = useSession();
  const visible = sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        ({ permission }) => !permission || admin?.permissions.includes(permission),
      ),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <nav
      aria-label="Main"
      className={cn(
        surface,
        'flex flex-col gap-3 py-4 transition-[transform,visibility,width] duration-300',
        // Phone: a fixed sheet that slides in; hidden (and out of the tab order) while closed.
        'fixed inset-y-3 left-3 z-40 w-[min(300px,calc(100vw-1.5rem))] max-md:shadow-2xl',
        open ? 'translate-x-0' : 'max-md:invisible max-md:-translate-x-[115%]',
        // Desktop: a sticky column.
        'md:sticky md:inset-y-auto md:top-5 md:left-auto md:z-20 md:h-[calc(100vh-2.5rem)] md:flex-none md:translate-x-0',
        wide ? 'md:w-60' : 'md:w-24',
      )}
    >
      <div
        className={cn(
          'flex flex-none items-center gap-3 px-3',
          !wide && 'md:flex-col md:gap-2 md:px-0',
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-[46px] flex-none place-items-center rounded-[15px] bg-linear-to-br from-[#7573ee] to-[#4341c4] text-xl font-bold text-white"
        >
          iv
        </span>
        <span className={cn('text-base font-semibold', !wide && 'md:hidden')}>Ivorix</span>
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="ml-auto grid size-11 flex-none cursor-pointer place-items-center rounded-[14px] text-muted-foreground hover:bg-muted md:hidden"
        >
          <Icon name="close" size={18} />
        </button>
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
          'mt-2 flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-2 [scrollbar-width:none]',
          wide ? 'md:mt-5' : 'md:mt-0 md:items-center md:gap-2.5 md:px-0',
        )}
      >
        {visible.map(({ title, items }) => (
          <div
            key={title}
            role="group"
            aria-label={title}
            className={cn('flex flex-col gap-1', !wide && 'md:items-center md:gap-2.5')}
          >
            <span
              aria-hidden="true"
              className={cn(
                'px-3 text-[11px] font-semibold tracking-wider text-foreground uppercase',
                !wide && 'md:hidden',
              )}
            >
              {title}
            </span>
            {items.map((item) => (
              <NavItem
                key={item.label}
                item={item}
                wide={wide}
                {...(onClose && { onNavigate: onClose })}
              />
            ))}
          </div>
        ))}
      </div>

      {/* Inset, so the divider stops short of the card edges. */}
      <div className={cn('mx-3 flex flex-none justify-center border-t pt-3', !wide && 'md:mx-4')}>
        <AccountMenu wide={wide} />
      </div>
    </nav>
  );
}
