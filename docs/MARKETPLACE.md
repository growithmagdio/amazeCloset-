# AmazeCloset Marketplace — notes for the backend team (Phases 2–4)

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

## Phase 4 — Lookbook Builder

Customers combine an outfit, jewellery and accessories (and pieces they
already own) into complete looks, compare looks, and add a look to the bag.
The main journey is **Lookbook → Add look to bag → Phase 3 checkout**.
Styling appointments are optional and never required.

### New pages and entry points

| Route | Purpose |
|---|---|
| `/lookbook` | My Lookbooks: create, rename, delete, start from wishlist |
| `/lookbook/[id]?look=` | Builder: look tabs, board, pieces, totals, availability, add to bag |
| `/lookbook/[id]/compare` | Compare up to 4 looks, budget target, availability |
| `/lookbook/wardrobe` | My Wardrobe: pieces the customer owns (name, type, optional photo) |
| `/lookbook/requests` | Optional styling appointment requests |
| `POST /api/lookbook/check` | Server check of a look's pieces (see below) |

Entry points: "Lookbook Builder" in the Shop panel (no new top-level header
item), "My Lookbooks" in the menu drawer, "Add to Lookbook" on product pages
and quick view, and a "Lookbooks" tab in My Account.

### Slots

Slots come from the category tree (`src/lib/lookbook/index.ts`,
`allSlots` / `visibleSlots`): one Outfit slot (women + men departments),
one slot per jewellery type (Necklace incl. bridal sets, Earrings, Bangles,
Maang Tikka, Nethi Chutti, Ring), Bag (handbags + clutches) and Accessory.
Any new department becomes a slot automatically, and a department whose
slug or name looks like footwear is labelled **Footwear**. A slot is only
shown when at least one listed product is in it (or the customer has filled
it), so **no empty footwear slot exists today**. One piece per slot; several
jewellery slots give several jewellery pieces per look.

### Rules the frontend applies (the backend must enforce the same)

- Rent / Buy switch only when the product supports both; sizes offered per
  mode (`stockQty` for rent, `saleQty` for buy). Switching mode drops a size
  that is not offered for the new mode.
- One event date and rental duration (3 / 5 / 7) per look; every rental
  piece is priced and checked for it. Earliest date = today + 3 days (same as
  checkout).
- Totals: rental charges, purchase charges, owned pieces (₹0), **estimated
  spend = rental + purchase**, refundable deposits shown separately and
  **never** included in the estimated spend.
- Prices always come from the live catalogue, never from the copy saved
  with the look.
- Availability is shown only after a check, with the time it ran, and it
  is cleared as soon as the look changes. Wording always says nothing is
  reserved until the order is placed.
- Owned (wardrobe) pieces are ₹0, labelled as the customer's own, and never
  added to the bag or sent to checkout.

### Add look to bag

`AddLookToBagDialog` calls `POST /api/lookbook/check`, then shows two lists:
pieces that will be added (with any price change since the page loaded) and
pieces that are not added with the reason (no size, no date, date too soon,
booked for those dates, sold out in that size, no longer offered in that
mode, no longer listed, or owned). Only the first list goes into the
existing bag (`addItemsToCart` in `AppProvider`, same `CartItem` shape as
product pages), so the Phase 3 checkout re-checks and places the order as
before. Skipped pieces stay in the look.

### `POST /api/lookbook/check`

Request:

```json
{ "eventDate": "2027-02-06", "durationDays": 3,
  "items": [{ "key": "li-…", "productId": "prod-…", "mode": "RENT", "size": "M" }] }
```

Response:

```json
{ "checkedAt": "2026-12-28T17:55:00Z", "eventDate": "2027-02-06", "durationDays": 3,
  "results": [{ "key": "li-…", "status": "AVAILABLE",
                "rentalPrice": 11200, "securityDeposit": 7500, "remainingUnits": 2 }] }
```

`status` is `AVAILABLE`, `UNAVAILABLE`, `NEEDS_DETAILS` or `NOT_LISTED`, with
a customer-facing `message` when not available. Buy results return
`purchasePrice` and `saleQty`. Only products from approved partners count as
listed. It uses the same `checkProductAvailability` as product pages. It
**reserves nothing**; the real hold happens when the order is created.

### Where the data lives today (DEMO)

`src/lib/lookbook/store.ts` keeps everything in localStorage:
`ac_lookbooks`, `ac_wardrobe`, `ac_look_requests`. `LookbookProvider`
(`src/components/providers/LookbookProvider.tsx`) is the only code that
reads or writes them. Each record has `ownerUserId`: `null` for a guest;
when a guest signs in (demo auth) their records are given the customer's id
and from then on appear only for that customer.

Limitations of the demo storage:

- One browser and device only; clearing site data deletes it.
- A few MB per site; wardrobe photos are resized in the browser (max 640 px
  JPEG) and the UI warns if storage is full.
- Nothing is visible to staff or partners; styling requests are not sent
  anywhere.
- Not secure: anyone using the same browser profile can see it.

### Data model (`src/lib/types.ts`)

`Lookbook { id, name, occasion?, looks[], budgetTarget?, ownerUserId, createdAt, updatedAt }`
`Look { id, name, eventDate?, durationDays, items[], notes?, createdAt, updatedAt }`
`LookItem { id, slotId, source: CATALOGUE | WARDROBE, productId?, mode?, size?, wardrobeItemId?, snapshot{name, designer?, vendorName?, image?}, addedAt }`
`WardrobeItem { id, name, slotId, photo?, notes?, ownerUserId, createdAt }`
`LookRequest { id, requestRef, lookbookId, lookId, lookName, lookbookName, format: STUDIO_VISIT | VIDEO_CALL, preferredDate, preferredWindow, city, contact{name, phone, email}, notes?, pieces[], status: REQUESTED | CONFIRMED | COMPLETED | CANCELLED, ownerUserId, createdAt, updatedAt }`

Suggested tables: `lookbooks`, `looks` (FK lookbook, position),
`look_items` (FK look, slot_id, product_id nullable, wardrobe_item_id
nullable, mode, size; unique (look_id, slot_id)), `wardrobe_items` (FK
customer, photo_url), `look_requests` (FK customer, look). Limits used by
the UI: 8 looks per lookbook, compare up to 4, 30 pieces per check.

### API the backend team should provide

| Method & path | Replaces |
|---|---|
| `GET /api/lookbooks` | `loadState().lookbooks` (current customer only) |
| `POST /api/lookbooks`, `PATCH/DELETE /api/lookbooks/:id` | create / rename / budget / delete |
| `POST /api/lookbooks/:id/looks`, `PATCH/DELETE /api/looks/:id`, `POST /api/looks/:id/duplicate` | look actions |
| `PUT /api/looks/:id/items/:slotId`, `PATCH/DELETE /api/look-items/:id` | place, change mode/size, remove |
| `POST /api/lookbooks/claim` | move guest lookbooks into the account at sign-in |
| `GET/POST/PATCH/DELETE /api/wardrobe` + signed photo upload | My Wardrobe |
| `POST /api/look-requests`, `GET /api/look-requests`, `POST /api/look-requests/:id/cancel` | styling requests (notify the styling desk) |
| `POST /api/lookbook/check` | keep as is, backed by the real stock tables |
| `POST /api/cart/items:batch` (optional) | server bag, if the bag moves server-side |

Every endpoint must check that the lookbook, look, wardrobe item or request
belongs to the signed-in customer. Guests can keep using browser storage
and call the claim endpoint after signing in. Wardrobe photos must be stored
privately (not public URLs) and deleted with the item.

## Customer journey: accounts, event date, lookbook additions

### New pages
| Route | What it is |
|---|---|
| `/register` | Guided sign-up: Welcome → Account details → Personalisation (optional) → Account created. `?step=personalise` edits preferences for a signed-in customer; `?next=` is honoured |
| `/lookbook/shared?d=…` | Read-only shared look with "Save a copy" |

`/login?mode=register` now forwards to `/register`. The short register form is
still used inside checkout (with Terms consent and a password toggle).

### Data (DEMO, browser)
- `CustomerUser.preferences: CustomerPreferences` (`shoppingFor`, `role`,
  `occasions[]`, `categories[]`, `city`, `updatedAt`) and `consentAt`.
- Duplicate accounts are refused by email and by the last 10 digits of the mobile.
- `ac_event_plan` `{eventDate, durationDays}`: asked once (Shop chip,
  personalise step, product page) and used as the default on product pages,
  quick view, new lookbooks and new looks. A saved date never overwrites a date
  the customer chose; the bag offers "Move to {date}" instead.
- `ac_recently_viewed`: last 12 product ids (Shop and Bag only).
- `Lookbook.notes`; `duplicateLookbook`; `saveNow`.
- Share links carry the look in the URL (base64url JSON, `src/lib/lookbook/share.ts`).
  The backend should replace this with a share token and a server copy.
- PIN code lookup (`src/lib/pincode.ts`) is a demo prefix table; replace with a
  courier/serviceability API.

### Google sign-in
"Continue with Google" opens a notice that it is not connected in the demo and
offers email instead. No Google account is contacted.

## Still for the backend

Real authentication and verification, server-side orders and payments
(Razorpay order + signature check + webhook), vendor accounts and approval,
product ownership rules, stock reservation, delivery tracking and partner
status updates, image upload, notifications, admin roles, and the
lookbook API above (server storage, guest claim, wardrobe photo storage,
styling desk notifications).
