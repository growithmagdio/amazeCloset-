"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Info, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatINR, formatReadableDate } from "@/lib/format";
import { bookingHref, cartTotals, lineTotal } from "@/lib/cart";
import { BagDateNotice, BagEventDate } from "@/components/event/EventDate";
import { RecentlyViewed } from "@/components/catalog/RecentlyViewed";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity } = useApp();
  const totals = cartTotals(cart);
  const subtotal = totals.rentalSubtotal;
  const deposits = totals.deposits;
  const rentals = totals.rentals;
  const purchases = totals.purchases;
  const [view, setView] = useState<"ALL" | "RENT" | "BUY">("ALL");
  const showRent = view !== "BUY";
  const showBuy = view !== "RENT";

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <header className="pb-10 border-b border-[#C6A36A]/20 mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-[#C6A36A] mb-2">
              {purchases.length > 0 ? "Rent & Buy" : "Rental Wardrobe"}
            </p>
            <h1 className="font-editorial text-4xl md:text-6xl font-light">
              Your {purchases.length > 0 ? "" : "Rental "}
              <span className="italic text-[#DEC292]">Bag</span>
            </h1>
          </div>
          {rentals.length > 0 && <BagEventDate cart={cart} className="self-start md:self-auto" />}
        </header>

        <BagDateNotice cart={cart} className="mb-8" />

        {cart.length === 0 ? (
          <div className="border border-[#F6F0E8]/12 bg-[#161212] p-16 text-center space-y-5">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#C6A36A]/60 stroke-[1.2]" />
            <p className="font-editorial text-3xl">Your bag is currently empty</p>
            <p className="text-sm text-[#BFB5A7] font-light max-w-md mx-auto">
              Discover bridal lehengas, royal sherwanis, sarees, and couture gowns
              waiting for your next celebration.
            </p>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 bg-[#C6A36A] px-7 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#100D0D]"
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-5">
              {rentals.length > 0 && purchases.length > 0 && (
                <div className="flex flex-wrap gap-2" role="tablist" aria-label="Show in bag" data-testid="bag-view">
                  {([
                    ["ALL", `All (${cart.length})`],
                    ["RENT", `Rental (${rentals.length})`],
                    ["BUY", `Purchase (${purchases.length})`],
                  ] as const).map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      role="tab"
                      aria-selected={view === v}
                      onClick={() => setView(v)}
                      className={`rounded-full border px-4 py-2 text-[0.62rem] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                        view === v ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/20 text-[#BFB5A7] hover:border-[#C6A36A]/60"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
              {showRent && rentals.length > 0 && purchases.length > 0 && (
                <p className="eyebrow text-[#C6A36A]">To Rent ({rentals.length})</p>
              )}
              {showRent && rentals.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.eventDate}-${item.fit ? "fit" : ""}`}
                  className="flex flex-col sm:flex-row gap-5 border border-[#F6F0E8]/12 bg-[#161212] p-5"
                >
                  <Link
                    href={`/products/${item.slug}`}
                    className="h-44 w-full sm:w-32 shrink-0 overflow-hidden bg-[#242020]"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                            {item.category}
                          </p>
                          <Link
                            href={`/products/${item.slug}`}
                            className="font-editorial text-2xl text-[#F6F0E8] hover:text-[#DEC292]"
                          >
                            {item.name}
                          </Link>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.productId, item.size, item.eventDate, "RENT", item.fit)
                          }
                          aria-label="Remove item"
                          className="text-[#BFB5A7] hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#BFB5A7] mt-2">
                        Size: <span className="text-[#F6F0E8]">{item.fit ? `Custom fit (from ${item.size})` : item.size}</span> · Duration:{" "}
                        <span className="text-[#F6F0E8]">{item.durationDays} Days</span>
                      </p>
                      <p className="flex items-center gap-1.5 text-xs text-[#BFB5A7] mt-1">
                        <Calendar className="h-3.5 w-3.5 text-[#C6A36A]" />
                        Event Date: {formatReadableDate(item.eventDate)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F6F0E8]/10">
                      <div className="text-sm">
                        <span className="text-[#F6F0E8] font-medium">
                          {formatINR(item.rentalPrice)}
                        </span>
                        <span className="ml-2 text-xs text-[#BFB5A7]">
                          + {formatINR(item.securityDeposit)} refundable deposit
                        </span>
                      </div>
                      <Link
                        href={bookingHref(item)}
                        className="inline-flex items-center gap-1.5 text-[0.65rem] uppercase tracking-[0.2em] text-[#C6A36A] hover:underline"
                      >
                        Book This Look <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}

              {showBuy && purchases.length > 0 && (
                <p className={`eyebrow text-[#C6A36A] ${rentals.length > 0 && showRent ? "pt-6" : ""}`}>
                  To Buy ({purchases.length})
                </p>
              )}
              {showBuy && purchases.map((item) => (
                <div
                  key={`buy-${item.productId}-${item.size}-${item.fit ? "fit" : ""}`}
                  className="flex flex-col sm:flex-row gap-5 border border-[#F6F0E8]/12 bg-[#161212] p-5"
                >
                  <Link
                    href={`/products/${item.slug}?mode=buy`}
                    className="h-44 w-full sm:w-32 shrink-0 overflow-hidden bg-[#242020]"
                  >
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                            {item.category}
                          </p>
                          <Link
                            href={`/products/${item.slug}?mode=buy`}
                            className="font-editorial text-2xl text-[#F6F0E8] hover:text-[#DEC292]"
                          >
                            {item.name}
                          </Link>
                          {item.vendorName && (
                            <p className="text-[0.62rem] uppercase tracking-[0.18em] text-[#BFB5A7] mt-1">
                              Sold by {item.vendorName}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.productId, item.size, "", "BUY", item.fit)}
                          aria-label="Remove item"
                          className="text-[#BFB5A7] hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#BFB5A7] mt-2">
                        Size: <span className="text-[#F6F0E8]">{item.fit ? `Custom fit (from ${item.size})` : item.size}</span> · Unit price:{" "}
                        <span className="text-[#F6F0E8]">{formatINR(item.purchasePrice ?? 0)}</span>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F6F0E8]/10">
                      <div className="flex items-center border border-[#F6F0E8]/20">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => updateQuantity(item.productId, item.size, (item.quantity ?? 1) - 1, item.fit)}
                          className="flex h-10 w-10 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-numeral w-8 text-center text-sm">{item.quantity ?? 1}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => updateQuantity(item.productId, item.size, (item.quantity ?? 1) + 1, item.fit)}
                          className="flex h-10 w-10 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm text-[#F6F0E8] font-medium">{formatINR(lineTotal(item))}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4">
              <div className="border border-[#C6A36A]/25 bg-[#161212] p-7 space-y-5 lg:sticky lg:top-24">
                <h2 className="font-editorial text-2xl">
                  {purchases.length > 0 ? "Order Summary" : "Rental Summary"}
                </h2>
                <div className="space-y-2.5 text-xs border-b border-[#F6F0E8]/12 pb-4">
                  {rentals.length > 0 && (
                    <div className="flex justify-between text-[#BFB5A7]">
                      <span>Rental Total</span>
                      <span className="text-[#F6F0E8]">{formatINR(subtotal)}</span>
                    </div>
                  )}
                  {purchases.length > 0 && (
                    <div className="flex justify-between text-[#BFB5A7]">
                      <span>Purchase Total</span>
                      <span className="text-[#F6F0E8]">{formatINR(totals.purchaseSubtotal)}</span>
                    </div>
                  )}
                  {rentals.length > 0 && (
                    <div className="flex justify-between text-[#BFB5A7]">
                      <span>Refundable Deposit</span>
                      <span className="text-[#F6F0E8]">{formatINR(deposits)}</span>
                    </div>
                  )}
                </div>
                <div className="flex justify-between text-base">
                  <span className="font-editorial text-xl">Total Estimate</span>
                  <span className="text-[#C6A36A] font-medium">{formatINR(totals.total)}</span>
                </div>
                {deposits > 0 && <p className="-mt-3 text-[0.68rem] text-[#BFB5A7]">Includes the {formatINR(deposits)} refundable deposit, returned after the rental comes back.</p>}
                <Link
                  href="/checkout"
                  className="flex w-full items-center justify-center gap-2 bg-[#C6A36A] py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292]"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="flex items-start gap-2 text-[0.7rem] leading-relaxed text-[#BFB5A7]">
                  <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#C6A36A]" />
                  You can browse as a guest. We&apos;ll ask you to sign in at checkout.
                </p>
              </div>
            </aside>
          </div>
        )}

        <RecentlyViewed excludeIds={cart.map((i) => i.productId)} className="mt-20" />
      </div>
    </div>
  );
}
