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
- Tree: `name`, `slug` (unique), `description?`, `image?` (an uploaded image, stored as a key), `parentId?`, `ancestors[]` (`{ id, name, slug }`, kept in sync on rename and move), `sortOrder`, `isActive`, `version`. `defaultProductTypeId?` comes with product types.
- Up to 3 levels (a top-level category is level 1). Trees deeper than that are refused (400 on `parentId`), also when moving a category that has subcategories.
- `name` is unique per parent (case-insensitive): "Accessories" may exist under Phones and under Laptops, not twice under Phones. `slug` is unique among all live categories and made from the name when not given; it does not follow a renamed category (links stay stable).
- Move: `PATCH` with `parentId` (`null` = top level). A category can't be moved into itself or its own subcategories (422). The names and slugs stored in the `ancestors` of the whole subtree are rewritten (the rewrite is safe to repeat).
- Visibility is `isActive`, changed only by the action endpoints `activate` and `deactivate` (never a field in PATCH; repeating one changes nothing). Deactivating a category does not change its subcategories: the storefront must hide a category whose parent is inactive.
- Delete is a soft delete and frees the name and slug. Deleting a category deletes its whole branch: every subcategory below it is marked as deleted in the same action (rows are kept with `deletedAt`, nothing is erased), and the admin panel warns about this before it confirms. Once products exist, a category with products can't be deleted, only deactivated or moved (not enforced yet).
- Product ↔ category is many-to-many with one `primaryCategoryId` (breadcrumbs, canonical URL).
- Category = where it's shown; Product Type = how its data is structured. They are independent.
- Mutable resource: every change bumps `version`; `PATCH` accepts `If-Match: <version>` and answers 409 on mismatch.
- Image: uploaded through `POST /admin/media/images` with `folder=categories` (same rules as the brand logo), then the returned `key` is sent with the category.
- No SEO fields: the admin panel does not manage search-engine listing text; the storefront derives it from the name and description.

### Brand
- Fields: `name` (unique, case-insensitive), `slug` (unique, made from the name when not given), `description?`, `logo?` (an uploaded image, stored as a key), `websiteUrl?` (https), `origin?` (free text, e.g. "India"), `isFeatured`, `sortOrder`, `status`, `version`.
- Status: `LISTED` (the storefront may show it), `UNLISTED` (hidden, can be listed), `BLOCKED` (banned by an admin: hidden, has a `blockedReason`, cannot be listed until unblocked).
- Transitions are action endpoints, never a field in PATCH:
  - `list`: UNLISTED → LISTED. A blocked brand is refused (422): unblock it first.
  - `unlist`: LISTED → UNLISTED. A blocked brand is refused (422).
  - `block` (reason required): LISTED or UNLISTED → BLOCKED.
  - `unblock`: BLOCKED → UNLISTED (clears the reason). Listing again is a separate, deliberate step.
  - Repeating an action when the brand is already in that state changes nothing.
- A new brand starts `UNLISTED` unless created as `LISTED`; it is never created blocked.
- Edit is allowed in any status. Name and slug are unique among live brands; the slug does not follow a renamed brand (links stay stable).
- Delete is a soft delete and frees the name and slug. A `LISTED` brand must be unlisted first. Once products exist, a brand used by products can't be deleted, only blocked or unlisted (not enforced yet).
- Only `LISTED` brands may appear on the storefront. Assigning a `BLOCKED` brand to a product will be refused (when products exist).
- Mutable resource: every change bumps `version`; `PATCH` accepts `If-Match: <version>` and answers 409 on mismatch.
- Logo: uploaded through `POST /admin/media/images` (PNG, JPEG or WebP, up to 2 MB, type checked from the file content), then the returned `key` is sent with the brand. Arbitrary URLs are not accepted.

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

## Promotions (offers)

- An offer has a name, optional description, percentage (`PERCENTAGE`, greater than 0 and at most 100) or fixed minor-unit amount (`FIXED_AMOUNT`), scope (`ALL`, `CATEGORIES`, `BRANDS`), `startsAt`, `endsAt`, `isEnabled` and `version`.
- Store dates in UTC. The start time is inclusive and the end time exclusive. A new offer is disabled. Effective status is `INACTIVE` when disabled, `SCHEDULED` before the start, `ACTIVE` during the schedule, and `EXPIRED` on or after the end if enabled. Time alone does not bump the version.
- Scope IDs refer to live catalog records and must be unique within an offer. Check references on creation, scope changes and activation. Product/variant scopes depend on the product catalog.
- Enable and disable through action endpoints. Enabling an already-enabled offer is safe to repeat. A disabled offer with an elapsed end date must be rescheduled before enabling. A current or scheduled offer must be disabled before soft deletion.
- Offers are mutable and use `If-Match: <version>` for edits. A superseded version is refused with 409. Role permissions are `offers:read`, `offers:create`, `offers:update`, `offers:publish` and `offers:delete`. Owners and managers have all five permissions. Staff have read access. Custom roles can be granted the relevant permissions. A delegated staff manager needs `offers:read` to manage the built-in staff role under the existing permission-grant rules.
- Applying offer discounts to resolved variant prices, choosing between overlapping offers, and snapshotting discounts on order lines are responsibilities of the future pricing and checkout integration.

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

## Customers & admins

- Customers: email or phone login, addresses (default shipping/billing).
- Admin accounts ("staff" on screen) each have one role. Permissions are `resource:action` strings (defined by the backend); every admin route checks one.
- Brands and categories have one permission per action: `brands:` `read`, `create`, `update`, `publish` (list and unlist), `block`, `unblock`, `delete`; `categories:` `read`, `create`, `update`, `publish` (activate and deactivate), `delete`. Creating one that is already listed or active also needs `publish`. `catalog:read` and `catalog:write` are for products.
- Built-in roles `OWNER` (everything), `MANAGER` and `STAFF` cannot be edited or deleted. Custom roles have a name (unique in any letter case, built-in names included), an optional description and at least one permission.
- A role in use (by any account, active or not) cannot be deleted. A role edit applies on each holder's next request.
- Nobody can grant a permission they do not hold, or change an account or role that holds one. Only an `OWNER` can create, promote to or change an `OWNER`.
- You cannot deactivate yourself, change your own role or reset your own password. With the owner-only rule, an active owner always remains (`pnpm seed:owner` is the recovery path).
- Accounts are deactivated, never deleted. Deactivating takes effect at once and signs the account out everywhere.
- A new account gets a temporary password (no email invite yet). Until it is changed the account has no permissions. A password reset does the same and signs the account out. Changing your own password signs out your other devices.

## Tax (v1)

- Tax rate per product category (GST slabs for India, VAT for UAE); prices entered **tax-inclusive** by default; tax amount derived and stored per order line.
