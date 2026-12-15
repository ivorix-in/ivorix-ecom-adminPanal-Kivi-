import { LayoutDashboard } from 'lucide-react';
import { Outlet } from 'react-router';
import { useSession } from '@/entities/session';
import { LogoutButton } from '@/features/logout';

/** Layout for every signed-in screen: sidebar (placeholder for now), header, page content. */
export function AppShell() {
  const { admin } = useSession();

  return (
    <div className="grid min-h-screen grid-cols-[16rem_1fr]">
      <aside className="flex flex-col gap-6 border-r bg-card p-4">
        <div className="px-2 text-lg font-semibold">Ivorix Admin</div>
        <nav aria-label="Main">
          <a
            href="/"
            aria-current="page"
            className="flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium"
          >
            <LayoutDashboard className="size-4" aria-hidden />
            Dashboard
          </a>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="flex h-14 items-center justify-end gap-3 border-b bg-card px-6">
          {admin && (
            <div className="text-right text-sm leading-tight">
              <div className="font-medium">{admin.name}</div>
              <div className="text-xs text-muted-foreground">{admin.role}</div>
            </div>
          )}
          <LogoutButton />
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
