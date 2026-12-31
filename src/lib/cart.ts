import { CartItem, CustomFit } from "./types";

/** Older bags have no mode: they are rentals */
export const isBuyItem = (i: CartItem) => i.mode === "BUY";

export function lineTotal(i: CartItem): number {
  return isBuyItem(i) ? (i.purchasePrice ?? 0) * (i.quantity ?? 1) : i.rentalPrice;
}

export function cartTotals(cart: CartItem[]) {
  const rentals = cart.filter((i) => !isBuyItem(i));
  const purchases = cart.filter(isBuyItem);
  const rentalSubtotal = rentals.reduce((s, i) => s + i.rentalPrice, 0);
  const deposits = rentals.reduce((s, i) => s + i.securityDeposit, 0);
  const purchaseSubtotal = purchases.reduce((s, i) => s + lineTotal(i), 0);
  return {
    rentals,
    purchases,
    rentalSubtotal,
    deposits,
    purchaseSubtotal,
    total: rentalSubtotal + deposits + purchaseSubtotal,
    itemCount: rentals.length + purchases.reduce((s, i) => s + (i.quantity ?? 1), 0),
  };
}

export function bookingHref(i: CartItem): string {
  return `/booking?product=${encodeURIComponent(i.slug)}&size=${encodeURIComponent(i.size)}&date=${encodeURIComponent(i.eventDate)}&duration=${i.durationDays}`;
}

/** Same product + size + date (rent) or product + size (buy) is one line */
export function sameLine(a: CartItem, b: Pick<CartItem, "productId" | "size" | "eventDate" | "mode" | "fit">) {
  return (
    a.productId === b.productId &&
    a.size === b.size &&
    (a.mode ?? "RENT") === (b.mode ?? "RENT") &&
    (isBuyItem(a) || a.eventDate === b.eventDate) &&
    fitKey(a.fit) === fitKey(b.fit)
  );
}

const fitKey = (f?: CustomFit) => (f ? JSON.stringify(f) : "");

/** Stable id for one bag line, used to check out a chosen set of lines (e.g. one look) */
export const lineId = (i: CartItem) => [i.mode ?? "RENT", i.productId, i.size, isBuyItem(i) ? "" : i.eventDate, fitKey(i.fit)].join("|");

/** Checkout of one look only: the look's bag lines, kept for this browser tab */
export const CHECKOUT_SCOPE_KEY = "ac_checkout_scope";
export interface CheckoutScope {
  label: string;
  ids: string[];
  backHref?: string;
}

/** "Size M", but "Free Size" / "One Size" as they are */
export const sizeLabel = (size: string, fit?: CustomFit) =>
  fit ? `Custom fit (from ${size})` : /size/i.test(size) ? size : `Size ${size}`;
