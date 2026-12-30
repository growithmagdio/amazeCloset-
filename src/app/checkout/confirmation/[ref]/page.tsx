"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Sparkles } from "lucide-react";
import { InvoicePanel } from "@/components/account/InvoicePanel";
import { getOrder } from "@/lib/demo-store";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  OrderAddress,
  OrderHeadline,
  OrderTotals,
  PaymentPendingNotice,
  RentalLineCard,
  ShipmentCard,
} from "@/components/account/OrderView";
import { panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { cn, formatReadableDate } from "@/lib/format";

export default function OrderConfirmationPage() {
  const { ref } = useParams<{ ref: string }>();
  const { user, ready } = useAuth();
  const order = ready && user ? getOrder(user.id, decodeURIComponent(ref)) : undefined;
  const paid = order?.paymentStatus === "PAID";
  const first = order?.customer.name.split(" ")[0] ?? "";

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-3xl px-6 md:px-10">
        {!ready ? (
          <div className={cn(panelCls, "h-72 animate-pulse")} />
        ) : !order ? (
          <div className={cn(panelCls, "p-12 text-center space-y-5")}>
            <p className="font-editorial text-3xl">Order not found</p>
            <p className="text-sm text-[#BFB5A7] font-light">
              {user ? "This order isn't saved on this device." : "Please sign in to see your order."}
            </p>
            <Link href={user ? "/account?tab=orders" : `/login?next=/checkout/confirmation/${ref}`} className={primaryBtn}>
              {user ? "View My Orders" : "Sign In"}
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {paid ? (
              <div className="border border-[#C6A36A]/45 bg-[#181414] p-8 md:p-12 text-center space-y-5" data-testid="order-paid">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A36A] bg-[#C6A36A]/15 text-[#C6A36A]">
                  <Check className="h-7 w-7" />
                </div>
                <p className="eyebrow text-[#C6A36A]">
                  {order.rentals.length && order.shipments.length ? "Booking and order confirmed" : order.rentals.length ? "Booking confirmed" : "Order confirmed"}
                </p>
                <h1 className="font-editorial text-4xl md:text-5xl font-light">
                  {order.rentals.length ? "It’s reserved for you" : "It’s yours"}, <span className="italic text-[#DEC292]">{first}</span>.
                </h1>
                <p className="inline-block bg-[#431A28] px-4 py-2 font-numeral text-lg text-[#F6F0E8]" data-testid="ref">
                  {order.orderRef}
                </p>
                <div className="flex justify-center">
                  <OrderHeadline order={order} />
                </div>
                <p className="text-[0.72rem] text-[#BFB5A7]">Paid (simulated){order.payment?.txnRef ? ` · ${order.payment.txnRef}` : ""}. This is a demo: no money was taken.</p>
              </div>
            ) : (
              <div className="border border-[#C6A36A]/45 bg-[#181414] p-8 md:p-12 text-center space-y-5">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A36A] bg-[#C6A36A]/15 text-[#C6A36A]">
                  <Sparkles className="h-7 w-7" />
                </div>
                <p className="eyebrow text-[#C6A36A]">Order received · payment pending</p>
                <h1 className="font-editorial text-4xl md:text-5xl font-light">
                  Thank you, <span className="italic text-[#DEC292]">{first}</span>
                </h1>
                <div className="flex justify-center">
                  <OrderHeadline order={order} />
                </div>
                <PaymentPendingNotice className="text-left" orderRef={order.cancelledAt ? undefined : order.orderRef} />
              </div>
            )}

            {paid && <InvoicePanel order={order} />}

            {paid && order.rentals.length > 0 && (
              <section className={cn(panelCls, "p-6 md:p-9 space-y-4")}>
                <h2 className="font-editorial text-2xl">What happens next</h2>
                <ol className="grid gap-4 sm:grid-cols-3 text-xs">
                  {order.rentals.slice(0, 1).map((r) => [
                    ["Delivered", formatReadableDate(r.rentalStartDate), r.fulfilment === "DOORSTEP" ? "To your door, steamed and ready" : "Ready to collect at the showroom"],
                    ["Your event", formatReadableDate(r.eventDate), "Enjoy the celebration"],
                    ["Collected", formatReadableDate(r.rentalEndDate), "We pick it up; the deposit is released after inspection"],
                  ])[0].map(([k, d, note]) => (
                    <li key={k} className="border-t-2 border-[#C6A36A] pt-3">
                      <p className="text-[0.58rem] uppercase tracking-[0.2em] text-[#C6A36A]">{k}</p>
                      <p className="font-numeral text-base text-[#F6F0E8]">{d}</p>
                      <p className="text-[#BFB5A7]">{note}</p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {order.rentals.length > 0 && (
              <section className={cn(panelCls, "p-6 md:p-9 space-y-5")}>
                <h2 className="font-editorial text-2xl">Rental Bookings ({order.rentals.length})</h2>
                {order.rentals.map((r) => (
                  <RentalLineCard key={r.bookingRef} line={r} />
                ))}
              </section>
            )}

            {order.shipments.length > 0 && (
              <section className={cn(panelCls, "p-6 md:p-9 space-y-5")}>
                <h2 className="font-editorial text-2xl">Purchases ({order.shipments.reduce((s, x) => s + x.items.length, 0)})</h2>
                {order.shipments.map((s) => (
                  <ShipmentCard key={s.shipmentRef} shipment={s} />
                ))}
              </section>
            )}

            <section className={cn(panelCls, "grid gap-8 p-6 md:grid-cols-2 md:p-9")}>
              <div className="space-y-3">
                <h2 className="font-editorial text-2xl">Delivery</h2>
                <OrderAddress order={order} />
                {paid && (
                  <div className="pt-4" data-testid="message-preview">
                    <h3 className="font-editorial text-xl">Message preview</h3>
                    <p className="text-[0.66rem] text-[#BFB5A7]">What the customer would receive. Nothing was sent.</p>
                    <div className="mt-2 border border-[#F6F0E8]/12 bg-[#100D0D] p-3 text-xs leading-relaxed text-[#CFC6B8]">
                      <p className="mb-1 text-[0.6rem] uppercase tracking-[0.18em] text-[#C6A36A]">WhatsApp to {order.customer.phone}</p>
                      Hi {first}, your AmazeCloset {order.rentals.length ? "booking" : "order"} {order.orderRef} is confirmed.
                      {order.rentals[0] ? ` ${order.rentals[0].name} arrives on ${formatReadableDate(order.rentals[0].rentalStartDate)} for your event on ${formatReadableDate(order.rentals[0].eventDate)}.` : ""}
                      {order.shipments.length ? ` Your purchase${order.shipments.length > 1 ? "s ship" : " ships"} from the partner atelier.` : ""} Reply here for any help.
                    </div>
                  </div>
                )}
              </div>
              <div className="space-y-3">
                <h2 className="font-editorial text-2xl">Totals</h2>
                <OrderTotals order={order} />
              </div>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link href={`/account/orders/${order.orderRef}`} className={primaryBtn}>
                {paid && order.rentals.length ? "Track my rental" : "Track this order"}
              </Link>
              <Link href="/shop" className={secondaryBtn}>
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
