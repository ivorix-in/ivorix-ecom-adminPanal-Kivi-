import { Outlet } from 'react-router';
import { useMobileNav } from '../hooks/useMobileNav';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';

/** Layout for every signed-in screen: nav rail (a slide-out menu on phones), top bar, page content. */
export function AppShell() {
  const nav = useMobileNav();

  return (
    <div className="admin-theme flex min-h-dvh flex-col gap-4 bg-background p-3 md:flex-row md:gap-5 md:p-5">
      <SideNav open={nav.open} onClose={nav.hide} />
      {/* Dims the page behind the slide-out menu; a tap on it closes the menu. */}
      <div
        aria-hidden="true"
        onClick={nav.hide}
        className={
          nav.open
            ? 'fixed inset-0 z-30 bg-[rgba(32,34,62,.42)] backdrop-blur-[2px] transition-opacity duration-300 md:hidden'
            : 'pointer-events-none fixed inset-0 z-30 bg-[rgba(32,34,62,.42)] opacity-0 transition-opacity duration-300 md:hidden'
        }
      />
      <div className="flex min-w-0 flex-1 flex-col gap-4 md:gap-5">
        {/* Only the gap above the stuck header fades content out, so the glass can show through. */}
        <div className="sticky top-0 z-10 -mt-3 pt-3 before:absolute before:inset-x-0 before:top-0 before:h-3 before:bg-linear-to-b before:from-background before:to-background/0 md:-mt-5 md:pt-5 md:before:h-5">
          <TopBar onOpenMenu={nav.show} />
        </div>
        <main className="flex min-w-0 flex-col gap-4 md:gap-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
