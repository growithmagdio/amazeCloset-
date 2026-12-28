"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Calendar, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatINR, formatReadableDate } from "@/lib/format";
import { bookingHref, cartTotals, isBuyItem, lineTotal, sizeLabel } from "@/lib/cart";

export function CartDrawer() {
  const { cart, isCartOpen, closeCart, removeFromCart, updateQuantity } = useApp();

  const totals = cartTotals(cart);
  const subtotal = totals.rentalSubtotal;
  const deposits = totals.deposits;
  const hasPurchases = totals.purchases.length > 0;
  const firstRental = totals.rentals[0];

  return (
    <AnimatePresence>
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            onClick={closeCart}
            className="absolute inset-0 bg-[#100D0D]/75 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex h-full w-full max-w-md flex-col bg-[#100D0D] text-[#F6F0E8] border-l border-[#C6A36A]/25 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#F6F0E8]/10 px-6 py-5">
              <div>
                <p className="eyebrow text-[#C6A36A]">{hasPurchases ? "Your Bag" : "Rental Wardrobe"}</p>
                <h2 className="font-editorial text-2xl mt-0.5">
                  Your Selected Looks ({cart.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close rental bag"
                className="flex h-9 w-9 items-center justify-center border border-[#F6F0E8]/15 text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              {cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
                  <ShoppingBag className="h-9 w-9 text-[#C6A36A]/50 stroke-[1.2]" />
                  <p className="font-editorial text-2xl text-[#F6F0E8]">
                    Your rental bag is quiet
                  </p>
                  <p className="text-xs leading-relaxed text-[#BFB5A7] max-w-xs">
                    Explore our bridal lehengas, heirloom sarees, and tailored
                    sherwanis to reserve your upcoming occasion look.
                  </p>
                  <Link
                    href="/collections"
                    onClick={closeCart}
                    className="mt-2 inline-flex items-center gap-2 border border-[#C6A36A] px-6 py-3 text-[0.65rem] uppercase tracking-[0.24em] text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors"
                  >
                    Explore Collection
                  </Link>
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={`${item.mode ?? "RENT"}-${item.productId}-${item.size}-${item.eventDate}`}
                    className="flex gap-4 border-b border-[#F6F0E8]/10 pb-5"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeCart}
                      className="h-28 w-20 shrink-0 overflow-hidden bg-[#242020]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover object-top"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeCart}
                            className="font-editorial text-lg leading-snug text-[#F6F0E8] hover:text-[#C6A36A] truncate"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(item.productId, item.size, item.eventDate, item.mode)
                            }
                            aria-label="Remove item"
                            className="text-[#BFB5A7] hover:text-red-300 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        {isBuyItem(item) ? (
                          <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[#C6A36A] mt-0.5">
                            Buy • {sizeLabel(item.size)}
                          </p>
                        ) : (
                          <>
                            <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[#C6A36A] mt-0.5">
                              {sizeLabel(item.size)} • {item.durationDays} Days
                            </p>
                            <p className="flex items-center gap-1.5 text-xs text-[#BFB5A7] mt-1.5">
                              <Calendar className="h-3 w-3 text-[#C6A36A]" />
                              Event: {formatReadableDate(item.eventDate)}
                            </p>
                          </>
                        )}
                      </div>

                      {isBuyItem(item) ? (
                        <div className="flex items-center justify-between pt-2 text-xs">
                          <div className="flex items-center border border-[#F6F0E8]/20">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() => updateQuantity(item.productId, item.size, (item.quantity ?? 1) - 1)}
                              className="flex h-8 w-8 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="font-numeral w-6 text-center text-[#F6F0E8]">{item.quantity ?? 1}</span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() => updateQuantity(item.productId, item.size, (item.quantity ?? 1) + 1)}
                              className="flex h-8 w-8 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <span className="text-[#F6F0E8] font-medium">{formatINR(lineTotal(item))}</span>
                        </div>
                      ) : (
                      <div className="flex items-baseline justify-between pt-2 text-xs">
                        <span className="text-[#F6F0E8] font-medium">
                          {formatINR(item.rentalPrice)}
                        </span>
                        <span className="text-[#BFB5A7]/80">
                          +{formatINR(item.securityDeposit)} deposit
                        </span>
                      </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-[#C6A36A]/25 bg-[#171313] px-6 py-6 space-y-4">
                <div className="space-y-2 text-xs">
                  {firstRental && (
                    <>
                      <div className="flex justify-between text-[#BFB5A7]">
                        <span>Rental Fee Subtotal</span>
                        <span className="text-[#F6F0E8]">{formatINR(subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-[#BFB5A7]">
                        <span>Refundable Security Deposit</span>
                        <span className="text-[#F6F0E8]">{formatINR(deposits)}</span>
                      </div>
                    </>
                  )}
                  {hasPurchases && (
                    <div className="flex justify-between text-[#BFB5A7]">
                      <span>Purchases Subtotal</span>
                      <span className="text-[#F6F0E8]">{formatINR(totals.purchaseSubtotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#F6F0E8]/10 pt-3 text-sm font-medium">
                    <span className="font-editorial text-lg">Estimated Total</span>
                    <span className="text-[#C6A36A]">{formatINR(totals.total)}</span>
                  </div>
                </div>

                <div className={firstRental ? "grid grid-cols-2 gap-3" : "grid grid-cols-1"}>
                  <Link
                    href="/cart"
                    onClick={closeCart}
                    className="flex items-center justify-center border border-[#F6F0E8]/25 py-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#F6F0E8] hover:border-[#C6A36A] transition-colors"
                  >
                    View Bag
                  </Link>
                  {firstRental && (
                  <Link
                    href={bookingHref(firstRental)}
                    onClick={closeCart}
                    className="flex items-center justify-center gap-2 bg-[#C6A36A] py-3 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#DEC292] transition-colors"
                  >
                    Book Now
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  )}
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
