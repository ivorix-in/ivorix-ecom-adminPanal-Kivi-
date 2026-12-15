# Admin architecture

## Place in the system

```
ivorix-ecom-adminPanal ──(HTTPS, /api/v1/admin/*, typed from OpenAPI)──► ivorix-ecom-backend ──► MongoDB
```

Static SPA (Vite build) served by Nginx/CDN. No server of its own, no database access.

## Feature-Sliced Design

```
app → pages → widgets → features → entities → shared
```

- **entities** answer "what is it?" — product, variant, attribute, product-type, category, order: types, read queries, display components.
- **features** answer "what can the user do?" — generate-variants, bulk-set-price, adjust-stock, create-category: mutation + its UI.
- **widgets** combine entities and features into screen blocks.
- **pages** arrange widgets for a route.

Example — product edit screen:

```
pages/product-edit
 ├─ widgets/product-basics-form        (features/update-product, dynamic spec fields from entities/product-type)
 ├─ widgets/product-options-editor     (features/generate-variants)
 └─ widgets/product-variants-table     (entities/variant + features/bulk-set-price + features/inline-edit-variant)
```

Catalog setup screens (Phase 2a):

```
pages/attributes      → widgets/attribute-table      + features/create-attribute, edit-attribute-options
pages/product-types   → widgets/product-type-editor  + features/assign-attributes
pages/categories      → widgets/category-tree        + features/create-category, move-category
```

## Data flow

```
component → entity/feature hook (TanStack Query) → api fn (openapi-fetch, typed) → backend
                    ▲                                                     │
                    └──────────── cache (query keys) ◄────────────────────┘
```

## Contract updates

1. Backend merges a contract change and commits `openapi/openapi.json`.
2. Here: `pnpm gen:api` → `pnpm typecheck` → fix errors → PR "chore(api): regenerate types".

## Folder skeleton

```
src/
├── app/        providers/, router.tsx, styles/
├── pages/
├── widgets/
├── features/
├── entities/
└── shared/     ui/, api/ (client.ts, schema.d.ts, errors.ts), lib/ (money.ts, format.ts), config/, hooks/
```
