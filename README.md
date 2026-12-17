# ivorix-ecom-adminPanal-Kivi-

React + Vite admin panel for the Ivorix e-commerce platform (Feature-Sliced Design, TanStack Query). It talks only to the backend API, using types generated from the backend's OpenAPI spec.

Rules for working in this repo: [CLAUDE.md](CLAUDE.md). Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Setup

Needs Node 22+ and pnpm. The backend (`ivorix-ecom-backend`) must be running on port 4000 for the app to show data.

```bash
pnpm install
cp .env.example .env     # optional: only needed if your backend is not on localhost:4000
pnpm gen:api             # generate src/shared/api/schema.d.ts from the backend spec
pnpm dev                 # http://localhost:5173
```

To sign in you need an admin account. Create the first one in the backend repo with `pnpm seed:owner`. The backend must allow this origin: put `http://localhost:5173` in its `CORS_ORIGINS`.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server on :5173 |
| `pnpm build` | Typecheck and production build into `dist/` |
| `pnpm preview` | Serve the production build locally |
| `pnpm lint` | ESLint and Steiger (Feature-Sliced Design import rules) |
| `pnpm typecheck` | TypeScript strict check |
| `pnpm test` | Vitest + Testing Library + MSW (API mocked, no backend needed) |
| `pnpm format` | Prettier (code only; docs are not reformatted) |
| `pnpm gen:api` | Regenerate API types and one typed function per endpoint (`src/shared/api/generated/<tag>.endpoints.ts`, one file per API area) from the backend OpenAPI spec |

Run `pnpm lint && pnpm typecheck && pnpm test` before opening a PR.

## Environment variables

Read at build time by Vite (see [.env.example](.env.example)).

| Variable | Default | Notes |
|---|---|---|
| `VITE_API_URL` | `http://localhost:4000/api/v1` | Backend base URL including `/api/v1`, no trailing slash |
| `VITE_OPENAPI_URL` | `http://localhost:4000/api/v1/openapi.json` | Used only by `pnpm gen:api`; may also be a path to a local `openapi.json` |

## How sign-in works

- `/login` posts email and password to `POST /admin/auth/login`. The access token is kept **in memory only**; the refresh token is an httpOnly cookie set by the backend.
- On page load the app calls `POST /admin/auth/refresh` once to restore the session. When an API call returns 401, the client refreshes the token once and retries; if that fails the user is sent back to `/login`.

## How a screen talks to the API

```
OpenAPI spec --pnpm gen:api--> shared/api/generated/<tag>.endpoints.ts   (plain typed function per endpoint, one file per tag, never edited by hand)
                                        |
slice hooks/      custom hooks (TanStack Query) that call the generated functions
slice components/ and pages call the hooks
```

After the backend contract changes, run `pnpm gen:api` and commit the regenerated files.

## Layout

```
src/
├── app/        entry, providers, router, route guard, global styles
├── pages/      login, dashboard
├── widgets/    app-shell (sidebar + header)
├── features/   login, logout
├── entities/   session, system
└── shared/     api (typed client, errors, token, generated/<tag>.endpoints.ts), config, lib, test helpers, ui (shadcn)

Each slice (entities, features, widgets, pages) groups its files into `hooks/`, `components/` and `model/`. Add an `api/` folder to a slice only when it needs real API logic (mapping, combining calls).
```
