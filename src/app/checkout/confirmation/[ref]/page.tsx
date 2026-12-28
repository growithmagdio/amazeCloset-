"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Sparkles } from "lucide-react";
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
import { cn } from "@/lib/format";

export default function OrderConfirmationPage() {
  const { ref } = useParams<{ ref: string }>();
  const { user, ready } = useAuth();
  const order = ready && user ? getOrder(user.id, decodeURIComponent(ref)) : undefined;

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
            <div className="border border-[#C6A36A]/45 bg-[#181414] p-8 md:p-12 text-center space-y-5">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A36A] bg-[#C6A36A]/15 text-[#C6A36A]">
                <Sparkles className="h-7 w-7" />
              </div>
              <p className="eyebrow text-[#C6A36A]">Order Request Received</p>
              <h1 className="font-editorial text-4xl md:text-5xl font-light">
                Thank you, <span className="italic text-[#DEC292]">{order.customer.name.split(" ")[0]}</span>
              </h1>
              <div className="flex justify-center">
                <OrderHeadline order={order} />
              </div>
              <PaymentPendingNotice className="text-left" />
            </div>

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
              </div>
              <div className="space-y-3">
                <h2 className="font-editorial text-2xl">Totals</h2>
                <OrderTotals order={order} />
              </div>
            </section>

            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Link href={`/account/orders/${order.orderRef}`} className={primaryBtn}>
                Track This Order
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
