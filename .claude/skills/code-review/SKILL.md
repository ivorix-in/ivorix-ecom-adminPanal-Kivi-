---
name: code-review
description: Review checklist for diffs and pull requests in this repo — architecture boundaries, clean architecture layers, FSD rules, Next.js caching, money handling, security, tests. Use whenever asked to review code, check a PR, look over changes, or before saying a non-trivial task is done.
---

# Code review checklist

Report findings grouped as **Must fix**, **Should fix**, **Nice to have**, each with file:line and a concrete suggestion. Don't nitpick formatting that Prettier handles.

## Architecture
- [ ] API: no Express/Mongoose in `domain/`/`application/`; cross-module imports only via `index.ts`
- [ ] Logic lives in domain/use cases, not controllers, hooks, or components
- [ ] Admin: FSD import direction respected; no same-layer cross-slice imports; slice segments are `components/`, `hooks/`, `model/` (an `api/` segment only with real logic)
- [ ] Web: route files thin; `server-only` on server queries; correct rendering strategy and fetch tags

## UI (admin)
- [ ] Built from `@/shared/core-components`; no hand-rolled copy of a kit component (see `CLAUDE.md` UI rules)
- [ ] Missing behaviour added as a prop or variant on the shared component; new shared components shown on `/ui-kit`
- [ ] Colour tokens, not raw hex; works in light and dark; controls labelled and keyboard reachable

## Correctness
- [ ] Money as integer minor units via shared helpers
- [ ] Price/stock read from variants; cart/order totals computed server-side
- [ ] Multi-document writes in transactions; events after commit; handlers idempotent
- [ ] Status changes go through use cases (no raw `status` updates)

## Contracts
- [ ] Backend: shapes in Zod + registered in OpenAPI; spec regenerated and committed
- [ ] Frontends: types come from the generated `schema.d.ts`; calls go through the generated `*.endpoints.ts` functions, from hooks; no hand-written duplicates of API types or URL strings in components

## Security
- [ ] Auth + permission checks on every admin route
- [ ] No secrets/tokens in logs, client bundles, or localStorage
- [ ] Input size limits, rate limits on auth/checkout, webhook signatures verified

## Performance
- [ ] Indexes for new queries (+ migration)
- [ ] No N+1 queries; pagination on lists
- [ ] Storefront: minimal client JS, images optimized

## Tests & docs
- [ ] Tests at required levels, meaningful names, deterministic
- [ ] `docs/DOMAIN.md` / ADRs updated if rules or decisions changed
