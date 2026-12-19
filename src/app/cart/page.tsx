"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, ShoppingBag, Trash2 } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { formatINR, formatReadableDate } from "@/lib/format";

export default function CartPage() {
  const { cart, removeFromCart } = useApp();
  const subtotal = cart.reduce((s, i) => s + i.rentalPrice, 0);
  const deposits = cart.reduce((s, i) => s + i.securityDeposit, 0);

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <header className="pb-10 border-b border-[#C6A36A]/20 mb-10">
          <p className="eyebrow text-[#C6A36A] mb-2">Rental Wardrobe</p>
          <h1 className="font-editorial text-4xl md:text-6xl font-light">
            Your Rental <span className="italic text-[#DEC292]">Bag</span>
          </h1>
        </header>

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
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.eventDate}`}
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
                            removeFromCart(item.productId, item.size, item.eventDate)
                          }
                          aria-label="Remove item"
                          className="text-[#BFB5A7] hover:text-red-300 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[#BFB5A7] mt-2">
                        Size: <span className="text-[#F6F0E8]">{item.size}</span> · Duration:{" "}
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
                        href={`/booking?product=${encodeURIComponent(item.slug)}&size=${encodeURIComponent(item.size)}&date=${encodeURIComponent(item.eventDate)}&duration=${item.durationDays}`}
                        className="inline-flex items-center gap-1.5 text-[0.65rem] uppercase tracking-[0.2em] text-[#C6A36A] hover:underline"
                      >
                        Book This Look <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="lg:col-span-4">
              <div className="border border-[#C6A36A]/25 bg-[#161212] p-7 space-y-5 lg:sticky lg:top-24">
                <h2 className="font-editorial text-2xl">Rental Summary</h2>
                <div className="space-y-2.5 text-xs border-b border-[#F6F0E8]/12 pb-4">
                  <div className="flex justify-between text-[#BFB5A7]">
                    <span>Rental Subtotal</span>
                    <span className="text-[#F6F0E8]">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[#BFB5A7]">
                    <span>Refundable Deposits</span>
                    <span className="text-[#F6F0E8]">{formatINR(deposits)}</span>
                  </div>
                </div>
                <div className="flex justify-between text-base">
                  <span className="font-editorial text-xl">Total Estimate</span>
                  <span className="text-[#C6A36A] font-medium">
                    {formatINR(subtotal + deposits)}
                  </span>
                </div>
                <Link
                  href={`/booking?product=${encodeURIComponent(cart[0].slug)}&size=${encodeURIComponent(cart[0].size)}&date=${encodeURIComponent(cart[0].eventDate)}&duration=${cart[0].durationDays}`}
                  className="flex w-full items-center justify-center gap-2 bg-[#C6A36A] py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292]"
                >
                  Proceed to Reservation
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
