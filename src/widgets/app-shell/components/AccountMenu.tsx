import { useState } from 'react';
import { useSession } from '@/entities/session';
import { LogoutButton } from '@/features/logout';
import { Icon, surface } from '@/shared/core-components';
import { cn } from '@/shared/lib';

const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase();

const avatarClass =
  'grid size-11 flex-none place-items-center rounded-full bg-primary text-sm font-semibold text-white';

/**
 * Signed-in admin at the foot of the sidebar: initials when narrow, a full card when wide.
 * Clicking it opens the details and the sign-out action.
 */
export function AccountMenu({ wide }: { wide: boolean }) {
  const { admin } = useSession();
  const [open, setOpen] = useState(false);
  if (!admin) return null;

  return (
    <div
      className={cn('relative', wide && 'md:w-full')}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label="Your account"
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value);
        }}
        className={cn(
          'flex cursor-pointer items-center gap-2.5 rounded-full text-left',
          wide && 'md:w-full md:rounded-2xl md:border md:p-2 md:hover:bg-muted',
        )}
      >
        <span className={avatarClass}>{initials(admin.name)}</span>
        {wide && (
          <>
            <span className="hidden min-w-0 flex-1 md:block">
              <span className="block truncate font-semibold">{admin.name}</span>
              <span className="block truncate text-[13px] text-muted-foreground">
                {admin.email}
              </span>
            </span>
            <Icon name="chevronDown" size={16} className="hidden flex-none md:block" />
          </>
        )}
      </button>
      {open && (
        <div
          className={cn(
            surface,
            'absolute top-full left-1/2 z-10 mt-2 flex w-64 -translate-x-1/2 flex-col gap-2 rounded-2xl p-3 shadow-lg md:top-auto md:mt-0 md:translate-x-0',
            wide
              ? 'md:bottom-full md:left-0 md:mb-2 md:w-full'
              : 'md:bottom-0 md:left-full md:ml-7',
          )}
        >
          <div className="min-w-0">
            <div className="truncate font-semibold">{admin.name}</div>
            <div className="truncate text-[13px] text-muted-foreground" title={admin.email}>
              {admin.email}
            </div>
            <div className="text-[13px] text-muted-foreground">{admin.role}</div>
          </div>
          <div className="border-t pt-2">
            <LogoutButton />
          </div>
        </div>
      )}
    </div>
  );
}
