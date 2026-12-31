"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, Calendar, Check, Lock, Plus, ShoppingBag, Store, Truck } from "lucide-react";
import { CustomerOrder, Product } from "@/lib/types";
import { cn, formatINR, formatReadableDate, getMinSelectableEventDate } from "@/lib/format";
import { CHECKOUT_SCOPE_KEY, CheckoutScope, cartTotals, lineId, lineTotal, sizeLabel } from "@/lib/cart";
import { HOLD_MINUTES, createOrder, startPaymentHold } from "@/lib/demo-store";
import { useApp } from "@/components/providers/AppProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { AuthForms } from "@/components/account/AuthForms";
import { AddressForm, emptyAddress, formatAddress } from "@/components/account/AddressForm";
import { DeliveryEstimate } from "@/components/checkout/DeliveryEstimate";
import { BagDateNotice, BagEventDate } from "@/components/event/EventDate";
import { Field, inputCls, panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";

const STEPS = ["Bag", "Account", "Delivery", "Review", "Payment"];

type LineCheck = { ok: boolean; message?: string };

export function CheckoutClient({ dispatchByVendor = {} }: { dispatchByVendor?: Record<string, { name: string; dispatchDays: number }> }) {
  const router = useRouter();
  const { cart: bag, cartReady, clearCart, removeLines } = useApp();
  // "Select this look" checks out only that look's pieces; other bag pieces stay in the bag
  const [scope, setScope] = useState<CheckoutScope | null>(null);
  const [scopeReady, setScopeReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        const raw = new URLSearchParams(window.location.search).get("look") ? sessionStorage.getItem(CHECKOUT_SCOPE_KEY) : null;
        setScope(raw ? (JSON.parse(raw) as CheckoutScope) : null);
      } catch {
        setScope(null);
      }
      setScopeReady(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);
  const scoped = scope ? bag.filter((i) => scope.ids.includes(lineId(i))) : [];
  const lookOnly = !!scope && scoped.length > 0;
  const cart = lookOnly ? scoped : bag;
  const otherPieces = bag.length - cart.length;
  const checkoutWholeBag = () => {
    try {
      sessionStorage.removeItem(CHECKOUT_SCOPE_KEY);
    } catch {}
    setScope(null);
    router.replace("/checkout");
  };
  const { user, ready, saveAddress, logout } = useAuth();
  const totals = cartTotals(cart);
  const { rentals, purchases } = totals;

  const [step, setStep] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [checks, setChecks] = useState<Record<string, LineCheck>>({});
  const [checking, setChecking] = useState(true);

  const [contact, setContact] = useState({ name: "", phone: "" });
  const [addressId, setAddressId] = useState<string | null>(null);
  const [addingAddress, setAddingAddress] = useState(false);
  const [fulfilment, setFulfilment] = useState<"DOORSTEP" | "SHOWROOM_PICKUP">("DOORSTEP");
  const [notes, setNotes] = useState("");
  const paymentMethod: CustomerOrder["paymentMethod"] = "RAZORPAY_DEMO";
  const [agreed, setAgreed] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const lineKey = (i: (typeof cart)[number]) => `${i.mode ?? "RENT"}-${i.productId}-${i.size}-${i.eventDate}`;

  /* Re-check rental dates and purchase stock before checkout */
  const cartSignature = cart.map(lineKey).join("|") + cart.map((i) => i.quantity ?? 1).join(",");
  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setChecking(true);
      const next: Record<string, LineCheck> = {};
      let catalogue: Product[] = [];
      try {
        const res = await fetch("/api/products");
        catalogue = (await res.json()).products ?? [];
      } catch {
        // leave catalogue empty; stock shows as unchecked
      }
      const minDate = getMinSelectableEventDate(3);
      await Promise.all(
        cart.map(async (i) => {
          const key = lineKey(i);
          if (i.mode === "BUY") {
            const p = catalogue.find((x) => x.id === i.productId);
            const stock = p?.sizes.find((s) => s.size === i.size)?.saleQty ?? 0;
            next[key] = !p
              ? { ok: false, message: "This piece is no longer listed." }
              : stock < (i.quantity ?? 1)
              ? { ok: false, message: stock > 0 ? `Only ${stock} left in this size.` : "Sold out in this size." }
              : { ok: true };
            return;
          }
          if (i.eventDate < minDate) {
            next[key] = { ok: false, message: "This event date is too soon. Please choose a later date." };
            return;
          }
          try {
            const r = await fetch(
              `/api/availability?productId=${encodeURIComponent(i.productId)}&size=${encodeURIComponent(i.size)}&eventDate=${encodeURIComponent(i.eventDate)}&durationDays=${i.durationDays}`
            );
            const d = await r.json();
            next[key] = d.available ? { ok: true } : { ok: false, message: d.conflictReason ?? "No longer available for these dates." };
          } catch {
            // Never treat a rental as available when the check did not run
            next[key] = { ok: false, message: "Availability could not be checked right now. Please refresh to try again." };
          }
        })
      );
      if (!cancelled) {
        setProducts(catalogue);
        setChecks(next);
        setChecking(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartSignature]);

  const problems = cart.filter((i) => checks[lineKey(i)] && !checks[lineKey(i)].ok);

  /* Prefill contact and pick the default address once signed in */
  const userKey = user?.id ?? "";
  const [prefilledFor, setPrefilledFor] = useState("");
  if (user && prefilledFor !== userKey) {
    setPrefilledFor(userKey);
    setContact({ name: user.name, phone: user.phone });
    setAddressId(user.addresses.find((a) => a.isDefault)?.id ?? user.addresses[0]?.id ?? null);
  }

  const address = user?.addresses.find((a) => a.id === addressId) ?? null;
  const vendorsByName = useMemo(
    () => Object.fromEntries(products.filter((p) => p.vendorId).map((p) => [p.designer, p.vendorId as string])),
    [products]
  );

  const goTo = (n: number) => {
    setError("");
    if (n >= 1 && (checking || problems.length > 0)) {
      setError("Please resolve the items marked in your bag first.");
      setStep(0);
      return;
    }
    if (n >= 2 && !user) {
      setStep(1);
      return;
    }
    if (n >= 3) {
      if (contact.name.trim().length < 2 || contact.phone.replace(/\D/g, "").length < 10) {
        setError("Please add your name and a 10-digit mobile number.");
        setStep(2);
        return;
      }
      if (!address) {
        setError("Please choose or add a delivery address.");
        setStep(2);
        return;
      }
    }
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const placeOrder = () => {
    if (!user || !address) return;
    if (!agreed) {
      setError("Please read and accept the terms to continue.");
      return;
    }
    setPlacing(true);
    try {
      const order = createOrder({
        user,
        customer: { name: contact.name.trim(), email: user.email, phone: contact.phone.trim() },
        address,
        cart,
        fulfilment,
        paymentMethod,
        vendorsByName,
        notes: notes.trim() || undefined,
      });
      startPaymentHold(user.id, order.orderRef);
      if (lookOnly) {
        removeLines(cart.map(lineId));
        try {
          sessionStorage.removeItem(CHECKOUT_SCOPE_KEY);
        } catch {}
      } else clearCart();
      router.push(`/checkout/pay/${order.orderRef}`);
    } catch {
      setError("We couldn't save your order on this device. Please try again.");
      setPlacing(false);
    }
  };

  /* ----------------------------------------------------------------- */
  if (!cartReady || !scopeReady) {
    return (
      <Shell>
        <div className={cn(panelCls, "h-64 animate-pulse")} />
      </Shell>
    );
  }

  if (cart.length === 0 && !placing) {
    return (
      <Shell>
        <div className={cn(panelCls, "p-16 text-center space-y-5")}>
          <ShoppingBag className="mx-auto h-10 w-10 text-[#C6A36A]/60 stroke-[1.2]" />
          <p className="font-editorial text-3xl">Your bag is empty</p>
          <p className="text-sm text-[#BFB5A7] font-light max-w-md mx-auto">
            Add pieces to rent or buy, then come back to check out.
          </p>
          <Link href="/shop" className={primaryBtn}>
            Explore the Marketplace
          </Link>
        </div>
      </Shell>
    );
  }


  return (
    <Shell>
      {/* Step indicator — same pattern as the reservation flow */}
      <div className="mb-12 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-2">
        {STEPS.map((label, idx) => {
          const done = step > idx || (idx === 1 && !!user && step >= 1);
          const active = step === idx;
          return (
            <button
              key={label}
              type="button"
              onClick={() => idx < step && goTo(idx)}
              disabled={idx >= step}
              className="flex items-center gap-3 shrink-0 disabled:cursor-default cursor-pointer"
            >
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full border text-[0.65rem]",
                  done && !active
                    ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]"
                    : active
                    ? "border-[#C6A36A] text-[#C6A36A]"
                    : "border-[#F6F0E8]/20 text-[#BFB5A7]"
                )}
              >
                {done && !active ? <Check className="h-3.5 w-3.5" /> : idx + 1}
              </span>
              <span className={cn("text-[0.62rem] uppercase tracking-[0.2em]", active ? "text-[#C6A36A]" : "text-[#BFB5A7]")}>
                {label}
              </span>
              {idx < STEPS.length - 1 && <span className="hidden sm:block h-px w-8 md:w-16 bg-[#F6F0E8]/15" />}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-6">
          {error && (
            <p role="alert" className="flex items-center gap-2 border border-red-400/40 bg-red-950/30 p-3.5 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </p>
          )}

          {lookOnly && (
            <div className="flex flex-wrap items-center justify-between gap-3 border border-[#C6A36A]/40 bg-[#181414] px-5 py-4 text-xs text-[#CFC6B8]" data-testid="look-only-checkout">
              <p>
                Checking out <span className="text-[#DEC292]">{scope!.label}</span> only ({cart.length} piece{cart.length === 1 ? "" : "s"}).
                {otherPieces > 0 && ` The ${otherPieces} other piece${otherPieces === 1 ? " in your bag stays" : "s in your bag stay"} there for later.`}
              </p>
              {otherPieces > 0 && (
                <button type="button" onClick={checkoutWholeBag} className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A] underline underline-offset-4 hover:text-[#DEC292] cursor-pointer">
                  Check out the whole bag instead
                </button>
              )}
            </div>
          )}

          {/* STEP 0 — BAG */}
          {step === 0 && (
            <div className={cn(panelCls, "p-6 md:p-9 space-y-8")}>
              {rentals.length > 0 && (
                <div className="space-y-4">
                  <BagEventDate cart={cart} />
                  <BagDateNotice cart={cart} />
                </div>
              )}
              {rentals.length > 0 && (
                <section className="space-y-5">
                  <h2 className="font-editorial text-2xl">To Rent ({rentals.length})</h2>
                  {rentals.map((i) => (
                    <BagLine key={lineKey(i)} image={i.image} name={i.name} slug={i.slug} check={checks[lineKey(i)]} checking={checking}>
                      <p className="text-xs text-[#BFB5A7]">
                        {sizeLabel(i.size, i.fit)} · {i.durationDays} days
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-[#BFB5A7]">
                        <Calendar className="h-3 w-3 text-[#C6A36A]" /> Event {formatReadableDate(i.eventDate)}
                      </p>
                      <p className="text-xs">
                        {formatINR(i.rentalPrice)}
                        <span className="text-[#BFB5A7]"> + {formatINR(i.securityDeposit)} refundable deposit</span>
                      </p>
                    </BagLine>
                  ))}
                </section>
              )}
              {purchases.length > 0 && (
                <section className="space-y-5">
                  <h2 className="font-editorial text-2xl">To Buy ({purchases.length})</h2>
                  {purchases.map((i) => (
                    <BagLine key={lineKey(i)} image={i.image} name={i.name} slug={`${i.slug}?mode=buy`} check={checks[lineKey(i)]} checking={checking}>
                      <p className="text-xs text-[#BFB5A7]">
                        {sizeLabel(i.size, i.fit)} · Qty <span className="font-numeral">{i.quantity ?? 1}</span>
                        {(i.vendorName ?? i.designer) && ` · Sold by ${i.vendorName ?? i.designer}`}
                      </p>
                      <p className="text-xs">{formatINR(lineTotal(i))}</p>
                    </BagLine>
                  ))}
                </section>
              )}
              <div className="flex flex-col-reverse gap-3 border-t border-[#F6F0E8]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <Link href={lookOnly && scope?.backHref ? scope.backHref : "/cart"} className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.22em] text-[#BFB5A7] hover:text-[#C6A36A]">
                  <ArrowLeft className="h-3.5 w-3.5" /> {lookOnly ? "Edit look" : "Edit bag"}
                </Link>
                <button type="button" onClick={() => goTo(1)} disabled={checking || problems.length > 0} className={primaryBtn}>
                  {checking ? "Checking availability..." : "Continue"} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 1 — ACCOUNT */}
          {step === 1 && (
            <div className={cn(panelCls, "p-6 md:p-9")}>
              {!ready ? (
                <p className="text-sm text-[#BFB5A7]">Loading...</p>
              ) : user ? (
                <div className="space-y-6" data-testid="checkout-account">
                  <div className="space-y-2">
                    <p className="eyebrow text-[#C6A36A]">Your account</p>
                    <h2 className="font-editorial text-3xl leading-tight">Checking out as {user.name.split(" ")[0]}</h2>
                    <p className="flex items-center gap-2 text-sm text-[#CFC6B8]">
                      <Check className="h-4 w-4 text-[#C6A36A]" /> Signed in as <span className="text-[#DEC292]">{user.email}</span>
                    </p>
                    <p className="text-xs font-light leading-relaxed text-[#BFB5A7]">
                      This order, its invoice and your rental timeline will be saved to this account under My Orders.
                    </p>
                  </div>
                  <div className="flex flex-col-reverse gap-3 border-t border-[#F6F0E8]/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-5">
                      <button type="button" onClick={() => goTo(0)} className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.22em] text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
                        <ArrowLeft className="h-3.5 w-3.5" /> Back to bag
                      </button>
                      <button type="button" onClick={() => logout()} className="text-[0.65rem] uppercase tracking-[0.22em] text-[#BFB5A7] underline underline-offset-4 hover:text-[#C6A36A] cursor-pointer">
                        Not you? Use another account
                      </button>
                    </div>
                    <button type="button" onClick={() => goTo(2)} className={primaryBtn}>
                      Continue to Delivery <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid gap-10 md:grid-cols-2">
                  <div className="space-y-3">
                    <p className="flex items-center gap-2 eyebrow text-[#C6A36A]">
                      <Lock className="h-3.5 w-3.5" /> Sign in to check out
                    </p>
                    <h2 className="font-editorial text-3xl leading-tight">Almost there</h2>
                    <p className="text-sm font-light leading-relaxed text-[#BFB5A7]">
                      Your bag is saved. Sign in or create an account so we can keep your reservations,
                      purchases, measurements and delivery addresses together.
                    </p>
                  </div>
                  <AuthForms
                    compact
                    onDone={() => {
                      setError("");
                      setStep(2);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {/* STEP 2 — DELIVERY */}
          {step === 2 && user && (
            <div className="space-y-6">
              <section className={cn(panelCls, "p-6 md:p-9 space-y-5")}>
                <h2 className="font-editorial text-2xl">Contact</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <Field label="Full Name" htmlFor="co-name">
                    <input id="co-name" value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Mobile Number" htmlFor="co-phone">
                    <input id="co-phone" type="tel" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className={inputCls} />
                  </Field>
                  <Field label="Email" htmlFor="co-email">
                    <input id="co-email" value={user.email} readOnly className={cn(inputCls, "opacity-70")} />
                  </Field>
                </div>
              </section>

              <section className={cn(panelCls, "p-6 md:p-9 space-y-5")}>
                <h2 className="font-editorial text-2xl">Delivery Address</h2>
                {user.addresses.length > 0 && !addingAddress && (
                  <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Delivery address">
                    {user.addresses.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        role="radio"
                        aria-checked={addressId === a.id}
                        onClick={() => setAddressId(a.id)}
                        className={cn(
                          "border p-4 text-left transition-colors cursor-pointer",
                          addressId === a.id ? "border-[#C6A36A] bg-[#C6A36A]/10" : "border-[#F6F0E8]/15 hover:border-[#C6A36A]/60"
                        )}
                      >
                        <span className="flex items-center justify-between gap-2 text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                          {a.label}
                          {a.isDefault && <span className="text-[#BFB5A7]">Default</span>}
                        </span>
                        <span className="mt-2 block text-sm text-[#F6F0E8]">{a.fullName}</span>
                        <span className="mt-1 block text-xs leading-relaxed text-[#BFB5A7]">{formatAddress(a)}</span>
                        <span className="mt-1 block text-xs text-[#BFB5A7]">{a.phone}</span>
                      </button>
                    ))}
                  </div>
                )}
                {addingAddress || user.addresses.length === 0 ? (
                  <AddressForm
                    initial={emptyAddress({ fullName: contact.name, phone: contact.phone, isDefault: user.addresses.length === 0 })}
                    submitLabel="Save & Use This Address"
                    onCancel={user.addresses.length > 0 ? () => setAddingAddress(false) : undefined}
                    onSave={(a) => {
                      const next = saveAddress(a);
                      const saved = next?.addresses[next.addresses.length - 1];
                      if (saved) setAddressId(saved.id);
                      setAddingAddress(false);
                    }}
                  />
                ) : (
                  <button type="button" onClick={() => setAddingAddress(true)} className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:text-[#DEC292] cursor-pointer">
                    <Plus className="h-3.5 w-3.5" /> Add a new address
                  </button>
                )}
                {address && !addingAddress && (
                  <DeliveryEstimate address={address} cart={cart} products={products} dispatchByVendor={dispatchByVendor} pickup={fulfilment === "SHOWROOM_PICKUP"} />
                )}
              </section>

              {rentals.length > 0 && (
                <section className={cn(panelCls, "p-6 md:p-9 space-y-5")}>
                  <h2 className="font-editorial text-2xl">Rental Delivery &amp; Return</h2>
                  <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Rental delivery">
                    {(
                      [
                        { id: "DOORSTEP", icon: Truck, title: "Doorstep delivery", note: "Delivered the day before your event, collected after it." },
                        { id: "SHOWROOM_PICKUP", icon: Store, title: "Showroom collection", note: "Collect and return at the atelier with a final fitting." },
                      ] as const
                    ).map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        role="radio"
                        aria-checked={fulfilment === o.id}
                        onClick={() => setFulfilment(o.id)}
                        className={cn(
                          "flex gap-3 border p-4 text-left transition-colors cursor-pointer",
                          fulfilment === o.id ? "border-[#C6A36A] bg-[#C6A36A]/10" : "border-[#F6F0E8]/15 hover:border-[#C6A36A]/60"
                        )}
                      >
                        <o.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A36A]" />
                        <span>
                          <span className="block text-sm text-[#F6F0E8]">{o.title}</span>
                          <span className="mt-1 block text-xs text-[#BFB5A7]">{o.note}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                  {purchases.length > 0 && (
                    <p className="text-xs text-[#BFB5A7]">Purchased pieces are shipped to the address above by each partner.</p>
                  )}
                </section>
              )}

              <section className={cn(panelCls, "p-6 md:p-9 space-y-3")}>
                <Field label="Notes for our concierge (optional)" htmlFor="co-notes">
                  <textarea
                    id="co-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Fitting preferences, delivery timing, gift note..."
                    className={inputCls}
                  />
                </Field>
              </section>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => goTo(1)} className={secondaryBtn}>
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <button type="button" onClick={() => goTo(3)} className={primaryBtn}>
                  Review Order <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 — REVIEW */}
          {step === 3 && user && address && (
            <div className="space-y-6">
              <section className={cn(panelCls, "p-6 md:p-9 space-y-4")}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-editorial text-2xl">Delivering To</h2>
                  <button type="button" onClick={() => goTo(2)} className="text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:underline cursor-pointer">
                    Change
                  </button>
                </div>
                <p className="text-sm">{contact.name} · {contact.phone}</p>
                <p className="text-xs leading-relaxed text-[#BFB5A7]">{formatAddress(address)}</p>
                {rentals.length > 0 && (
                  <p className="text-xs text-[#BFB5A7]">
                    Rentals: {fulfilment === "DOORSTEP" ? "doorstep delivery & pickup" : "showroom collection & return"}
                  </p>
                )}
              </section>

              {rentals.length > 0 && (
                <section className={cn(panelCls, "p-6 md:p-9 space-y-4")}>
                  <h2 className="font-editorial text-2xl">Rental Summary</h2>
                  {rentals.map((i) => (
                    <div key={lineKey(i)} className="flex justify-between gap-4 text-xs">
                      <span className="text-[#BFB5A7]">
                        <span className="text-[#F6F0E8]">{i.name}</span> · {sizeLabel(i.size, i.fit)} · {i.durationDays} days · event{" "}
                        {formatReadableDate(i.eventDate)}
                      </span>
                      <span className="shrink-0 text-right">
                        {formatINR(i.rentalPrice)}
                        <span className="block text-[#BFB5A7]">+ {formatINR(i.securityDeposit)} deposit</span>
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-[#F6F0E8]/10 pt-3 text-xs">
                    <span className="text-[#BFB5A7]">Rental fees + refundable deposits</span>
                    <span>{formatINR(totals.rentalSubtotal + totals.deposits)}</span>
                  </div>
                </section>
              )}

              {purchases.length > 0 && (
                <section className={cn(panelCls, "p-6 md:p-9 space-y-4")}>
                  <h2 className="font-editorial text-2xl">Purchase Summary</h2>
                  {purchases.map((i) => (
                    <div key={lineKey(i)} className="flex justify-between gap-4 text-xs">
                      <span className="text-[#BFB5A7]">
                        <span className="text-[#F6F0E8]">{i.name}</span> · {sizeLabel(i.size, i.fit)} · Qty {i.quantity ?? 1}
                        {(i.vendorName ?? i.designer) && ` · ${i.vendorName ?? i.designer}`}
                      </span>
                      <span className="shrink-0">{formatINR(lineTotal(i))}</span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-[#F6F0E8]/10 pt-3 text-xs">
                    <span className="text-[#BFB5A7]">Purchases (delivery to be confirmed by each partner)</span>
                    <span>{formatINR(totals.purchaseSubtotal)}</span>
                  </div>
                </section>
              )}

              <section className={cn(panelCls, "p-6 md:p-9 space-y-4")} data-testid="before-you-pay">
                <h2 className="font-editorial text-2xl">Before you pay</h2>
                <div className="divide-y divide-[#F6F0E8]/10 border-y border-[#F6F0E8]/10 text-xs">
                  {[
                    ...(rentals.length > 0
                      ? [
                          ["Cancellation", "Cancel or move your date at least 10 days before the rental starts for a full refund or a free reschedule, subject to availability."],
                          ["Damage", "Normal wear is covered. Stains, burns, tears or missing pieces may lead to a documented repair charge, shown to you first."],
                          ["Deposit refund", "Released after the atelier checks the garment, usually within 2 to 4 business days of its return."],
                        ]
                      : []),
                    ...(purchases.length > 0 ? [["Purchases", "Each partner confirms delivery for the pieces you buy. Return terms are shown on the product page."]] : []),
                  ].map(([k, v]) => (
                    <div key={k} className="grid gap-1 py-3 sm:grid-cols-[130px_1fr]">
                      <p className="text-[#F6F0E8]">{k}</p>
                      <p className="text-[#BFB5A7]">{v}</p>
                    </div>
                  ))}
                </div>
                <label className="flex items-start gap-3 text-xs text-[#BFB5A7] cursor-pointer">
                  <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#C6A36A]" />
                  <span>
                    I have read and accept the terms above, the{" "}
                    <Link href="/policies/rental" className="text-[#C6A36A] underline">Rental Policy</Link>{" "}
                    and{" "}
                    <Link href="/policies/terms" className="text-[#C6A36A] underline">Terms</Link>.
                  </span>
                </label>
                <p className="text-[0.68rem] text-[#BFB5A7]">
                  Next you choose how to pay. Your pieces are held for {HOLD_MINUTES} minutes while you pay.
                </p>
              </section>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button type="button" onClick={() => goTo(2)} className={secondaryBtn}>
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <button type="button" onClick={placeOrder} disabled={placing} className={primaryBtn}>
                  {placing ? "Holding your pieces…" : "Continue to payment"} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="lg:col-span-4">
          <div className="border border-[#C6A36A]/25 bg-[#161212] p-7 space-y-5 lg:sticky lg:top-32">
            <h2 className="font-editorial text-2xl">Order Summary</h2>
            <div className="space-y-2.5 text-xs border-b border-[#F6F0E8]/12 pb-4">
              {rentals.length > 0 && (
                <>
                  <p className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">Rent · {rentals.length}</p>
                  <div className="flex justify-between text-[#BFB5A7]">
                    <span>Rental fees</span>
                    <span className="text-[#F6F0E8]">{formatINR(totals.rentalSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#BFB5A7]">
                    <span>Refundable deposits</span>
                    <span className="text-[#F6F0E8]">{formatINR(totals.deposits)}</span>
                  </div>
                </>
              )}
              {purchases.length > 0 && (
                <>
                  <p className={cn("text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]", rentals.length > 0 && "pt-2")}>
                    Buy · {purchases.reduce((s, i) => s + (i.quantity ?? 1), 0)}
                  </p>
                  <div className="flex justify-between text-[#BFB5A7]">
                    <span>Purchases</span>
                    <span className="text-[#F6F0E8]">{formatINR(totals.purchaseSubtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#BFB5A7]">
                    <span>Delivery</span>
                    <span className="text-[#F6F0E8]">To be confirmed</span>
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-between text-base">
              <span className="font-editorial text-xl">Total Estimate</span>
              <span className="text-[#C6A36A] font-medium">{formatINR(totals.total)}</span>
            </div>
            <p className="text-[0.68rem] leading-relaxed text-[#BFB5A7]">
              Deposits are refunded after the post-event inspection. Payment is a demo simulation: no real money is taken.
            </p>
          </div>
        </aside>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <header className="mb-10 pb-8 border-b border-[#C6A36A]/20">
          <p className="eyebrow text-[#C6A36A] mb-2">Rent &amp; Buy</p>
          <h1 className="font-editorial text-4xl md:text-6xl font-light">
            Your <span className="italic text-[#DEC292]">Checkout</span>
          </h1>
        </header>
        {children}
      </div>
    </div>
  );
}

function BagLine({
  image,
  name,
  slug,
  check,
  checking,
  children,
}: {
  image: string;
  name: string;
  slug: string;
  check?: LineCheck;
  checking: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex gap-4 border-b border-[#F6F0E8]/10 pb-5", check && !check.ok && "border-red-400/30")}>
      <Link href={`/products/${slug}`} className="h-28 w-20 shrink-0 overflow-hidden bg-[#242020]">
        <img src={image} alt={name} className="h-full w-full object-cover object-top" />
      </Link>
      <div className="min-w-0 flex-1 space-y-1.5">
        <Link href={`/products/${slug}`} className="block font-editorial text-xl leading-snug hover:text-[#DEC292]">
          {name}
        </Link>
        {children}
        {checking ? (
          <p className="text-[0.7rem] text-[#C6A36A]">Checking...</p>
        ) : check?.ok ? (
          <p className="flex items-center gap-1.5 text-[0.7rem] text-emerald-300">
            <Check className="h-3 w-3" /> Available
          </p>
        ) : check ? (
          <p className="flex items-center gap-1.5 text-[0.7rem] text-red-300">
            <AlertCircle className="h-3 w-3" /> {check.message} <Link href="/cart" className="underline">Update bag</Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
