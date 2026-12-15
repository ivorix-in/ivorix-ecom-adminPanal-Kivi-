---
name: testing
description: Conventions and templates for writing tests across the Ivorix e-commerce repos — Vitest unit tests for domain and use cases, Supertest integration tests with mongodb-memory-server for API endpoints, Testing Library + MSW for admin/web components, and Playwright e2e. Use whenever writing, fixing, or reviewing tests, or when a change needs tests before it is done.
---

# Testing playbook

See `docs/CONVENTIONS.md` for which levels are required.

## API — unit (domain / use case)

```ts
describe('Variant.setPrices', () => {
  it('rejects price above MRP', () => {
    const v = makeVariant({ price: inr(899), mrp: inr(1099) });
    expect(() => v.setPrices({ price: inr(2100) })).toThrow(PriceAboveMrpError);
  });
});
```

Use case tests use in-memory fakes (`tests/fakes/in-memory-variant.repository.ts`) that implement the domain interface. No Mongo.

## API — integration

```ts
const app = await buildTestApp();            // real modules, mongodb-memory-server replSet
const admin = await loginAs(app, 'MANAGER');

it('POST /admin/products/:id/variants/bulk-price updates only scoped variants', async () => {
  const product = await seedProductWithVariants(app);
  const res = await request(app).post(`/api/v1/admin/products/${product.id}/variants/bulk-price`)
    .set(admin.headers)
    .send({ scope: { type: 'OPTION_VALUE', option: 'Weight', value: '5 kg' }, prices: { price: inr(2100), mrp: inr(2399) } });
  expect(res.status).toBe(200);
  expect(res.body.data).toHaveLength(2);
});
```

Always cover: happy path, validation error (400), unauthenticated (401), missing permission (403), not found / conflict where relevant.

## Admin / web components

- Testing Library: query by role/label, not test ids.
- MSW handlers: admin uses `src/shared/test` (`server`, `renderWithProviders`; add handlers per test with `server.use(...)`); web uses `src/test/mocks`.
- Test behaviour: "shows error when price > MRP", "calls API with minor units".

## E2E (Playwright)

Critical flows only: admin login → create product with variants → set prices; customer browse → pick variant → checkout (gateway in test mode).

## Rules

- Deterministic: inject `Clock`, seed ids, no real network.
- Factories (`makeVariant`, `seedProductWithVariants`) over inline object literals.
- A failing test is fixed or the bug is fixed — never skipped without an issue link.
