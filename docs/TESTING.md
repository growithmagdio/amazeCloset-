# Phase 2–3 test report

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

`main` (live) and `marketplace-dev` were built side by side and compared
pixel by pixel, full page, at 1440 px and 390 px: home, all six collection
pages, About, B2B and FAQ. Below the header the pages are identical (the only
differences were an image still loading and sub-pixel image smoothing). The
header differs only by the new "Shop" item.

## Phase 2 re-checked

Shop pages, filters, Rent/Buy switch with counts, sorting, load more,
personalised discovery, designer pages, product Rent/Buy, availability
calendar and bag — all working; TypeScript passes; ESLint shows only the four
errors that already existed on `main`.

## Known limitations (demo)

- Accounts, addresses and orders are stored in this browser only.
- No real payments; every order and booking stays "Payment Pending".
- Server-side demo writes on Vercel reset when the server restarts.
