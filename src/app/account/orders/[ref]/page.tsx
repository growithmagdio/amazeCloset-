"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { InvoicePanel } from "@/components/account/InvoicePanel";
import { CustomerOrder } from "@/lib/types";
import { cancelOrder, canCancel, getOrder } from "@/lib/demo-store";
import { useAuth } from "@/components/providers/AuthProvider";
import { useApp } from "@/components/providers/AppProvider";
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

export default function OrderDetailPage() {
  const { ref } = useParams<{ ref: string }>();
  const orderRef = decodeURIComponent(ref);
  const router = useRouter();
  const { user, ready } = useAuth();
  const { showToast } = useApp();
  const [updated, setUpdated] = useState<CustomerOrder | null>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(`/account/orders/${orderRef}`)}`);
  }, [ready, user, router, orderRef]);

  const order = updated ?? (ready && user ? getOrder(user.id, orderRef) : undefined);

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-4xl px-6 md:px-10">
        <Link href="/account?tab=orders" className="inline-flex items-center gap-2 py-6 text-[0.65rem] uppercase tracking-[0.22em] text-[#BFB5A7] hover:text-[#C6A36A]">
          <ArrowLeft className="h-3.5 w-3.5" /> My Orders
        </Link>

        {!ready || !user ? (
          <div className={cn(panelCls, "h-72 animate-pulse")} />
        ) : !order ? (
          <div className={cn(panelCls, "p-12 text-center space-y-5")}>
            <p className="font-editorial text-3xl">Order not found</p>
            <p className="text-sm text-[#BFB5A7] font-light">This order isn&apos;t saved for your account on this device.</p>
            <Link href="/account?tab=orders" className={primaryBtn}>View My Orders</Link>
          </div>
        ) : (
          <div className="space-y-6">
            <header className="space-y-3 border-b border-[#C6A36A]/20 pb-8">
              <p className="eyebrow text-[#C6A36A]">Order Details</p>
              <h1 className="font-editorial text-4xl md:text-5xl font-light">
                <span className="font-numeral text-[0.8em]">{order.orderRef}</span>
              </h1>
              <OrderHeadline order={order} />
            </header>

            {!order.cancelledAt && order.paymentStatus === "PENDING" && <PaymentPendingNotice orderRef={order.orderRef} />}

            {order.rentals.length > 0 && (
              <section className={cn(panelCls, "p-6 md:p-9 space-y-6")}>
                <h2 className="font-editorial text-2xl">Rental Bookings</h2>
                {order.rentals.map((r) => (
                  <RentalLineCard key={r.bookingRef} line={r} showTimeline />
                ))}
              </section>
            )}

            {order.shipments.length > 0 && (
              <section className={cn(panelCls, "p-6 md:p-9 space-y-6")}>
                <h2 className="font-editorial text-2xl">Purchases</h2>
                {order.shipments.map((s) => (
                  <ShipmentCard key={s.shipmentRef} shipment={s} showTimeline />
                ))}
              </section>
            )}

            <section className={cn(panelCls, "grid gap-8 p-6 md:grid-cols-2 md:p-9")}>
              <div className="space-y-3">
                <h2 className="font-editorial text-2xl">Delivery</h2>
                <OrderAddress order={order} />
                {order.notes && <p className="text-xs text-[#BFB5A7]">Note: {order.notes}</p>}
              </div>
              <div className="space-y-3">
                <h2 className="font-editorial text-2xl">Totals</h2>
                <OrderTotals order={order} />
              </div>
            </section>

            <InvoicePanel order={order} />

            {canCancel(order) && (
              <section className={cn(panelCls, "flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between md:p-9")}>
                <p className="text-xs text-[#BFB5A7]">
                  Nothing has been paid or dispatched yet, so you can cancel this request.
                </p>
                {confirming ? (
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        const next = cancelOrder(user.id, order.orderRef);
                        setUpdated(next);
                        setConfirming(false);
                        showToast(`Order ${order.orderRef} cancelled.`);
                      }}
                      className="inline-flex items-center justify-center bg-[#431A28] px-6 py-3 text-[0.65rem] uppercase tracking-[0.22em] text-[#F6F0E8] hover:bg-[#5A2436] cursor-pointer"
                    >
                      Yes, Cancel Order
                    </button>
                    <button type="button" onClick={() => setConfirming(false)} className={secondaryBtn}>
                      Keep It
                    </button>
                  </div>
                ) : (
                  <button type="button" onClick={() => setConfirming(true)} className={secondaryBtn}>
                    Cancel Order Request
                  </button>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
