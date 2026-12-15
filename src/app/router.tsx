import { createBrowserRouter, Navigate, type RouteObject } from 'react-router';
import { RequireAuth } from './RequireAuth';

/** Pages load on demand so the login screen stays small. */
export const routes: RouteObject[] = [
  {
    path: '/login',
    lazy: async () => ({ Component: (await import('@/pages/login')).LoginPage }),
  },
  {
    Component: RequireAuth,
    children: [
      {
        lazy: async () => ({ Component: (await import('@/widgets/app-shell')).AppShell }),
        children: [
          {
            index: true,
            lazy: async () => ({ Component: (await import('@/pages/dashboard')).DashboardPage }),
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
];

export const router = createBrowserRouter(routes);
