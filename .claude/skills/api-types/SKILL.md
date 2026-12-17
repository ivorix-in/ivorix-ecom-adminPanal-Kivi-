---
name: api-types
description: How to regenerate and use the typed API client from the backend's OpenAPI spec in the admin panel — run gen:api, fix type errors, alias DTO types, and call new endpoints. Use whenever the backend contract changed, a new endpoint must be called, an API type is missing, or a typecheck error mentions schema.d.ts.
---

# API types playbook (admin)

1. Make sure the backend is running locally (or set `VITE_OPENAPI_URL` to the staging spec).
2. `pnpm gen:api` → updates `src/shared/api/schema.d.ts` (types) and `src/shared/api/generated/<tag>.endpoints.ts` (one file per OpenAPI tag, for example `brands.endpoints.ts`, each with one plain typed function per endpoint, e.g. `postAdminAuthLogin(body)`). Never edit any of them by hand.
3. `pnpm typecheck` and fix every error. Common fixes: renamed field in a table column, new required input field in a form.
4. Alias types where they're used:
   ```ts
   // entities/variant/model/types.ts
   import type { components } from '@/shared/api';
   export type VariantDto = components['schemas']['VariantDto'];
   ```
5. Call endpoints from a slice hook, using the generated function (they already unwrap `{ data }` and throw `ApiError`):
   ```ts
   // features/login/hooks/useLogin.ts
   import { postAdminAuthLogin } from '@/shared/api';
   export function useLogin() {
     return useMutation({ mutationFn: postAdminAuthLogin, onSuccess: startSession });
   }
   ```
   Don't write URL strings or call `api.GET/POST` in components. Add a slice `api/` folder only for real logic (mapping, combining calls).
6. Commit the regenerated `schema.d.ts` and `generated/*.endpoints.ts` together with the fixes: `chore(api): regenerate types`.

If the backend spec is missing something you need, don't add a local type — ask for the backend change first.
