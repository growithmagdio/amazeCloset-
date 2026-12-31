"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Clock, Loader2, Lock } from "lucide-react";
import { CustomerOrder, DemoPayMethod, DemoPayOutcome } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { sizeLabel } from "@/lib/cart";
import { endPaymentHold, getOrder, recordDemoPayment, startPaymentHold } from "@/lib/demo-store";
import { useAuth } from "@/components/providers/AuthProvider";
import { useApp } from "@/components/providers/AppProvider";
import { panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";

const METHODS: { id: DemoPayMethod; label: string; note: string }[] = [
  { id: "UPI", label: "UPI", note: "Approve the request in your UPI app" },
  { id: "CREDIT_CARD", label: "Credit card", note: "Visa, Mastercard, RuPay" },
  { id: "DEBIT_CARD", label: "Debit card", note: "All Indian banks" },
  { id: "NET_BANKING", label: "Net banking", note: "Continue with your bank" },
];
const OUTCOMES: { id: DemoPayOutcome; label: string }[] = [
  { id: "SUCCESS", label: "Successful" },
  { id: "FAILED", label: "Failed" },
  { id: "PENDING", label: "Pending" },
];

/** A ticking clock shared by the page; re-renders once a second */
const subscribe = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
const nowSecond = () => Math.floor(Date.now() / 1000);

/**
 * DEMO payment step, taken from the AmazeCloset customer-experience demo:
 * the pieces are held while the customer pays, they choose a method, and
 * the presenter chooses what the "bank" answers. No card, UPI ID, PIN or
 * bank login is ever asked for, and no money moves.
 */
export function PayClient({ orderRef }: { orderRef: string }) {
  const router = useRouter();
  const { user, ready } = useAuth();
  const { showToast } = useApp();
  const [order, setOrder] = useState<CustomerOrder | null | undefined>(undefined);
  const [method, setMethod] = useState<DemoPayMethod>("UPI");
  const [outcome, setOutcome] = useState<DemoPayOutcome>("SUCCESS");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const now = useSyncExternalStore(subscribe, nowSecond, () => 0);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      const o = user ? getOrder(user.id, orderRef) : undefined;
      if (o?.paymentStatus === "PAID") {
        router.replace(`/checkout/confirmation/${o.orderRef}`);
        return;
      }
      // Arriving here with no hold (e.g. paying later from My Orders) starts one
      const fresh = o && !o.cancelledAt && !o.payment?.holdUntil && user ? startPaymentHold(user.id, o.orderRef) : o;
      setOrder(fresh ?? null);
      if (fresh?.payment?.method) setMethod(fresh.payment.method);
    }, 0);
    return () => clearTimeout(t);
  }, [ready, user, orderRef, router]);

  if (!ready || order === undefined) {
    return (
      <Frame>
        <div className={cn(panelCls, "h-72 animate-pulse")} />
      </Frame>
    );
  }
  if (!user || !order) {
    return (
      <Frame>
        <div className={cn(panelCls, "p-12 text-center space-y-5")}>
          <p className="font-editorial text-3xl">Order not found</p>
          <p className="text-sm text-[#BFB5A7]">{user ? "This order isn't saved on this device." : "Please sign in to pay for your order."}</p>
          <Link href={user ? "/account?tab=orders" : `/login?next=/checkout/pay/${orderRef}`} className={primaryBtn}>
            {user ? "View my orders" : "Sign in"}
          </Link>
        </div>
      </Frame>
    );
  }

  const holdUntil = order.payment?.holdUntil ? new Date(order.payment.holdUntil).getTime() : 0;
  const left = Math.max(0, holdUntil - now * 1000);
  const held = !order.cancelledAt && left > 0;
  const mm = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}`;
  const last = order.payment?.lastOutcome;
  const t = order.totals;

  const pay = (o: DemoPayOutcome) => {
    if (lock.current || !held) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setTimeout(() => {
      try {
        const next = recordDemoPayment(user.id, order.orderRef, method, o);
        setOrder(next);
        if (next.paymentStatus === "PAID") {
          showToast(`Payment confirmed. Invoice ${next.payment?.invoiceNo ?? ""} generated.`, "gold");
          router.replace(`/checkout/confirmation/${next.orderRef}`);
          return;
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "The payment could not be completed.");
        setOrder(getOrder(user.id, order.orderRef) ?? order);
      }
      lock.current = false;
      setBusy(false);
    }, 1300);
  };

  return (
    <Frame>
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12" data-testid="pay-page">
        <div className="lg:col-span-7 space-y-6">
          {held ? (
            <p className={cn(panelCls, "flex items-center justify-between gap-4 px-5 py-4 text-sm")}>
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C6A36A]" /> Your pieces are held for you
              </span>
              <span className="font-numeral text-xl text-[#DEC292]" role="timer" data-testid="hold">
                {mm}
              </span>
            </p>
          ) : (
            <div className="border border-red-400/40 bg-red-950/25 p-5 text-sm text-red-100" data-testid="expired">
              <p>The hold on your pieces has ended. Nothing was charged.</p>
              <button
                type="button"
                onClick={() => setOrder(startPaymentHold(user.id, order.orderRef))}
                className={cn(secondaryBtn, "mt-4")}
                disabled={!!order.cancelledAt}
              >
                Hold my pieces again
              </button>
            </div>
          )}

          <div aria-live="assertive">
            {held && last === "FAILED" && !busy && (
              <p className="border border-red-400/40 bg-red-950/25 p-4 text-sm text-red-100" data-testid="failed">
                The payment did not go through. Nothing was charged, and your pieces are still on hold. Try again or choose another method.
              </p>
            )}
            {held && last === "PENDING" && !busy && (
              <div className="border border-[#C6A36A]/50 bg-[#161212] p-4 text-sm text-[#CFC6B8]" data-testid="pending">
                <p>Your bank has not confirmed the payment yet. We are keeping your pieces on hold.</p>
                <button type="button" onClick={() => pay("SUCCESS")} disabled={busy} className={cn(secondaryBtn, "mt-3")}>
                  Check payment status
                </button>
              </div>
            )}
            {error && (
              <p role="alert" className="mt-3 flex items-start gap-2 text-sm text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
              </p>
            )}
          </div>

          <fieldset disabled={busy} className="space-y-3">
            <legend className="mb-3 text-sm font-medium text-[#F6F0E8]">Choose a payment method</legend>
            <div role="radiogroup" aria-label="Payment method" className="border border-[#F6F0E8]/12">
              {METHODS.map((m) => (
                <label key={m.id} className={cn("flex min-h-[64px] cursor-pointer items-center gap-4 border-b border-[#F6F0E8]/10 px-5 last:border-b-0", method === m.id && "bg-[#C6A36A]/10")}>
                  <input type="radio" name="method" checked={method === m.id} onChange={() => setMethod(m.id)} className="h-4 w-4 accent-[#C6A36A]" aria-label={m.label} />
                  <span>
                    <span className="block text-sm text-[#F6F0E8]">{m.label}</span>
                    <span className="text-[0.72rem] text-[#BFB5A7]">{m.note}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="flex items-start gap-2 text-[0.75rem] text-[#BFB5A7]">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" /> This is a simulation. We never ask for a card number, UPI ID, PIN or bank login, and no money is taken.
            </p>
          </fieldset>

          <div className="border border-dashed border-[#C6A36A]/60 p-5" data-testid="sim-outcome">
            <p className="text-sm text-[#DEC292]">Demo: choose what the bank says</p>
            <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="Simulated outcome">
              {OUTCOMES.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={outcome === o.id}
                  onClick={() => setOutcome(o.id)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-[0.75rem] transition-colors cursor-pointer",
                    outcome === o.id ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/20 text-[#CFC6B8] hover:border-[#C6A36A]"
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={!held || busy}
              onClick={() => setOrder(endPaymentHold(user.id, order.orderRef))}
              className="mt-3 text-[0.72rem] text-[#BFB5A7] underline underline-offset-4 hover:text-[#F6F0E8] disabled:opacity-40 cursor-pointer"
            >
              End the hold now
            </button>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="border border-[#C6A36A]/25 bg-[#161212] p-7 space-y-5 lg:sticky lg:top-32">
            <h2 className="font-editorial text-2xl">Amount to pay</h2>
            <p className="text-[0.7rem] text-[#BFB5A7]">
              Order <span className="font-numeral text-[#C6A36A]">{order.orderRef}</span>
            </p>
            <ul className="space-y-3 border-y border-[#F6F0E8]/10 py-4 text-xs">
              {order.rentals.map((r) => (
                <li key={r.bookingRef} className="flex justify-between gap-4">
                  <span className="text-[#BFB5A7]">
                    <span className="text-[#F6F0E8]">{r.name}</span> · Rent · {sizeLabel(r.size, r.fit)} · {r.durationDays} days · event {formatReadableDate(r.eventDate)}
                  </span>
                  <span className="shrink-0 font-numeral">{formatINR(r.rentalPrice)}</span>
                </li>
              ))}
              {order.shipments.flatMap((s) =>
                s.items.map((i) => (
                  <li key={`${s.shipmentRef}-${i.productId}-${i.size}`} className="flex justify-between gap-4">
                    <span className="text-[#BFB5A7]">
                      <span className="text-[#F6F0E8]">{i.name}</span> · Buy · {sizeLabel(i.size, i.fit)}
                      {i.quantity > 1 ? ` × ${i.quantity}` : ""}
                    </span>
                    <span className="shrink-0 font-numeral">{formatINR(i.lineTotal)}</span>
                  </li>
                ))
              )}
            </ul>
            <dl className="space-y-2 text-xs">
              {order.rentals.length > 0 && (
                <div className="flex justify-between text-[#BFB5A7]">
                  <dt>Rental charge</dt>
                  <dd className="font-numeral text-[#F6F0E8]">{formatINR(t.rentalSubtotal)}</dd>
                </div>
              )}
              {order.shipments.length > 0 && (
                <div className="flex justify-between text-[#BFB5A7]">
                  <dt>Purchase</dt>
                  <dd className="font-numeral text-[#F6F0E8]">{formatINR(t.purchaseSubtotal)}</dd>
                </div>
              )}
              {t.deposits > 0 && (
                <div className="flex justify-between text-[#BFB5A7]">
                  <dt>Refundable deposit</dt>
                  <dd className="font-numeral text-[#F6F0E8]">{formatINR(t.deposits)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-[#F6F0E8]/12 pt-3 text-base">
                <dt className="font-editorial text-xl">Total</dt>
                <dd className="font-numeral text-[#C6A36A]" data-testid="pay-total">
                  {formatINR(t.total)}
                </dd>
              </div>
            </dl>
            <button type="button" onClick={() => pay(outcome)} disabled={!held || busy} className={cn(primaryBtn, "w-full")} data-testid="pay-button">
              {busy ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Confirming with your bank…
                </>
              ) : last === "FAILED" ? (
                `Retry payment of ${formatINR(t.total)}`
              ) : (
                `Pay ${formatINR(t.total)}`
              )}
            </button>
            <Link href={`/account/orders/${order.orderRef}`} className={cn(secondaryBtn, "w-full")}>
              Pay later from My Orders
            </Link>
            <p className="text-center text-[0.66rem] text-[#BFB5A7]">Demo payment. The deposit is refunded after the rental is inspected.</p>
          </div>
        </aside>
      </div>
    </Frame>
  );
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <header className="mb-10 pb-8 border-b border-[#C6A36A]/20">
          <p className="eyebrow text-[#C6A36A] mb-2">Rent &amp; Buy · Step 5 of 5</p>
          <h1 className="font-editorial text-4xl md:text-6xl font-light">
            <span className="italic text-[#DEC292]">Payment</span>
          </h1>
        </header>
        {children}
      </div>
    </div>
  );
}
