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

/** Stacked icon over label when narrow; a full-width row when wide (desktop only). */
export function NavItem({ item, wide }: { item: Item; wide: boolean }) {
  const itemClass = cn(
    'relative flex w-20 flex-none flex-col items-center gap-1 py-1 text-[13px]',
    wide && 'md:w-full md:flex-row md:gap-3 md:px-3 md:py-0.5 md:text-sm',
  );

  const body = (active: boolean) => (
    <>
      {active && (
        <span
          className={cn(
            'absolute top-4 -left-2 h-[22px] w-1 rounded-r bg-primary',
            wide && 'md:top-2.5 md:left-0',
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
            'absolute top-0 right-3 grid h-[21px] min-w-[21px] place-items-center rounded-full border-[1.5px] border-card bg-primary px-1 text-[11px] font-semibold text-white',
            wide && 'md:static md:ml-auto',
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
