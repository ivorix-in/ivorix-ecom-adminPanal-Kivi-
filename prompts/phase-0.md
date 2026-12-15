# Phase 0 prompt — ivorix-ecom-adminPanal

Paste into Claude Code from this repo's root. Prerequisite: the backend Phase 0 is done and running on :4000.

```markdown
You are setting up Phase 0 of the admin panel repo (ivorix-ecom-adminPanal).

## Read first
CLAUDE.md, docs/ARCHITECTURE.md, docs/CONVENTIONS.md, .claude/skills/admin-feature and api-types.
These are the source of truth. If this repo already contains a starter project, inspect it first and tell me what you will keep and change before changing anything.

## Constraints
- pnpm, TypeScript strict, ESM, exact pinned versions of stable releases.
- Don't add libraries or features beyond the docs; list suggestions at the end instead.
- Don't rewrite the .md files unless I approve.

## Work in 2 steps. After each: run lint/typecheck/test, show the file tree, report honestly, STOP and wait for "continue".

### Step 1 — Tooling and structure
- Vite + React 19 + TS; path alias `@/` → src.
- ESLint flat config + Prettier; Steiger for FSD rules; scripts: dev, build, preview, lint, typecheck, test, format, gen:api.
- FSD folders: app, pages, widgets, features, entities, shared (each with a README-free index.ts where needed).
- Tailwind + shadcn/ui (button, card, input, label, skeleton only).
- .env.example (VITE_API_URL, VITE_OPENAPI_URL), .gitignore, .nvmrc (22).

### Step 2 — API client, providers, first screen, CI
- `pnpm gen:api` using openapi-typescript → src/shared/api/schema.d.ts.
- shared/api/client.ts with openapi-fetch; middleware placeholders for token + 401 refresh (TODO, no auth yet); error mapping to a typed ApiError.
- app/providers: QueryClientProvider (staleTime 30s, retry 1), RouterProvider; app/router.tsx with lazy pages.
- entities/system: health query + query key factory.
- pages/dashboard: shows API health with loading/error states; simple app shell layout (sidebar placeholder + header).
- Vitest + Testing Library + MSW; one test for the dashboard (ok + error).
- .github/workflows/ci.yml: pnpm install (cache) → lint → typecheck → test → build.
- README.md: setup, commands, env vars.

## Done when
`pnpm dev` shows the dashboard with API status "ok" from the running backend, and lint/typecheck/test/build pass.

Start with a short plan for Step 1 and wait for my "go".
```
