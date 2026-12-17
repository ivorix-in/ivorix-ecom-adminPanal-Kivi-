import { Navigate, useLocation } from 'react-router';
import { useSession } from '@/entities/session';
import { LoginForm } from '@/features/login';
import { BrandPanel } from './components/BrandPanel';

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
    <main className="grid h-dvh place-items-center overflow-hidden bg-white p-3 sm:p-8 dark:bg-[#0f111a]">
      <div className="relative grid h-full max-h-[860px] w-full max-w-[1360px] overflow-hidden rounded-[30px] border-4 border-[#2b1f78] sm:rounded-[44px] sm:border-[6px] bg-white shadow-[0_40px_80px_-24px_rgba(30,20,90,0.5)] dark:bg-[#171926] grid-rows-1 md:grid-cols-2">
        <BrandPanel />

        <section className="flex min-h-0 flex-col justify-center overflow-y-auto bg-white dark:bg-[#171926] px-5 py-8 [scrollbar-width:none] sm:px-14 md:px-20 [&::-webkit-scrollbar]:hidden">
          <div className="mx-auto flex w-full max-w-[480px] flex-col items-center">
            <h1 className="mb-2 text-center text-3xl font-semibold sm:text-4xl text-slate-950 dark:text-slate-50">
              Welcome back
            </h1>
            <p className="mb-7 text-center text-base text-slate-500 dark:text-slate-400">
              Sign in to the Ivorix admin panel
            </p>
            <div className="w-full">
              <LoginForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
