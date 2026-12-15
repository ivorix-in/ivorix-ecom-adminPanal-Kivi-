---
name: api-types
description: How to regenerate and use the typed API client from the backend's OpenAPI spec in the admin panel — run gen:api, fix type errors, alias DTO types, and call new endpoints. Use whenever the backend contract changed, a new endpoint must be called, an API type is missing, or a typecheck error mentions schema.d.ts.
---

# API types playbook (admin)

1. Make sure the backend is running locally (or set `VITE_OPENAPI_URL` to the staging spec).
2. `pnpm gen:api` → updates `src/shared/api/schema.d.ts`. Never edit that file by hand.
3. `pnpm typecheck` and fix every error. Common fixes: renamed field in a table column, new required input field in a form.
4. Alias types where they're used:
   ```ts
   // entities/variant/model/types.ts
   import type { components } from '@/shared/api';
   export type VariantDto = components['schemas']['VariantDto'];
   ```
5. Call endpoints only through entity/feature `api` functions:
   ```ts
   export async function bulkSetPrice(productId: string, body: BulkSetVariantPriceInput) {
     const { data, error } = await api.POST('/admin/products/{id}/variants/bulk-price', {
       params: { path: { id: productId } }, body,
     });
     if (error) throw toApiError(error);
     return data.data;
   }
   ```
6. Commit the regenerated `schema.d.ts` together with the fixes: `chore(api): regenerate types`.

If the backend spec is missing something you need, don't add a local type — ask for the backend change first.
