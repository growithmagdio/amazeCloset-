# AmazeCloset — client demonstration checklist

About 25 minutes. Use a desktop browser in a **private window** (clean demo
data), with a phone or the browser's device mode ready for the mobile part.

## Before the meeting

- [ ] Open the preview link and sign in to Vercel (or use a share link).
- [ ] Private window, zoom 100 %, sound off (the hero film is muted).
- [ ] Have a second private window ready for the mobile view (390 px).
- [ ] Remember the framing: **frontend demonstration**, payments always
      pending, data stays in this browser.

## 1. Approved design (2 min)

- [ ] Home page: hero film, editorial sections, testimonials, newsletter.
- [ ] Header: hover **Shop** to show the marketplace panel (Jewellery,
      Accessories, Lookbook Builder). Other menus unchanged.
- [ ] Collections → Women: approved grid and filters, outfits only.

## 1b. Create an account (3 min)

- [ ] `/register`: benefits, **Continue with Google** shows the demo notice.
- [ ] **Continue with Email**: show validation (empty, weak password,
      mismatch, Terms), password eye toggle.
- [ ] Personalise: A wedding · Bride · Wedding + Sangeet · Womenswear ·
      Chennai (or **Skip for now**). **Start Exploring** opens the filtered Shop.
- [ ] My Account → Profile: preferences panel → **Edit**.

## 2. Marketplace discovery (4 min)

- [ ] Shop → **Shop All**: Rent / Buy tabs with counts, filters, sorting.
- [ ] Open personalised discovery (who / occasion / city) and show results.
- [ ] Shop → Jewellery → Earrings; open a filter on a phone-width window.
- [ ] Header search: "sherwani".
- [ ] Partners: `/designers` → Kundan & Co. Jewels storefront.

## 3. Product, Rent / Buy and wishlist (3 min)

- [ ] Rani Kundan Polki Choker: switch Rent ↔ Buy; prices, deposit, MRP.
- [ ] Rent: pick an event date; show the availability calendar and the
      "available / not held until you order" message.
- [ ] Heart the piece; show `/wishlist`.
- [ ] Quick view from a grid card.

## 4. Lookbook (6 min)

- [ ] `/lookbook` → **New lookbook**: tap "Reception Look", add occasion,
      event date and notes.
- [ ] Zohra lehenga page → **Complete the Look** → add the outfit and
      jewellery to that lookbook in one step.
- [ ] Or: on a lehenga page click **Add to Lookbook** → new lookbook "Wedding Week".
- [ ] Open it: rename the look, set the event date and 3 / 5 / 7 days.
- [ ] Fill Necklace, Earrings, Bangles, Maang Tikka and Bag from the picker
      (wishlisted pieces appear first).
- [ ] Switch one jewellery piece to **Buy**; show a buy-only piece has no switch.
- [ ] My wardrobe tab → **Add a piece I own** → shown at ₹0, "not charged".
- [ ] Point at the totals: rental, purchase, estimated spend, deposits
      separate (never in the estimated spend).
- [ ] **Check availability** → time-stamped result, "nothing is reserved".
- [ ] Duplicate the look, replace the outfit → **Compare looks**, set a budget.
- [ ] **Share** → copy the link, open it in another window → **Save a copy**.
- [ ] Back on `/lookbook`: card shows date, products and estimated total;
      duplicate and delete a lookbook.

## 5. Bag and checkout (5 min)

- [ ] **Add look to bag**: review shows what will be added and anything
      skipped with the reason; owned piece is never added.
- [ ] Bag: separate rent and buy sections, deposits listed separately.
- [ ] Checkout: availability re-checked → sign in with **Continue with Demo
      Account** → delivery → review.
- [ ] Place the order request: confirmation says **Payment Pending – Gateway
      Not Connected**; no payment taken. Show the rental booking ref and one
      shipment per partner.
- [ ] My Account: Orders, Rentals, Lookbooks tabs; open the order detail.

## 6. Admin console (2 min)

- [ ] `/admin`: "Demo console · sample data · no payments are collected".
- [ ] Bookings show "Payment pending"; QC on an unpaid booking releases no
      deposit. Date blocks: add and remove one. B2B enquiries list.

## 7. Mobile (3 min)

- [ ] Phone width: home, menu drawer (My Lookbooks link), Shop filter
      drawer, product page, lookbook builder with the sticky total bar,
      full-screen piece picker, checkout.

## Questions the client may ask — short answers

| Question | Answer |
|---|---|
| Can customers really pay? | Not yet. The gateway (Razorpay) is connected by the backend team; until then every order is "payment pending". |
| Will my lookbook be on my phone too? | In this demo it stays on the device. With the backend it follows the customer's account. |
| How do partners join? | Partner registration, subscriptions and the partner dashboard are the next planned stage; today partners are set up in the demo data. |
| Is `/admin` protected? | Not in the demo. Admin sign-in and roles come with the backend. |
| The footer phone and address look unfinished? | They are placeholders waiting for the client's confirmed contact details. |

## After the demo

- [ ] Note feedback per screen.
- [ ] Confirm contact details for the footer and the custom domain.
- [ ] Agree the next stage (partner portal, admin, backend hand-off).
