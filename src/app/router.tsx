import { createBrowserRouter, type RouteObject } from 'react-router';
import type { Permission } from '@/entities/session';
import { ErrorPage } from '@/pages/error';
import { RequireAuth } from './RequireAuth';
import { RequirePermission } from './RequirePermission';

/** Routes that only admins with the permission can open. */
const needs = (perm: Permission, children: RouteObject[]): RouteObject => ({
  element: <RequirePermission perm={perm} />,
  children,
});

/** Screens inside the app shell. Their errors keep the sidebar and top bar on screen. */
const screens: RouteObject[] = [
  {
    index: true,
    lazy: async () => ({ Component: (await import('@/pages/dashboard')).DashboardPage }),
  },
  needs('catalog:read', [
    {
      path: 'products',
      lazy: async () => ({ Component: (await import('@/pages/products')).ProductsPage }),
    },
  ]),
  needs('categories:read', [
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
  ]),
  needs('brands:read', [
    {
      path: 'brands',
      lazy: async () => ({ Component: (await import('@/pages/brands')).BrandsPage }),
    },
    {
      path: 'brands/:id',
      lazy: async () => ({ Component: (await import('@/pages/brand-details')).BrandDetailsPage }),
    },
  ]),
  needs('offers:read', [
    {
      path: 'offers',
      lazy: async () => ({
        Component: (await import('@/pages/offers')).OffersPage,
      }),
    },
    {
      path: 'offers/:id',
      lazy: async () => ({ Component: (await import('@/pages/offer-details')).OfferDetailsPage }),
    },
  ]),
  needs('coupons:read', [
    {
      path: 'coupons',
      lazy: async () => ({ Component: (await import('@/pages/coupons')).CouponsPage }),
    },
    {
      path: 'coupons/:id',
      lazy: async () => ({
        Component: (await import('@/pages/coupon-details')).CouponDetailsPage,
      }),
    },
  ]),
  needs('admin:manage', [
    {
      path: 'staff',
      lazy: async () => ({ Component: (await import('@/pages/staff')).StaffPage }),
    },
    {
      path: 'staff/new',
      lazy: async () => ({ Component: (await import('@/pages/staff-create')).StaffCreatePage }),
    },
    {
      path: 'staff/:id',
      lazy: async () => ({ Component: (await import('@/pages/staff-edit')).StaffEditPage }),
    },
    {
      path: 'roles',
      lazy: async () => ({ Component: (await import('@/pages/roles')).RolesPage }),
    },
    {
      path: 'roles/new',
      lazy: async () => ({ Component: (await import('@/pages/role-form')).RoleFormPage }),
    },
    {
      path: 'roles/:id',
      lazy: async () => ({ Component: (await import('@/pages/role-form')).RoleFormPage }),
    },
  ]),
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
            path: '/change-password',
            lazy: async () => ({
              Component: (await import('@/pages/change-password')).ChangePasswordPage,
            }),
          },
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
