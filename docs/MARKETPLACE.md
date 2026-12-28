# AmazeCloset Marketplace — Phase 2 notes for the backend team

Phase 2 adds a multi-vendor Rent / Buy marketplace on top of the approved site.
The original `/collections` pages, home page and booking flow are unchanged
in look; they now list outfits only.

## New pages

| Route | Purpose |
|---|---|
| `/shop` | Shop All, with optional personalised discovery (Bride / Groom / Guest, city, occasion, look) |
| `/shop/[department]` | `women`, `men`, `jewellery`, `accessories` |
| `/shop/[department]/[sub]` | Sub-category, e.g. `/shop/jewellery/necklaces` |
| `/designers`, `/designers/[slug]` | Partner (vendor) index and collection |

Shop URLs are shareable: `?dept=` (Shop All only), `sub`, `mode=rent|buy`,
`for=bride|groom|guest`, `occasion`, `city`, `vendor` (slug), `size`, `color`,
`maxRent`, `maxBuy`, `instock=1`, `q`, `sort=recommended|newest|price_asc|price_desc|popular`.

## Data model additions (`src/lib/types.ts`)

- **Product** (all optional so older records load): `vendorId`, `department`,
  `subcategory`, `modes` (`["RENT"]`, `["BUY"]` or both — never assume both),
  `purchasePrice`, `mrp`, `audience` (`BRIDE` / `GROOM` / `GUEST`),
  `specifications[]`. Each size gains `saleQty` (stock to sell), separate from
  `stockQty` (units to rent).
- **Vendor**: `id, slug, name, businessType, city, description, status`
  (`PENDING | APPROVED | REJECTED | SUSPENDED`), `dispatchDays`, `returnPolicy`.
  Only products of **approved** vendors are listed (`publicProducts`).
- **CategoryNode**: managed category tree (department → sub-categories). The
  header's Shop panel, shop pages and filters all read it — nothing else is
  hard-coded.
- **CartItem**: `mode`, `quantity`, `maxQuantity`, `purchasePrice`, `vendorName`.

Rules live in `src/lib/marketplace/index.ts` (pure functions, server and
browser): Rent/Buy eligibility, stock, discount, filtering, sorting, facets.
Demo vendors, categories and the jewellery / accessories catalogue are in
`src/lib/marketplace/demo-data.ts` and are **demo only**.

## API changes

`GET /api/products` accepts, in addition to the existing filters:
`department` (`apparel` = women + men, or a slug), `subcategory`,
`mode` (`RENT|BUY`), `vendor` (slug), `city`, `for` (`BRIDE|GROOM|GUEST`),
`maxBuy`, and `sort=popular`. Products of non-approved vendors are excluded.

## Payments

No gateway is connected, so bookings are always saved as
`paymentStatus: PENDING`, `bookingStatus: PENDING_PAYMENT`, with no payment
reference. The screens say "Payment Pending – Gateway Not Connected". The real
backend should set `PAID` / `CONFIRMED` only after the gateway verifies payment.
Purchase checkout is not built yet (Phase 3); the bag says so.

## Still for the backend

Vendor accounts and approval, product ownership rules, real stock
reservation, order model for purchases (multi-vendor), delivery tracking,
image upload, login and roles.
