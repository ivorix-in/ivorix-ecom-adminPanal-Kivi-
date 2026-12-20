import { NavLink } from 'react-router';
import type { Permission } from '@/entities/session';
import { Icon, type IconName } from '@/shared/core-components';
import { cn } from '@/shared/lib';

export interface Item {
  label: string;
  icon: IconName;
  to: string;
  /** Hidden from admins who lack it. */
  permission?: Permission;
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
    </>
  );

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
