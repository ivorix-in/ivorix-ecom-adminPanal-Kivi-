---
name: admin-feature
description: Playbook for building anything in this admin repo (React + Vite + Feature-Sliced Design + TanStack Query) — new pages, widgets, features (user actions/mutations), entities, tables, forms, dialogs. Use this whenever the user asks for an admin screen, admin UI, dashboard view, form, table, or any change in this admin repo, even if they don't mention FSD.
---

# Admin feature playbook

Read `CLAUDE.md` first, especially **UI rules**: build every screen from `@/shared/core-components` and match the UI kit page (`/ui-kit`). Check the kit before creating any component.

## 1. Decide the layer for each piece

Ask: *is it a thing, an action, a block, or a screen?*

| Piece | Layer | Example |
|---|---|---|
| Data type + read queries + small display UI | `entities/<thing>` | `entities/variant` (useVariantsQuery, VariantLabel) |
| One user action with its mutation and UI | `features/<verb-noun>` | `features/bulk-set-price` (dialog + useBulkSetPrice) |
| Large block combining entities + features | `widgets/<name>` | `widgets/product-variants-table` |
| Route screen | `pages/<name>` | `pages/product-edit` |

Write the plan as a short tree before coding.

## 2. Entity (if new)

```
entities/variant/
├── hooks/variant.queries.ts  # variantKeys factory + useVariantsQuery (calls getAdminProductsByIdVariants from @/shared/api)
├── model/types.ts            # aliases from shared/api/schema (components['schemas']['VariantDto']), UI-only types
├── components/VariantLabel.tsx
└── index.ts                # public API
```

## 3. Feature (user action)

```
features/bulk-set-price/
├── hooks/useBulkSetPrice.ts  # useMutation → onSuccess: invalidate variantKeys.byProduct(id)
├── model/schema.ts         # form schema (extends shared input schema if needed)
├── components/BulkSetPriceDialog.tsx
└── index.ts
```

Mutation template:

```ts
export function useBulkSetPrice(productId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: BulkSetVariantPriceInput) =>
      postAdminProductsByIdVariantsBulkPrice({ path: { id: productId } }, input), // generated, from @/shared/api
    onSuccess: (updated) => {
      qc.setQueryData(variantKeys.byProduct(productId), (old?: VariantDto[]) => mergeById(old, updated));
      qc.invalidateQueries({ queryKey: productKeys.detail(productId) });
    },
  });
}
```

## 4. Forms

- `useForm({ resolver: zodResolver(Schema) })`; the form schema lives in the feature's `model/` and matches the API input type (`satisfies`-check it against the generated type).
- Money inputs: display major units, convert with `shared/lib/money` on submit.
- Map API `error.details[].path` to `setError` so server rules show on the right field.

## 5. Widget / page

- Pages only compose widgets and read route params. No queries beyond what a widget needs.
- Tables: server-side pagination/sort/filter; keep table state in URL search params.
- Handle loading (skeleton), empty (helpful message + action), and error (retry) states.
- Wrap write actions in `<Can permission="…">`.

## 6. Route

Add to `app/router.tsx` with lazy import and `<RequirePermission>` guard.

## 7. Verify

- `pnpm lint` (incl. Steiger FSD rules) and `typecheck`.
- Component tests for features with logic (MSW for API).
- Check keyboard access for dialogs and forms.

## Common mistakes

- Importing a feature from another feature → move shared part down to entities/shared.
- Fetching in components with `useEffect`, or calling `api.GET(...)` / writing URL strings in a component → use the slice hook, which calls the generated function from `@/shared/api`.
- Hand-writing a fetcher that only forwards to a generated function → don't; add an `api/` segment only when there is real logic (mapping, combining calls).
- Invalidating `['products']` for everything → use the narrow key from the factory.
