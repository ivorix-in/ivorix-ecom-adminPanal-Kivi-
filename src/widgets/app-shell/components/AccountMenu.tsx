import { useState } from 'react';
import { Link } from 'react-router';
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
 * Signed-in admin at the foot of the sidebar. The phone menu and the wide sidebar show a full card;
 * the narrow desktop sidebar shows only the initials (`wide` is the desktop state).
 * Clicking it opens the details and the sign-out action.
 */
export function AccountMenu({ wide }: { wide: boolean }) {
  const { admin } = useSession();
  const [open, setOpen] = useState(false);
  if (!admin) return null;

  return (
    <div
      className={cn('relative w-full', !wide && 'md:w-auto')}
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
          'flex w-full cursor-pointer items-center gap-2.5 rounded-2xl border p-2 text-left hover:bg-muted',
          !wide && 'md:w-auto md:rounded-full md:border-0 md:p-0 md:hover:bg-transparent',
        )}
      >
        <span className={avatarClass}>{initials(admin.name)}</span>
        <span className={cn('min-w-0 flex-1', !wide && 'md:hidden')}>
          <span className="block truncate font-semibold">{admin.name}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{admin.email}</span>
        </span>
        <Icon name="chevronDown" size={16} className={cn('flex-none', !wide && 'md:hidden')} />
      </button>
      {open && (
        <div
          className={cn(
            surface,
            'absolute bottom-full left-0 z-10 mb-2 flex w-full flex-col gap-2 rounded-2xl p-3 shadow-lg',
            !wide && 'md:bottom-0 md:left-full md:mb-0 md:ml-7 md:w-64',
          )}
        >
          <div className="min-w-0">
            <div className="truncate font-semibold">{admin.name}</div>
            <div className="truncate text-[13px] text-muted-foreground" title={admin.email}>
              {admin.email}
            </div>
            <div className="text-[13px] text-muted-foreground">{admin.roleName}</div>
          </div>
          <div className="flex flex-col items-start border-t pt-2">
            <Link
              to="/change-password"
              className="flex min-h-9 items-center gap-2 px-3 text-sm font-medium hover:underline"
            >
              <Icon name="key" size={16} />
              Change password
            </Link>
            <LogoutButton />
          </div>
        </div>
      )}
    </div>
  );
}
