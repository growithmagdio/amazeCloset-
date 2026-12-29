"use client";

import React from "react";
import { Truck } from "lucide-react";
import { Address, CartItem, Product, RentalDuration } from "@/lib/types";
import { addDays, computeRentalWindow, formatReadableDate, toIsoDate } from "@/lib/format";
import { isBuyItem } from "@/lib/cart";
import { lookupPincode } from "@/lib/pincode";

/**
 * Delivery timing for the chosen address. Shown only for PIN codes in the
 * demo service cities; uses the same rules as product pages (rental
 * delivered at the start of the rental window, purchases dispatch days
 * + 2 to 6 days). Everything is an estimate.
 */
export function DeliveryEstimate({
  address,
  cart,
  products,
  dispatchByVendor,
  pickup,
}: {
  address: Address;
  cart: CartItem[];
  products: Product[];
  dispatchByVendor: Record<string, { name: string; dispatchDays: number }>;
  pickup: boolean;
}) {
  const pin = lookupPincode(address.pincode);
  const rentals = cart.filter((i) => !isBuyItem(i));
  const purchases = cart.filter(isBuyItem);
  const today = toIsoDate(new Date());

  if (!pin.serviced) {
    return (
      <p className="flex items-start gap-2 text-[0.75rem] text-[#BFB5A7]" data-testid="delivery-estimate">
        <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6A36A]" />
        Delivery estimates aren&apos;t available for PIN code {address.pincode} in this demo. The AmazeCloset team confirms delivery timing after your order request.
      </p>
    );
  }

  const rentalWindows = [...new Set(rentals.map((r) => `${r.eventDate}|${r.durationDays}`))].map((k) => {
    const [eventDate, d] = k.split("|");
    return { key: k, eventDate, start: computeRentalWindow(eventDate, Number(d) as RentalDuration).rentalStartDate };
  });
  const byVendor = new Map<string, { name: string; days: number }>();
  for (const p of purchases) {
    const vid = products.find((x) => x.id === p.productId)?.vendorId;
    const v = vid ? dispatchByVendor[vid] : undefined;
    const key = vid ?? p.vendorName ?? p.designer;
    byVendor.set(key, { name: v?.name ?? p.vendorName ?? p.designer, days: v?.dispatchDays ?? 3 });
  }

  return (
    <div className="space-y-2 border-t border-[#F6F0E8]/10 pt-4" data-testid="delivery-estimate">
      <p className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
        <Truck className="h-3.5 w-3.5" /> Estimated delivery to {pin.city} {address.pincode}
      </p>
      <ul className="space-y-1 text-[0.8rem] text-[#CFC6B8]">
        {rentalWindows.map((w) => (
          <li key={w.key}>
            Rentals for {formatReadableDate(w.eventDate)}: {pickup ? "ready to collect from" : "delivered by"} {formatReadableDate(w.start)}
          </li>
        ))}
        {[...byVendor.entries()].map(([k, v]) => (
          <li key={k}>
            {v.name}: {formatReadableDate(addDays(today, v.days + 2))} – {formatReadableDate(addDays(today, v.days + 6))}
          </li>
        ))}
      </ul>
      <p className="text-[0.68rem] text-[#BFB5A7]">Demo estimate. Final dates are confirmed with your order.</p>
    </div>
  );
}
