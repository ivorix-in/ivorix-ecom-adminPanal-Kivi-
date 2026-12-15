import { Navigate, useLocation } from 'react-router';
import { useSession } from '@/entities/session';
import { LoginForm } from '@/features/login';
import { SunsetScene } from './SunsetScene';

function redirectTarget(state: unknown): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'string' &&
    state.from.startsWith('/') &&
    !state.from.startsWith('//')
  ) {
    return state.from;
  }
  return '/';
}

export function LoginPage() {
  const session = useSession();
  const location = useLocation();

  if (session.status === 'authenticated') {
    return <Navigate to={redirectTarget(location.state)} replace />;
  }

  return (
    <main className="grid min-h-screen place-items-center bg-gradient-to-br from-[#b07554] via-[#9a6358] to-[#86505f] p-4 sm:p-8">
      <div className="grid w-full max-w-[1200px] overflow-hidden rounded-[40px] bg-[#f4f5f9] p-3 shadow-[0_40px_80px_-20px_rgba(40,20,30,0.55)] md:grid-cols-2 md:p-4">
        <section className="flex flex-col justify-center px-6 py-12 sm:px-12 md:px-16">
          <div className="mx-auto w-full max-w-[360px]">
            <h1 className="mb-12 text-center text-4xl font-medium text-slate-950">Hello Again!</h1>
            <p className="mb-4 text-sm font-medium text-slate-900">
              Sign in to the Ivorix admin panel
            </p>
            <LoginForm />
          </div>
        </section>

        <aside className="relative hidden min-h-[620px] overflow-hidden rounded-[28px] md:block">
          <SunsetScene />
          <p className="absolute bottom-24 left-9 max-w-xs text-xl font-light text-white drop-shadow">
            Everything in your store, in one place.
          </p>
        </aside>
      </div>
    </main>
  );
}
