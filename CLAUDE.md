# CLAUDE.md — ivorix-ecom-adminPanal

Admin panel for the Ivorix e-commerce platform: React 19 + Vite + TypeScript, **Feature-Sliced Design (FSD)**, TanStack Query, React Router, react-hook-form + Zod, shadcn/ui + Tailwind.

The platform is 3 separate repos. This app only talks to **ivorix-ecom-backend** (`/api/v1/admin/*`) through a client typed from the backend's OpenAPI spec. Business rules live in the backend; `docs/DOMAIN.md` here is a copy for reference.

## Commands

```bash
pnpm install
pnpm gen:api        # regenerate src/shared/api/schema.d.ts and generated/*.endpoints.ts from the backend spec
pnpm dev            # :5173
pnpm lint           # ESLint + Steiger (FSD rules)
pnpm typecheck && pnpm test   # must pass before you say "done" (not for small changes, see below)
```

`gen:api` reads `VITE_OPENAPI_URL` (default `http://localhost:4000/api/v1/openapi.json`).

## Non-negotiable rules

1. **API types and endpoint functions are generated, never hand-written.** After a backend contract change: `pnpm gen:api`, then fix type errors.
2. **All server state through TanStack Query.** No `useEffect` + fetch, no server data in Zustand/Context.
3. **FSD import direction:** `app → pages → widgets → features → entities → shared`. No same-layer cross-slice imports.
4. **Money from the API is integer minor units.** Show rupees, submit minor units (`shared/lib/money`).
5. **The backend is the authority.** Client validation is for UX; always show server errors on the right fields.
6. **TypeScript strict, no `any`.** Every async view handles loading, empty, error.
7. **Small, focused changes** with tests for logic. Small UI changes need no tests (see "Small changes").

## UI rules

The UI kit at `/ui-kit` (`pages/ui-kit`) is the reference for how the whole panel looks and behaves. Every screen follows it.

1. **Reuse first.** Import from `@/shared/core-components` before writing any markup. Don't hand-build a button, field, dropdown, table, tab bar, dialog, menu, pill or chart that the kit already has.
2. **Extend, don't fork.** If a component is close but missing something, add a prop or variant to it. No copies and no one-off look-alikes inside a page, widget or feature.
3. **New shared component:** put it in `shared/core-components` (no business words), export it from `index.ts`, and show it on the UI kit page in the same change.
4. **Colours come from tokens** (`bg-card`, `bg-muted`, `bg-accent`, `text-muted-foreground`, `border-input`, `bg-primary`, `bg-(--track)`), so light and dark both work. A raw hex is only for chart and status tones that already exist (`shared/lib/tone.ts`, `StatusPill`).
5. **Same shapes everywhere:** pill buttons; 46px fields with 14px corners; cards are `Panel` (24px corners); popups use 18px corners; touch targets are at least 44px; font is Instrument Sans.
6. **Accessible by default:** every control has a label, icon-only buttons have `aria-label`, and keyboard focus stays visible.

| Need | Use |
|---|---|
| Button, icon button | `Button` (`variant`: `brand` main action, `surface` secondary, `soft`, `plain`, `danger`; `size`: `pill`, `pill-sm`, `pill-lg`, `round`; `loading`) |
| Page title, card | `PageHeader`, `Panel`, `PanelHeader` |
| Text, long text | `TextField`, `TextArea` |
| Choices | `Select`, `MultiSelect`, `Checkbox`, `Radio`, `Switch`, `QuantityStepper`, `RangeSlider`, `UploadBox` |
| Dates and times | `DatePicker`, `DateRangePicker`, `Calendar`, `EventCalendar`, `TimeSlots` (date maths in `shared/lib/date`) |
| Table | `DataTable`, `Pagination` |
| Navigation | `Tabs` (`pill` filters, `underline` pages, `side` settings), `Breadcrumb`, `Steps` |
| Overlays | `Dialog` (confirm, short form), `Drawer` (side panel), `Menu`, `Tooltip` |
| Messages and states | `Alert`, `ToastStack`, `ProgressBar`, `Spinner`, `SkeletonRows`, `Skeleton`, `EmptyState`, `StatusScreen`, `Accordion` |
| Labels and people | `StatusPill`, `CountBadge`, `Avatar`, `AvatarStack` |
| Figures and charts | `StatCard`, `BarChart`, `DonutChart`, `LineChart`, `ShareBar`, `RangeBar`, `Legend`, `MediaCard` |
| Icons, pictures | `Icon` (add new paths in `icon.tsx`), `Illustration`, `ArtTile` |

Older screens still hand-build some controls. When you change one of them, move the part you touch to the kit component.

## FSD layers

| Layer | Contains | Example |
|---|---|---|
| `app/` | providers, router, global styles | `providers/query.tsx`, `router.tsx` |
| `pages/` | route screens composing widgets | `pages/product-edit` |
| `widgets/` | big self-contained UI blocks | `widgets/product-variants-table` |
| `features/` | one user action with UI + mutation hook | `features/bulk-set-price`, `features/generate-variants` |
| `entities/` | business entity: query hooks, types, small UI | `entities/product`, `entities/attribute`, `entities/category` |
| `shared/` | ui kit, api client, lib, config — no business words | `shared/core-components/button`, `shared/api/client.ts` |

- Page slices keep the screen file at the slice root: `pages/products/ProductsPage.tsx`, its parts in `components/`, its state and logic in `hooks/`.
- Common components used by several screens (table, button, panel, charts) live in `shared/core-components`; build tables with its `DataTable`.
- Each slice has a public `index.ts`; import `@/entities/product`, never deep paths.
- Segments inside a slice: `components/` (UI), `hooks/` (custom hooks: TanStack Query queries and mutations), `model/` (types, schemas, stores), `lib/`, `config/`.
- Add an `api/` segment to a slice **only when it needs real API logic** (mapping, combining several calls). Otherwise hooks call the generated functions directly.

Data flow: `OpenAPI spec → pnpm gen:api → shared/api/generated/<tag>.endpoints.ts → slice hooks/ → components and pages`.

## API client

```ts
// shared/api/client.ts
import createClient from 'openapi-fetch';
import type { paths } from './schema';
export const api = createClient<paths>({ baseUrl: env.apiUrl, credentials: 'include' });
// middleware: attach access token, on 401 → refresh once → retry; unwrap() maps error bodies to ApiError
```

`pnpm gen:api` also writes `shared/api/generated/<tag>.endpoints.ts`, one file per OpenAPI tag (`brands.endpoints.ts`, `categories.endpoints.ts`, ...) and an `index.ts` that re-exports them. Each holds one plain typed function per operation (`getStoreHealth()`, `postAdminAuthLogin(body)`), named from the operationId or from method + path. Import them from `@/shared/api` inside hooks, never from a generated file directly; never edit the files by hand.

Types: `type ProductDto = components['schemas']['ProductDto']` (alias in the entity's `model/types.ts`).

## TanStack Query

```ts
export const productKeys = {
  all: ['products'] as const,
  list: (q: ProductListQuery) => [...productKeys.all, 'list', q] as const,
  detail: (id: string) => [...productKeys.all, 'detail', id] as const,
};
```

- Queries in `entities/<x>/hooks`, mutations in `features/<action>/hooks`; they call the generated functions.
- After a mutation, invalidate the narrowest key; `setQueryData` when the API returns the updated entity.
- Defaults: `staleTime` 30 s; lists use `placeholderData: keepPreviousData`.

## Forms

- react-hook-form + `zodResolver(FormSchema)`; the form schema lives in the feature's `model/` and is checked against the generated input type with `satisfies`.
- Map API `error.details[].path` onto fields with `setError`.
- Dynamic product forms are generated from the Product Type's attributes (see `docs/DOMAIN.md` › Catalog setup).

## Auth & permissions

- Access token in memory; refresh via httpOnly cookie.
- Routes guarded with `<RequirePermission perm="catalog:write">`; actions hidden with `<Can>`.

## Skills (`.claude/skills/`)

| Skill | Use when |
|---|---|
| `admin-feature` | New page, widget, feature, entity, table, form |
| `api-types` | Backend contract changed, or a new endpoint needs to be called |
| `testing` | Writing or fixing tests |
| `code-review` | Reviewing a diff before merge |

## Small changes

A small change is a few lines with no new behaviour: a text, a colour or spacing, an icon, a label, a layout tweak, a rename. For these, especially UI changes:

- Don't run the tests, don't open the browser to look at it, and don't write new tests.
- Make the change, then say plainly that nothing was run. Don't claim it was verified.
- If the user asks for a check, or the change touches logic, forms, permissions, API calls or generated types, treat it as a normal change and run lint, typecheck and tests.

## Don't

- Don't call `fetch` or the client from components, and don't write URL strings — components use hooks, hooks call the generated functions from `@/shared/api`.
- Don't add a second UI library.
- Don't compute charged prices or totals — display what the API returns.
