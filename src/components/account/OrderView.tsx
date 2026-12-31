"use client";

import { fitSummary } from "@/lib/custom-fit";
import React from "react";
import Link from "next/link";
import { AlertCircle, Calendar, Check, Package, Store, Truck } from "lucide-react";
import { BookingStatus, CustomerOrder, OrderRentalLine, PurchaseStatus, VendorShipment } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { sizeLabel } from "@/lib/cart";
import { PURCHASE_FLOW, RENTAL_FLOW, STATUS_LABELS, statusTone } from "@/lib/order-status";
import { formatAddress } from "./AddressForm";

export function StatusBadge({ status }: { status: BookingStatus | PurchaseStatus }) {
  const tone = statusTone(status);
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 text-[0.56rem] uppercase tracking-[0.2em] whitespace-nowrap",
        tone === "pending" && "border border-[#C6A36A]/50 text-[#DEC292]",
        tone === "active" && "bg-[#C6A36A]/15 text-[#DEC292]",
        tone === "done" && "bg-emerald-900/40 text-emerald-200",
        tone === "cancelled" && "bg-[#431A28] text-[#F6F0E8]/80"
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}

/** Horizontal progress through the rental or purchase journey */
export function StatusTimeline({ kind, status }: { kind: "rental" | "purchase"; status: BookingStatus | PurchaseStatus }) {
  const flow: (BookingStatus | PurchaseStatus)[] = kind === "rental" ? RENTAL_FLOW : PURCHASE_FLOW;
  if (status === "CANCELLED") {
    return <p className="text-xs text-[#BFB5A7]">This {kind === "rental" ? "reservation" : "shipment"} was cancelled.</p>;
  }
  const current = flow.indexOf(status);
  return (
    <ol className="flex gap-1 overflow-x-auto no-scrollbar pb-1" aria-label={`${kind} progress`}>
      {flow.map((s, i) => (
        <li key={s} className="min-w-[78px] flex-1" aria-current={i === current ? "step" : undefined}>
          <div className={cn("h-0.5 w-full", i <= current ? "bg-[#C6A36A]" : "bg-[#F6F0E8]/12")} />
          <p
            className={cn(
              "mt-2 text-[0.56rem] uppercase leading-snug tracking-[0.14em]",
              i === current ? "text-[#DEC292]" : i < current ? "text-[#BFB5A7]" : "text-[#BFB5A7]/45"
            )}
          >
            {STATUS_LABELS[s]}
          </p>
        </li>
      ))}
    </ol>
  );
}

export function PaymentPendingNotice({ className, orderRef }: { className?: string; orderRef?: string }) {
  return (
    <div className={cn("flex items-start gap-3 border border-[#C6A36A]/40 bg-[#100D0D] p-4", className)}>
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C6A36A]" />
      <div className="space-y-1">
        <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A]">Payment pending</p>
        <p className="text-xs font-light leading-relaxed text-[#BFB5A7]">
          No payment has been taken yet. Your pieces are confirmed once the (demo) payment succeeds.
        </p>
        {orderRef && (
          <Link href={`/checkout/pay/${orderRef}`} className="inline-block pt-1 text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A] underline underline-offset-4 hover:text-[#DEC292]" data-testid="complete-payment">
            Complete payment
          </Link>
        )}
      </div>
    </div>
  );
}

const PAY_METHOD_NAMES: Record<string, string> = { UPI: "UPI", CREDIT_CARD: "Credit card", DEBIT_CARD: "Debit card", NET_BANKING: "Net banking" };

/** One line saying how the order stands on payment */
export function PaymentLine({ order }: { order: CustomerOrder }) {
  if (order.paymentStatus === "PAID") {
    return (
      <p className="text-[0.68rem] text-[#BFB5A7]" data-testid="payment-line">
        Payment: <span className="text-emerald-200">Paid (simulated)</span>
        {order.payment?.method ? ` · ${PAY_METHOD_NAMES[order.payment.method]}` : ""}
        {order.payment?.txnRef ? ` · ${order.payment.txnRef}` : ""}
      </p>
    );
  }
  return (
    <p className="text-[0.68rem] text-[#BFB5A7]" data-testid="payment-line">
      Payment: <span className="text-[#F6F0E8]">Pending</span>
      {order.payment?.lastOutcome === "FAILED" ? " · last attempt failed" : order.payment?.lastOutcome === "PENDING" ? " · awaiting bank" : ""}
    </p>
  );
}

export function RentalLineCard({ line, showTimeline = false }: { line: OrderRentalLine; showTimeline?: boolean }) {
  return (
    <div className="flex gap-4 border-b border-[#F6F0E8]/10 pb-5 last:border-0 last:pb-0">
      <Link href={`/products/${line.slug}`} className="h-28 w-20 shrink-0 overflow-hidden bg-[#242020]">
        <img src={line.image} alt={line.name} className="h-full w-full object-cover object-top" />
      </Link>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[0.58rem] uppercase tracking-[0.22em] text-[#C6A36A]">Rental · {line.bookingRef}</p>
            <Link href={`/products/${line.slug}`} className="block font-editorial text-xl leading-snug hover:text-[#DEC292]">
              {line.name}
            </Link>
          </div>
          <StatusBadge status={line.status} />
        </div>
        <p className="text-xs text-[#BFB5A7]">
          {sizeLabel(line.size, line.fit)} · {line.durationDays} days{line.vendorName ? ` · ${line.vendorName}` : ""}
        </p>
        {line.fit && <p className="text-[0.7rem] text-[#DEC292]" data-testid="order-fit">Your measurements: {fitSummary(line.fit)}</p>}
        <p className="flex items-center gap-1.5 text-xs text-[#BFB5A7]">
          <Calendar className="h-3 w-3 text-[#C6A36A]" />
          Event {formatReadableDate(line.eventDate)} · with you {formatReadableDate(line.rentalStartDate)} →{" "}
          {formatReadableDate(line.rentalEndDate)}
        </p>
        <p className="flex items-center gap-1.5 text-xs text-[#BFB5A7]">
          {line.fulfilment === "DOORSTEP" ? <Truck className="h-3 w-3 text-[#C6A36A]" /> : <Store className="h-3 w-3 text-[#C6A36A]" />}
          {line.fulfilment === "DOORSTEP" ? "Doorstep delivery & pickup" : "Showroom collection & return"}
        </p>
        <p className="text-xs">
          <span className="text-[#F6F0E8]">{formatINR(line.rentalPrice)}</span>
          <span className="text-[#BFB5A7]"> + {formatINR(line.securityDeposit)} refundable deposit</span>
        </p>
        {showTimeline && (
          <div className="pt-3">
            <StatusTimeline kind="rental" status={line.status} />
          </div>
        )}
      </div>
    </div>
  );
}

export function ShipmentCard({ shipment, showTimeline = false }: { shipment: VendorShipment; showTimeline?: boolean }) {
  return (
    <div className="space-y-4 border-b border-[#F6F0E8]/10 pb-5 last:border-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-[0.58rem] uppercase tracking-[0.22em] text-[#C6A36A]">
          <Package className="h-3.5 w-3.5" />
          Purchase · {shipment.shipmentRef} · from {shipment.vendorName}
        </p>
        <StatusBadge status={shipment.status} />
      </div>
      {shipment.items.map((item) => (
        <div key={`${item.productId}-${item.size}`} className="flex gap-4">
          <Link href={`/products/${item.slug}?mode=buy`} className="h-24 w-[4.5rem] shrink-0 overflow-hidden bg-[#242020]">
            <img src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
          </Link>
          <div className="min-w-0 flex-1 space-y-1">
            <Link href={`/products/${item.slug}?mode=buy`} className="block font-editorial text-xl leading-snug hover:text-[#DEC292]">
              {item.name}
            </Link>
            <p className="text-xs text-[#BFB5A7]">
              {sizeLabel(item.size, item.fit)} · Qty <span className="font-numeral">{item.quantity}</span> ×{" "}
              {formatINR(item.unitPrice)}
            </p>
            {item.fit && <p className="text-[0.7rem] text-[#DEC292]">Your measurements: {fitSummary(item.fit)}</p>}
            <p className="text-xs text-[#F6F0E8]">{formatINR(item.lineTotal)}</p>
          </div>
        </div>
      ))}
      {showTimeline && <StatusTimeline kind="purchase" status={shipment.status} />}
    </div>
  );
}

export function OrderTotals({ order }: { order: CustomerOrder }) {
  const t = order.totals;
  return (
    <div className="space-y-2.5 text-xs">
      {order.rentals.length > 0 && (
        <>
          <div className="flex justify-between text-[#BFB5A7]">
            <span>Rental fees</span>
            <span className="text-[#F6F0E8]">{formatINR(t.rentalSubtotal)}</span>
          </div>
          <div className="flex justify-between text-[#BFB5A7]">
            <span>Refundable deposits</span>
            <span className="text-[#F6F0E8]">{formatINR(t.deposits)}</span>
          </div>
        </>
      )}
      {order.shipments.length > 0 && (
        <>
          <div className="flex justify-between text-[#BFB5A7]">
            <span>Purchases</span>
            <span className="text-[#F6F0E8]">{formatINR(t.purchaseSubtotal)}</span>
          </div>
          <div className="flex justify-between text-[#BFB5A7]">
            <span>Delivery</span>
            <span className="text-[#F6F0E8]">To be confirmed</span>
          </div>
        </>
      )}
      <div className="flex justify-between border-t border-[#F6F0E8]/12 pt-3">
        <span className="font-editorial text-xl">{order.paymentStatus === "PAID" ? "Paid (simulated)" : "Total due"}</span>
        <span className="font-numeral text-base text-[#C6A36A]">{formatINR(t.total)}</span>
      </div>
      <PaymentLine order={order} />
    </div>
  );
}

export function OrderAddress({ order }: { order: CustomerOrder }) {
  return (
    <div className="space-y-1 text-xs text-[#BFB5A7]">
      <p className="text-[#F6F0E8]">{order.address.fullName}</p>
      <p className="leading-relaxed">{formatAddress(order.address)}</p>
      <p>{order.address.phone}</p>
    </div>
  );
}

export function OrderHeadline({ order }: { order: CustomerOrder }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#BFB5A7]">
      <span>
        Order <span className="font-numeral text-[#C6A36A]">{order.orderRef}</span>
      </span>
      <span>·</span>
      <span>Placed {formatReadableDate(order.createdAt.slice(0, 10))}</span>
      {order.cancelledAt && (
        <>
          <span>·</span>
          <span className="text-red-300">Cancelled</span>
        </>
      )}
      {!order.cancelledAt && (
        <>
          <span>·</span>
          <span className="inline-flex items-center gap-1 text-[#DEC292]">
            <Check className="h-3 w-3" /> {order.paymentStatus === "PAID" ? "Paid & confirmed" : "Awaiting payment"}
          </span>
        </>
      )}
    </p>
  );
}
