# AmazeCloset — demo guide

This project (branch `main`) is a **frontend demonstration**. There is no
real backend, database, sign-in provider or payment gateway. Everything a
customer creates is kept in the browser, and every payment and reservation
stays **pending**. Nothing on the site claims a successful payment.

Live site (`main`): https://amazecloset-mauve.vercel.app

## What is in the demo

| Area | Where | Notes |
|---|---|---|
| Approved homepage and collections | `/`, `/collections/*` | Unchanged design; outfits only |
| Marketplace | `/shop`, `/shop/[department]/[sub]` | Rent / Buy, filters, sorting, personalised discovery |
| Partners (designers, boutiques, jewellers) | `/designers`, `/designers/[slug]` | Only approved partners are public |
| Product page | `/products/[slug]` | Rent or Buy, availability calendar, partner, Add to Lookbook |
| Wishlist, bag, checkout | `/wishlist`, `/cart`, `/checkout` | Mixed rent + buy bag; payment pending |
| Create account | `/register` | Welcome → details → personalisation (all optional) → account created. Google is a demo notice only |
| Customer account | `/login`, `/account` | Demo sign-in; orders, rentals, wishlist, lookbooks, addresses, profile and preferences |
| Lookbook | `/lookbook`, `/lookbook/[id]`, `/lookbook/[id]/compare` | Create (name, occasion, date, notes), duplicate, build, compare up to 4, save, share, add a look to the bag |
| Phone bottom bar | Shop, partners, Lookbook, wishlist, bag, account | Home · Discover · Lookbook · Bag · Account. Not shown on the approved homepage, collections, product pages or checkout |
| Shared look | `/lookbook/shared?d=…` | Read-only view of a shared look with "Save a copy" |
| My Wardrobe, styling requests | `/lookbook/wardrobe`, `/lookbook/requests` | Owned pieces at ₹0; optional appointment requests |
| Reservation desk | `/booking`, `/bookings` | Original single-piece reservation flow |
| B2B (bulk renters) | `/b2b` | Enquiry form |
| Admin console | `/admin` | Open in the demo (no sign-in); labelled as sample data |

## Demo accounts

| Role | How to enter |
|---|---|
| Guest | Just browse. Bag, wishlist and lookbooks work without signing in |
| Customer | `/login` → **Continue with Demo Account** (demo@amazecloset.in, saved address included), or `/register` with any email and Indian mobile number |
| Partner (vendor) | Customer-facing partner storefronts only (`/designers`). Partner registration and the partner dashboard are not part of this demo |
| Admin | `/admin` (no sign-in in the demo) |

## Where demo data lives

| Data | Stored in | Reset by |
|---|---|---|
| Catalogue, partners, categories | `data/amazecloset-db.json` (read by the server) | Redeploy |
| Reservation-desk bookings, B2B, contact, newsletter, admin edits | Server demo file; on Vercel a temporary copy that resets when the server restarts | Server restart / redeploy |
| Bag, wishlist, profile | Browser localStorage (`ac_cart`, `ac_wishlist`, `ac_account`) | Clear site data |
| Customer accounts, addresses, orders | Browser (`ac_demo_users`, `ac_demo_session`, `ac_demo_orders`) | Clear site data |
| Lookbooks, wardrobe, styling requests | Browser (`ac_lookbooks`, `ac_wardrobe`, `ac_look_requests`) | Clear site data |
| Saved event date, recently viewed | Browser (`ac_event_plan`, `ac_recently_viewed`) | Clear site data |
| Account preferences | Inside the customer record in `ac_demo_users` | Clear site data |

To start a demo from a clean state, open the preview in a private window, or
clear the site's data in the browser settings.

## Payment and reservation wording (keep it this way)

- Checkout, confirmation, orders and the reservation desk say **"Payment
  Pending – Gateway Not Connected"**. Orders are "order requests".
- A rental is held only when an order request is placed; availability checks
  never reserve anything ("Nothing is reserved until you place your order").
- The admin console shows "Confirmed payments ₹0" and "Payment pending" on
  every booking. Recording QC on an unpaid booking releases no deposit.
- The three sample bookings in the demo data are payment-pending (two
  upcoming) or lapsed (one past). None is marked paid.

## Known limitations

- Customer, lookbook and order data stays on one browser and device.
- Server-side demo writes on Vercel are temporary.
- No partner registration, partner dashboard, subscriptions or admin partner
  approvals (planned, not built in this demo).
- No real sign-in, Google sign-in, email/OTP verification, payments, payouts,
  notifications, delivery tracking or image uploads to a server.
- Share links carry the look inside the URL. Wardrobe photos are not shared
  (names only), and the viewer sees current prices.
- PIN code lookup uses a demo prefix table: the ten demo cities get city and
  state; other valid PINs get the state where it is unambiguous; delivery
  estimates are shown only for the demo cities.
- `/admin` is open to anyone with the link in the demo.
- Footer contact details are placeholders (address, phone).

See `docs/MARKETPLACE.md` for backend notes, `docs/TESTING.md` for the
test report and `docs/CLIENT_DEMO_CHECKLIST.md` for the presentation script.
