# AmazeCloset Marketplace — notes for the backend team (Phases 2–3)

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
Checkout (Phase 3) records order requests the same way: payment `PENDING`.

## Phase 3 — accounts, checkout and customer dashboard

### New pages

| Route | Purpose |
|---|---|
| `/login` | Sign in / create account, `?next=` returns the customer where they were. One-click **demo account** for walkthroughs. |
| `/checkout` | Bag → Account → Delivery → Review. Guests browse and fill the bag freely; sign-in is asked at the Account step. |
| `/checkout/confirmation/[ref]` | Order request received, with **Payment Pending – Gateway Not Connected**. |
| `/account` | Dashboard: Overview, My Orders, My Rentals, Wishlist, Addresses, Profile (`?tab=`). The original profile & measurements form is the Profile tab. |
| `/account/orders/[ref]` | Order detail with a progress timeline per rental and per partner shipment; cancel while unpaid. |

The bag drawer's "Book Now" is now "Checkout"; the bag page's main button is
"Proceed to Checkout". The single-outfit reservation flow (`/booking`) is
unchanged and still available from product pages.

### Where the data lives today (DEMO)

`src/lib/demo-store/index.ts` keeps customers, sessions, addresses and orders
in the browser's `localStorage` (`ac_demo_users`, `ac_demo_session`,
`ac_demo_orders`). Nothing is shared between devices. Passwords are hashed
(SHA-256 with the email) only so they are not stored as plain text — this is
**not** real authentication. There is no email or mobile verification yet.

Every function names the endpoint it stands in for. Replace them with:

| Demo function | Endpoint to build |
|---|---|
| `register`, `login`, `logout`, `currentUser` | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/session` (NextAuth is planned) + email / OTP verification |
| `updateProfile` | `PATCH /api/me` |
| `saveAddress`, `deleteAddress` | `POST /api/me/addresses`, `PATCH/DELETE /api/me/addresses/:id` |
| `createOrder` | `POST /api/orders` |
| `listOrders`, `getOrder` | `GET /api/orders`, `GET /api/orders/:ref` |
| `cancelOrder` | `POST /api/orders/:ref/cancel` |

### Order model (`CustomerOrder` in `src/lib/types.ts`)

- `orderRef` `AC-ORD-{year}-{5 digits}`; one order can mix rentals and purchases.
- `rentals[]`: one line per outfit/piece with its own `bookingRef`
  (`AC-{year}-{4 digits}`), event date, rental window, fee, deposit,
  fulfilment (`DOORSTEP` / `SHOWROOM_PICKUP`) and `BookingStatus`.
- `shipments[]`: purchases split **per partner** (`AC-PO-{n}-{i}`), each with
  items, subtotal and `PurchaseStatus`
  (`PENDING_PAYMENT → CONFIRMED → PROCESSING → READY_FOR_DISPATCH → SHIPPED → DELIVERED`, or `CANCELLED`).
- `totals`: rental fees, deposits, purchases, `delivery: null` (to be
  confirmed by partners), total. `paymentStatus` stays `PENDING`.

The server must, on `POST /api/orders`: re-check every rental's availability
inside a transaction (same rule as `checkProductAvailability`), re-check
purchase stock, price everything server-side, reserve stock, and create the
order with payment pending. Only a verified gateway callback may move it to
`PAID` / `CONFIRMED`.

### Server demo writes on Vercel

The original API routes write to `data/amazecloset-db.json`. Vercel cannot
write to deployed files, so `writeDb` now falls back to the server's temp
folder. That keeps the reservation, B2B, contact and newsletter forms working
in the preview, but the data resets whenever the server restarts. Replace
`src/lib/db/store.ts` with the real database.

## Still for the backend

Real authentication and verification, server-side orders and payments
(Razorpay order + signature check + webhook), vendor accounts and approval,
product ownership rules, stock reservation, delivery tracking and partner
status updates, image upload, notifications, and admin roles.
