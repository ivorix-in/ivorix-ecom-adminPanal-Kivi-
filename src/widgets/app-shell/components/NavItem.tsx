import { NavLink } from 'react-router';
import { Icon, type IconName } from '@/shared/core-components';
import { cn } from '@/shared/lib';

export interface Item {
  label: string;
  icon: IconName;
  badge?: number;
  /** Items without a route are shown but disabled until their screen exists. */
  to?: string;
}

/**
 * A full-width row (phone menu, and the wide sidebar on desktop).
 * On desktop with a narrow sidebar it becomes an icon with its label underneath.
 */
export function NavItem({
  item,
  wide,
  onNavigate,
}: {
  item: Item;
  wide: boolean;
  /** Called after the link is followed, e.g. to close the phone menu. */
  onNavigate?: () => void;
}) {
  const itemClass = cn(
    'relative flex min-h-12 w-full flex-none items-center gap-3 px-3 py-0.5 text-sm',
    !wide && 'md:min-h-0 md:w-20 md:flex-col md:gap-1 md:px-0 md:py-1 md:text-[13px]',
  );

  const body = (active: boolean) => (
    <>
      {active && (
        <span
          className={cn(
            'absolute top-2.5 left-0 h-[22px] w-1 rounded-r bg-primary',
            !wide && 'md:top-4 md:-left-2',
          )}
        />
      )}
      <span
        className={cn(
          'grid h-11 w-[46px] flex-none place-items-center rounded-[15px]',
          active && 'bg-accent',
        )}
      >
        <Icon
          name={item.icon}
          size={22}
          className={active ? 'text-accent-foreground' : 'text-[#868ca1]'}
        />
      </span>
      <span>{item.label}</span>
      {item.badge !== undefined && (
        <span
          className={cn(
            'ml-auto grid h-[21px] min-w-[21px] place-items-center rounded-full border-[1.5px] border-card bg-primary px-1 text-[11px] font-semibold text-white',
            !wide && 'md:absolute md:top-0 md:right-3 md:ml-0',
          )}
        >
          {item.badge}
        </span>
      )}
    </>
  );

  if (!item.to) {
    return (
      <button type="button" disabled className={cn(itemClass, 'font-medium text-muted-foreground')}>
        {body(false)}
      </button>
    );
  }
  return (
    <NavLink
      to={item.to}
      end
      {...(onNavigate && { onClick: onNavigate })}
      className={({ isActive }) =>
        cn(
          itemClass,
          isActive ? 'font-semibold text-accent-foreground' : 'font-medium text-muted-foreground',
        )
      }
    >
      {({ isActive }) => body(isActive)}
    </NavLink>
  );
}
