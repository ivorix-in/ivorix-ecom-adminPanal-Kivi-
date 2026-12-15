> **Copy.** Source of truth: `ivorix-ecom-backend/docs/DOMAIN.md`. Update this copy whenever the backend version changes. Frontends display and validate; the backend enforces.

# Domain rules

Business rules every app must respect. If code disagrees with this file, the code is wrong (or this file needs an ADR-backed update).

## Money

- `Money = { amount: integer (minor units), currency: 'INR' | 'AED' | … }`. ₹1,999.00 → `{ amount: 199900, currency: 'INR' }`.
- All arithmetic via the backend `Money` value object (`src/shared/domain/money.ts`); frontends only format and convert for input. Rounding: half-up at line level, then sum.
- One currency per store in v1.

## Catalog setup (before products)

Admins configure these once; products are built from them. Setup order: Attributes → Product Types → Categories → stock defaults → pricing setup.

### Attribute
- Reusable field definition: `code` (unique, snake_case), `label`, `type` (`TEXT | NUMBER | SELECT | MULTISELECT | BOOLEAN | COLOR | MEASUREMENT`), `options[]` (for select/color: `{ value, label, hex? }`), `unit?` (kg, g, L, ml, cm), `validation` (required, min, max, regex), `isFilterable`, `canBeVariantAxis`.
- Used either as a **spec** (describes the product: Material, Grip) or as a **variant axis** (creates SKUs: Color, Weight).
- An attribute in use by products can't change `type`; options can be added, and removed only if unused.

### Product Type (template)
- `name`, `specAttributes[]` (with `required` per type), `variantAxes[]` (max 3, each must have `canBeVariantAxis`), `allowedSellingModes` (`PACK`, `LOOSE`), `taxClassId`.
- The admin product form is generated from the product type. Changing a product type's attributes does not delete existing product data; missing required specs are flagged.

### Category
- Tree: `name`, `slug` (unique), `parentId?`, `ancestors[]` (`{ id, name, slug }`, kept in sync on move), `defaultProductTypeId?`, `image?`, `sortOrder`, `isActive`, `seo`.
- Product ↔ category is many-to-many with one `primaryCategoryId` (breadcrumbs, canonical URL).
- A category with products or children can't be deleted, only deactivated or moved.
- Category = where it's shown; Product Type = how its data is structured. They are independent.

### Product specs storage
- Stored as `specs: [{ code, value }]` (attribute pattern) with a compound index on `specs.code` + `specs.value` for storefront filters.

### Pricing module
- **Base price** (catalog): stored on each variant. Admin helpers fill it: option adjustments (base + per-value delta), per-unit formula (rate × weight), bulk set by scope. Results are saved; rules are not re-run silently.
- **Runtime prices** (pricing module): `customer_groups`, `price_lists` (assigned to groups), `price_list_entries` (variant price + optional quantity tiers), scheduled `salePrice` with start/end.
- Resolution order when the cart/checkout asks for a price: customer's price list → quantity tier → active sale price (if lower) → variant base price.
- Frontends never calculate charged prices; they display what the API returns.

## Catalog

### Product
- Fields: `name`, `slug` (unique), `description`, `categoryIds`, `images`, `status: DRAFT | ACTIVE | ARCHIVED`, `sellingMode: PACK | LOOSE`, `unitLabel` (piece/pair/set), `options[]`, `seo`.
- **No price, no stock** on product. "From ₹X" is computed from active variants.

### Options
- Up to 3 options per product (e.g. Color, Weight, Size), each with ordered values.
- Option value may carry display data (e.g. color hex, swatch image).

### Variant (SKU)
- One per combination of option values. Fields: `sku` (unique, uppercase, `PREFIX-VAL1-VAL2`), `optionValues` map, `price`, `mrp`, `wholesalePrice?`, `costPrice?`, `weightGrams` (shipping), `barcode?`, `images?`, `isActive`.
- Invariants: `price.amount > 0`; `mrp ≥ price`; `wholesalePrice ≤ price` if set; same currency on all money fields.
- Generating variants: system creates all combinations; admin may deactivate ones that don't exist. Removing an option value deactivates (doesn't delete) variants that have orders.
- A product with zero active variants cannot be ACTIVE.

### Pricing operations (admin)
- Inline edit one variant.
- Bulk set by scope: all / by option value (e.g. Weight = 5 kg) — sets only fields provided; validates invariants for every affected variant before writing anything (all-or-nothing).
- Every price change writes a `PriceChanged` event (audit, storefront revalidation).

### Selling modes
| | PACK | LOOSE |
|---|---|---|
| Weight is | an option (variant per pack size) | not an option |
| Price | per variant | per unit (kg/litre) on variant |
| Cart quantity | integer | decimal with `minQty` and `step` |
| Stock unit | pieces | grams/ml |

## Inventory

- Per variant: `onHand`, `reserved`; `available = onHand − reserved`.
- All changes go through movements: `RECEIVE`, `ADJUST`, `RESERVE`, `RELEASE`, `COMMIT`, `RETURN` (with actor + reason). Never set numbers directly.
- Reserve at order placement (transaction), release on cancel/payment timeout, commit on fulfilment.
- Low-stock threshold per variant (default from settings).

## Cart

- Lines reference `variantId` + `quantity`. Prices are **re-read from catalog** on every cart read; the cart never trusts stored prices.
- Guest cart (cookie id) merges into customer cart on login (sum quantities, clamp to available).
- Lines for inactive/out-of-stock variants are flagged, not silently removed.

## Orders

- Created from a validated cart in one transaction: snapshot lines, compute totals, reserve stock, create payment intent.
- Line snapshot: `productName`, `variantLabel` ("Black / 5 kg"), `sku`, `unitPrice`, `quantity`, `taxRate`, `lineTotal`.
- Totals: `subtotal`, `discount`, `shipping`, `tax`, `grandTotal` (all Money).
- Status machine:

```
PENDING_PAYMENT ──pay──► PAID ──► PROCESSING ──► SHIPPED ──► DELIVERED
      │                   │            │
      └─timeout/cancel─►  CANCELLED ◄──┘ (before ship)
PAID/DELIVERED ──refund──► REFUNDED (full) / partial refund recorded
```

- Transitions only via use cases; each writes an `OrderStatusChanged` event with actor.
- Order numbers human-friendly and sequential per store (`ORD-2026-000123`), separate from DB id.

## Payments

- `PaymentGateway` interface: `createIntent`, `verifyWebhook`, `capture?`, `refund`.
- Webhooks: verify signature, store gateway event id, ignore duplicates (idempotent), then transition order.
- Never mark paid from the client redirect alone — only from a verified webhook or server-side verification call.

## Customers & staff

- Customers: email or phone login, addresses (default shipping/billing).
- Staff roles: `OWNER`, `MANAGER`, `STAFF`; permissions like `catalog:read`, `catalog:write`, `inventory:adjust`, `orders:manage`, `orders:refund`, `settings:write`, `staff:manage`.

## Tax (v1)

- Tax rate per product category (GST slabs for India, VAT for UAE); prices entered **tax-inclusive** by default; tax amount derived and stored per order line.
