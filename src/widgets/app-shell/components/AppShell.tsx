import { Outlet } from 'react-router';
import { SideNav } from './SideNav';
import { TopBar } from './TopBar';

/** Layout for every signed-in screen: nav rail, top bar, page content. */
export function AppShell() {
  return (
    <div className="admin-theme flex min-h-screen flex-col gap-5 bg-background p-3 md:flex-row md:p-5">
      <SideNav />
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {/* Only the gap above the stuck header fades content out, so the glass can show through. */}
        <div className="sticky top-0 z-10 -mt-3 pt-3 before:absolute before:inset-x-0 before:top-0 before:h-3 before:bg-linear-to-b before:from-background before:to-background/0 md:-mt-5 md:pt-5 md:before:h-5">
          <TopBar />
        </div>
        <main className="flex flex-col gap-5">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
