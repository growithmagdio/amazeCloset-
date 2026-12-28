# Test report (Phases 2–5)

Tested on 28 Dec 2026 against a production build of `marketplace-dev`
(Chrome, automated with Playwright). Demo data reset after testing.

## Customer journeys — 37 / 37 passed

| Journey | Checks |
|---|---|
| Guest guards | Guest `/account` redirects to sign-in; empty bag shows an empty state at checkout |
| Mixed bag | Rental + two purchases from two partners; bag shows To Rent / To Buy and split totals |
| Checkout re-check | Rental dates and purchase stock re-checked before continuing |
| Sign-in at checkout | Guest is asked to sign in at the Account step; register validates (password match), then moves to Delivery |
| Delivery | Address form validates (6-digit pincode); saved address selected; showroom collection option |
| Review | Separate rental and purchase summaries; "Payment Pending – Gateway Not Connected"; Pay at Showroom hidden for mixed bags; terms must be accepted |
| Confirmation | Order reference, rental booking reference, two partner shipments, pending payment, no success claim; bag cleared |
| Order detail | Progress timelines for rental and purchase |
| Dashboard | Overview, My Orders, My Rentals, Wishlist, Addresses, Profile |
| Address book | Add, set default, remove |
| Profile | Measurements saved and still there after reload |
| Sign out / in | Account requires sign-in after sign-out; wrong password rejected; sign-in returns to account with orders intact |
| Demo account | One click, saved address ready; Pay at Showroom offered for rental-only bag |
| Cancel | Unpaid order can be cancelled; button disappears afterwards |
| Header | Signed-in dot on the account icon |
| Existing flow | Original reservation wizard still completes with pending payment; appears under My Rentals |

No browser console errors or page errors in any journey.

## Responsive — 36 / 36 passed

Sign-in, checkout (bag, delivery, review), confirmation, order detail, every
dashboard tab and the empty bag at **390 px (phone), 768 px (tablet) and
1024 px (laptop)**: no sideways overflow.

## Approved design unchanged

Re-run for Phase 4 with the same result. `main` (live) and `marketplace-dev` were built side by side and compared
pixel by pixel, full page, at 1440 px and 390 px: home, all six collection
pages, About, B2B and FAQ. Below the header the pages are identical (the only
differences were an image still loading and sub-pixel image smoothing). The
header differs only by the new "Shop" item.

## Phase 2 re-checked

Shop pages, filters, Rent/Buy switch with counts, sorting, load more,
personalised discovery, designer pages, product Rent/Buy, availability
calendar and bag — all working; TypeScript passes; ESLint shows only the four
errors that already existed on `main`.

## Phase 4 — Lookbook Builder: 39 / 39 journey checks passed

Production build, Chrome via Playwright, demo data reset afterwards.

| Journey | Checks |
|---|---|
| Entry points | Shop panel lists "Lookbook Builder"; guest sees empty state and guest notice |
| Product page → lookbook | "Add to Lookbook" creates "My Wedding Week"; outfit placed; product page date carried into the look |
| Building a look | Rename look; event date; sizes; Necklace, Earrings, Bangles, Maang Tikka and Bag slots filled (several jewellery pieces); necklace switched to Buy; buy-only earrings show no switch |
| My Wardrobe | Own nethi chutti added from the picker, shown as "Your own piece · not charged", ₹0 |
| Totals | Rental ₹15,800, purchase ₹44,800, estimated spend ₹60,600 = rental + purchase; deposits ₹19,500 shown separately and not included |
| Availability | "Not checked" until checked; "6 of 6 pieces available … Nothing is reserved"; any change clears the result |
| Save and revisit | Reload keeps looks, pieces, owned piece and date |
| Duplicate / replace / remove | Duplicate + rename; replacing the outfit keeps one piece per slot; remove works |
| Compare | 3 looks; no availability claimed before checking; budget target shows over / under; checked status per look; defaults to 4 and refuses a 5th |
| Flag and skip | Look with a too-soon date: rental "too soon for rental delivery", listed under "Not added", only the bought piece offered |
| Add look to bag → checkout | 6 pieces added (owned piece not added); bag shows 4 rentals + 2 purchases; checkout re-checks all 6; demo account; order placed with "Payment Pending – Gateway Not Connected"; rentals carry the look's date |
| Account | Guest lookbook moves into the account on sign-in and shows in My Account → Lookbooks; hidden again after sign-out |
| Styling request | Recorded as "awaiting confirmation", wording says no appointment is booked; can be cancelled |

### Responsive — 37 / 37 passed

Phone 390 px, tablet 768 px and laptop 1024 px: no sideways scrolling on
`/lookbook`, builder, compare, wardrobe, requests and the account tab; the
piece picker is full screen on phones and a side drawer from 640 px; dialogs
fit the screen; the estimated-spend bar stays at the bottom below 1024 px;
"Add to Lookbook" works from product pages at every size and from quick view
(the dialog opens above it). No console or page errors.

### Phases 2–3 re-run on the Phase 4 build

Phase 3 journeys 37 / 37, Phase 3 responsive 36 / 36, Phase 2 marketplace
scripts unchanged (filters, discovery, sorting, load more, no overflow).
TypeScript passes; ESLint reports no new errors (only the four that already
exist on `main`).

## Phase 5 — demo QA and polish

**Full sweep:** 91 pages at 1440 px and 87 at 768 px and 390 px (every
route, every internal link, filters with sample queries). Every link
resolves, and there are no console or page errors, broken images or
sideways scrolling.

**Journeys on the final build:**

| Suite | Result |
|---|---|
| Guest: search, Shop panel, newsletter, contact, B2B, wishlist, empty bag, bookings lookup, branded 404, mobile drawer | passed |
| Partner (vendor) pages: directory, storefront, product → partner, pending partner hidden, Shop filter by partner | passed |
| Admin: demo label, ₹0 confirmed payments, payment pending on every booking, QC without deposit release, date blocks, B2B list | passed |
| QA total | 29 / 29 |
| Customer accounts and checkout (Phase 3) | 37 / 37 and responsive 36 / 36 |
| Lookbook (Phase 4) | 39 / 39 and responsive 37 / 37 |
| Marketplace (Phase 2) | unchanged |
| Data consistency: 22 product pages vs catalogue (name, designer, partner, rent / buy prices), partner pages, pending partner hidden, collections outfits only, department counts | consistent |

**Fixed in Phase 5:**

- The three sample bookings were stored as Paid / Refunded with fake payment references. They are now payment-pending (two upcoming) or lapsed (one past).
- Admin console: "Pass QC & Refund Deposit" no longer marks unpaid bookings as refunded. Unpaid bookings show "Record QC (no deposit held)". Metrics now read "Confirmed Payments" and "Deposits Held (paid)", and the chart reads "Requested Rental Value … (payment pending)". A "Demo console · sample data · no payments are collected" label was added.
- `/bookings` listed every customer's reservations, with names and emails, to anyone. It now asks for the booking email, or uses the signed-in customer's, and shows only those reservations. It also has error and empty states.
- When the availability check failed on a product page, the piece was shown as available. It now says the check could not run.
- The reservation desk said "Confirmed open" for a date. It now says the piece is available and not held until the request is sent.
- A branded "page not found" screen and an error screen were added; Next's plain white pages were shown before.
- Loading skeletons were added for Shop, partner, product and lookbook pages.

## Known limitations (demo)

- Lookbooks, wardrobe pieces and styling requests are stored in this browser
  only; styling requests are not sent to anyone yet.

- Accounts, addresses and orders are stored in this browser only.
- No real payments; every order and booking stays "Payment Pending".
- Server-side demo writes on Vercel reset when the server restarts.
