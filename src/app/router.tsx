import { createBrowserRouter, type RouteObject } from 'react-router';
import { ErrorPage } from '@/pages/error';
import { RequireAuth } from './RequireAuth';

/** Screens inside the app shell. Their errors keep the sidebar and top bar on screen. */
const screens: RouteObject[] = [
  {
    index: true,
    lazy: async () => ({ Component: (await import('@/pages/dashboard')).DashboardPage }),
  },
  {
    path: 'products',
    lazy: async () => ({ Component: (await import('@/pages/products')).ProductsPage }),
  },
  {
    path: 'categories',
    lazy: async () => ({ Component: (await import('@/pages/categories')).CategoriesPage }),
  },
  {
    path: 'categories/:id',
    lazy: async () => ({
      Component: (await import('@/pages/category-details')).CategoryDetailsPage,
    }),
  },
  {
    path: 'brands',
    lazy: async () => ({ Component: (await import('@/pages/brands')).BrandsPage }),
  },
  {
    path: 'brands/:id',
    lazy: async () => ({ Component: (await import('@/pages/brand-details')).BrandDetailsPage }),
  },
  {
    path: 'ui-kit',
    lazy: async () => ({ Component: (await import('@/pages/ui-kit')).UiKitPage }),
  },
  {
    path: '*',
    lazy: async () => ({ Component: (await import('@/pages/not-found')).NotFoundPage }),
  },
];

/** Pages load on demand so the login screen stays small; the error screen is bundled up front. */
export const routes: RouteObject[] = [
  {
    errorElement: <ErrorPage fullScreen />,
    children: [
      {
        path: '/login',
        lazy: async () => ({ Component: (await import('@/pages/login')).LoginPage }),
      },
      {
        Component: RequireAuth,
        children: [
          {
            lazy: async () => ({ Component: (await import('@/widgets/app-shell')).AppShell }),
            children: [{ errorElement: <ErrorPage />, children: screens }],
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
