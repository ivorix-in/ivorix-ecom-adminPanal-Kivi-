> **Copy.** Source of truth: `ivorix-ecom-backend/docs/CONVENTIONS.md`.

# Conventions

## Code style

- TypeScript strict; ESLint (flat config) + Prettier in each repo. CI blocks on lint/type errors.
- No `any`; no non-null `!` without a comment explaining why it's safe.
- Prefer pure functions and small modules (< ~200 lines). Early returns over nesting.
- Comments explain **why**, not what. Public functions in domain/application get a one-line JSDoc.

## Naming

| Thing | Convention | Example |
|---|---|---|
| Files | kebab-case with role suffix | `create-product.use-case.ts`, `product.repository.ts`, `product.model.ts`, `product.controller.ts` |
| React components | PascalCase file + export | `VariantTable.tsx` |
| Hooks | `useX` | `useProductQuery` |
| Zod schemas/types | PascalCase, same name for schema + type | `CreateProductInput` |
| Enums | PascalCase type, UPPER_SNAKE values | `OrderStatus.PENDING_PAYMENT` |
| Env vars | UPPER_SNAKE, app prefix on frontends | `MONGO_URI`, `NEXT_PUBLIC_SITE_URL`, `VITE_API_URL` |
| Permissions | `resource:action` | `catalog:write` |

## Git

- Trunk-based: short-lived branches off `main` → PR → squash merge.
- Branch: `feat/catalog-bulk-price`, `fix/cart-merge-qty`, `chore/ci-cache`.
- Commits: Conventional Commits with scope = app/module: `feat(api/catalog): bulk set variant price`.
- PR template: what/why, screenshots for UI, test evidence, contract changes, migration notes.

## Testing

| Level | Where | Tools | Required for |
|---|---|---|---|
| Unit | next to source `*.spec.ts` | Vitest | domain entities, value objects, use cases, money helpers, pure UI logic |
| Integration | backend `tests/integration` | Vitest + Supertest + mongodb-memory-server (replSet) | every endpoint (happy path + main failures + auth) |
| Component | admin and frontend repos | Vitest + Testing Library + MSW | features with logic (forms, variant picker) |
| E2E | `e2e/` | Playwright | critical flows: login, create product, buy product |

- Test names describe behaviour: `it('rejects price above MRP for any variant in scope')`.
- No real network in tests; fake gateways implement the same interface.

## Definition of Done

- [ ] OpenAPI spec regenerated and committed (backend), types regenerated (admin/frontend) if shapes changed
- [ ] Business rules enforced in domain, not only in UI
- [ ] Tests at the right levels pass
- [ ] `pnpm lint && pnpm typecheck && pnpm test` green
- [ ] Loading/empty/error states (UI)
- [ ] Indexes + migration (if new query paths)
- [ ] Docs/ADR updated if a decision or rule changed
