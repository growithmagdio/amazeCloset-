"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Heart,
  Ruler,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react";
import { Product, RentalDuration } from "@/lib/types";
import {
  computeRentalWindow,
  formatINR,
  formatReadableDate,
  getMinSelectableEventDate,
  getRentalPrice,
} from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";
import { ProductCard } from "./ProductCard";

interface UnavailableRange {
  size: string;
  startDate: string;
  endDate: string;
  reason?: string;
  type: "booking" | "block";
}

interface ProductDetailClientProps {
  product: Product;
  similar: Product[];
  unavailableRanges: UnavailableRange[];
}

export function ProductDetailClient({
  product,
  similar,
  unavailableRanges,
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted } = useApp();

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState(product.sizes[0]?.size ?? "M");
  const [duration, setDuration] = useState<RentalDuration>(3);
  const [eventDate, setEventDate] = useState(
    getMinSelectableEventDate(product.deliveryLeadDays + 7)
  );
  const [availability, setAvailability] = useState<{
    checking: boolean;
    available: boolean;
    remainingUnits?: number;
    conflictReason?: string;
  }>({ checking: false, available: true });
  const [activeTab, setActiveTab] = useState<"details" | "care" | "delivery" | "terms">(
    "details"
  );

  const rentalPrice = getRentalPrice(product, duration);
  const windowDates = computeRentalWindow(eventDate, duration);
  const saved = isWishlisted(product.id);
  const activeSizeMeta = product.sizes.find((s) => s.size === size);

  useEffect(() => {
    if (!eventDate || !size) return;
    let cancelled = false;
    const check = async () => {
      setAvailability((prev) => ({ ...prev, checking: true }));
      try {
        const res = await fetch(
          `/api/availability?productId=${encodeURIComponent(product.id)}&size=${encodeURIComponent(size)}&eventDate=${encodeURIComponent(eventDate)}&durationDays=${duration}`
        );
        const data = await res.json();
        if (!cancelled) {
          setAvailability({
            checking: false,
            available: Boolean(data.available),
            remainingUnits: data.remainingUnits,
            conflictReason: data.conflictReason,
          });
        }
      } catch {
        if (!cancelled) setAvailability({ checking: false, available: true });
      }
    };
    check();
    return () => {
      cancelled = true;
    };
  }, [product.id, size, eventDate, duration]);

  const handleReserve = () => {
    if (!availability.available) return;
    router.push(
      `/booking?product=${encodeURIComponent(product.slug)}&size=${encodeURIComponent(size)}&date=${encodeURIComponent(eventDate)}&duration=${duration}`
    );
  };

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-24 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.22em] text-[#BFB5A7] py-6">
          <Link href="/collections" className="inline-flex items-center gap-1.5 hover:text-[#C6A36A]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Collection
          </Link>
          <span>/</span>
          <span className="text-[#C6A36A]">{product.category}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Gallery (swipe-friendly horizontal scroll on mobile, stacked thumbs on desktop) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative aspect-[3/4] md:aspect-[4/5] w-full overflow-hidden bg-[#1D1818] border border-[#F6F0E8]/10">
              <Image
                src={product.images[activeImage]}
                alt={`${product.name} — view ${activeImage + 1}`}
                fill
                priority
                sizes="(max-width: 1023px) 100vw, 58vw"
                className="object-cover object-top transition-all duration-700"
              />
              <button
                type="button"
                onClick={() => toggleWishlist(product.id, product.name)}
                aria-label="Toggle wishlist"
                className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-[#100D0D]/75 border border-[#C6A36A]/35 text-[#F6F0E8] hover:text-[#C6A36A] cursor-pointer"
              >
                <Heart
                  className={`h-4 w-4 ${saved ? "fill-[#C6A36A] text-[#C6A36A]" : ""}`}
                />
              </button>
            </div>

            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 sm:grid sm:grid-cols-4">
                {product.images.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(idx)}
                    className={`relative w-20 sm:w-auto shrink-0 aspect-[3/4] overflow-hidden border transition-all cursor-pointer ${
                      activeImage === idx
                        ? "border-[#C6A36A] opacity-100"
                        : "border-[#F6F0E8]/10 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} thumbnail ${idx + 1}`}
                      fill
                      sizes="(max-width: 639px) 80px, 16vw"
                      className="object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Booking Controls & Details */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
            <div className="space-y-2 border-b border-[#C6A36A]/20 pb-6">
              <div className="flex items-center justify-between gap-2 text-[0.62rem] uppercase tracking-[0.26em] text-[#C6A36A]">
                <span>{product.category}</span>
                <span className="text-[#BFB5A7]">{product.sku}</span>
              </div>
              <h1 className="font-editorial text-4xl md:text-5xl font-light leading-[1.06] text-[#F6F0E8]">
                {product.name}
              </h1>
              <p className="text-xs uppercase tracking-[0.2em] text-[#BFB5A7]">
                By {product.designer}
              </p>

              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-4">
                <span className="font-numeral text-[2.4rem] text-[#DEC292]">
                  {formatINR(rentalPrice)}
                </span>
                <span className="text-xs uppercase tracking-[0.18em] text-[#BFB5A7]">
                  / {duration}-Day Rental
                </span>
                <span className="ml-auto text-xs text-[#BFB5A7] line-through">
                  Retail {formatINR(product.retailValue)}
                </span>
              </div>
              <p className="text-xs text-[#BFB5A7]">
                Refundable Security Deposit:{" "}
                <span className="text-[#F6F0E8] font-medium">
                  {formatINR(product.securityDeposit)}
                </span>{" "}
                (returned after atelier inspection)
              </p>
            </div>

            {/* Duration Selector */}
            <div className="space-y-2.5">
              <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
                Rental Duration
              </p>
              <div className="grid grid-cols-3 gap-2.5">
                {([3, 5, 7] as const).map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDuration(days)}
                    className={`border py-3 text-center transition-colors cursor-pointer ${
                      duration === days
                        ? "border-[#C6A36A] bg-[#C6A36A]/15 text-[#F6F0E8]"
                        : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]/50"
                    }`}
                  >
                    <span className="block text-xs font-medium">{days} Days</span>
                    <span className="block text-[0.65rem] text-[#C6A36A] mt-0.5">
                      {formatINR(getRentalPrice(product, days))}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector + Measurements */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
                  Select Size
                </p>
                <span className="inline-flex items-center gap-1 text-[0.65rem] text-[#BFB5A7]">
                  <Ruler className="h-3 w-3 text-[#C6A36A]" />
                  Safe alteration included
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    onClick={() => setSize(s.size)}
                    className={`min-w-12 border px-4 py-2.5 text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                      size === s.size
                        ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D] font-medium"
                        : "border-[#F6F0E8]/20 text-[#F6F0E8] hover:border-[#C6A36A]"
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
              </div>
              {activeSizeMeta && (
                <div className="flex flex-wrap gap-4 text-[0.7rem] text-[#BFB5A7] pt-1">
                  {activeSizeMeta.chest && <span>Chest/Bust: {activeSizeMeta.chest}</span>}
                  {activeSizeMeta.waist && <span>Waist: {activeSizeMeta.waist}</span>}
                  {activeSizeMeta.hip && <span>Hip: {activeSizeMeta.hip}</span>}
                  {activeSizeMeta.length && <span>Length: {activeSizeMeta.length}</span>}
                </div>
              )}
            </div>

            {/* Event Date & Live Availability Check */}
            <div className="space-y-2.5 border border-[#C6A36A]/25 bg-[#181414] p-5">
              <label className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
                <Calendar className="h-3.5 w-3.5" />
                Select Event Date
              </label>
              <input
                type="date"
                min={getMinSelectableEventDate(product.deliveryLeadDays)}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none [color-scheme:dark]"
              />
              <div className="flex items-center justify-between text-[0.7rem] text-[#BFB5A7] pt-1">
                <span>Window: {formatReadableDate(windowDates.rentalStartDate)}</span>
                <span>→ {formatReadableDate(windowDates.rentalEndDate)}</span>
              </div>

              {availability.checking ? (
                <p className="text-xs text-[#C6A36A] pt-1">Checking live calendar...</p>
              ) : availability.available ? (
                <div className="flex items-start gap-2 pt-2 text-xs text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Available in Size {size} ({availability.remainingUnits ?? 1} unit
                    {(availability.remainingUnits ?? 1) > 1 ? "s" : ""} open for your
                    dates)
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-2 pt-2 text-xs text-red-300">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{availability.conflictReason}</span>
                </div>
              )}

              {unavailableRanges.filter(
                (r) => r.size.toLowerCase() === size.toLowerCase() || r.size === "ALL"
              ).length > 0 && (
                <div className="mt-3 border-t border-[#F6F0E8]/10 pt-3">
                  <p className="text-[0.6rem] uppercase tracking-[0.2em] text-[#BFB5A7] mb-1">
                    Existing Reserved Dates (Size {size})
                  </p>
                  {unavailableRanges
                    .filter(
                      (r) =>
                        r.size.toLowerCase() === size.toLowerCase() || r.size === "ALL"
                    )
                    .map((r, i) => (
                      <p key={i} className="text-[0.7rem] text-[#DEC292]/90">
                        • {formatReadableDate(r.startDate)} – {formatReadableDate(r.endDate)}
                      </p>
                    ))}
                </div>
              )}
            </div>

            {/* CTAs */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={handleReserve}
                disabled={!availability.available || availability.checking}
                className="w-full bg-[#C6A36A] py-4 text-[0.72rem] font-medium uppercase tracking-[0.26em] text-[#100D0D] hover:bg-[#DEC292] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {availability.available ? "Reserve This Look" : "Unavailable for Selected Dates"}
              </button>

              <button
                type="button"
                disabled={!availability.available}
                onClick={() =>
                  addToCart({
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    designer: product.designer,
                    image: product.images[0],
                    category: product.category,
                    size,
                    eventDate,
                    durationDays: duration,
                    rentalPrice,
                    securityDeposit: product.securityDeposit,
                  })
                }
                className="w-full border border-[#F6F0E8]/30 py-3.5 text-[0.68rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors disabled:opacity-40 cursor-pointer"
              >
                Add to Rental Bag
              </button>
            </div>

            {/* Editorial Info Tabs */}
            <div className="pt-4">
              <div className="flex border-b border-[#F6F0E8]/15 gap-5 overflow-x-auto no-scrollbar">
                {(["details", "care", "delivery", "terms"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 text-[0.62rem] uppercase tracking-[0.22em] border-b transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === tab
                        ? "border-[#C6A36A] text-[#C6A36A]"
                        : "border-transparent text-[#BFB5A7] hover:text-[#F6F0E8]"
                    }`}
                  >
                    {tab === "details"
                      ? "Story & Fabric"
                      : tab === "care"
                      ? "Care & Hygiene"
                      : tab === "delivery"
                      ? "Delivery / Pickup"
                      : "Rental Terms"}
                  </button>
                ))}
              </div>

              <div className="py-5 text-sm font-light leading-relaxed text-[#CFC6B8] space-y-3">
                {activeTab === "details" && (
                  <>
                    <p>{product.description}</p>
                    <p className="text-[#DEC292]/90 italic">{product.craftNotes}</p>
                    <p className="text-xs">
                      <span className="text-[#F6F0E8] font-medium">Fabric:</span>{" "}
                      {product.fabric}
                    </p>
                    <div>
                      <p className="text-xs text-[#F6F0E8] font-medium mb-1.5">
                        Included in Garment Vault:
                      </p>
                      <ul className="space-y-1 text-xs">
                        {product.includes.map((inc) => (
                          <li key={inc} className="flex items-center gap-2">
                            <Sparkles className="h-3 w-3 text-[#C6A36A]" />
                            {inc}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                )}

                {activeTab === "care" && (
                  <div className="space-y-2.5">
                    <p className="flex items-start gap-2.5">
                      <ShieldCheck className="h-4 w-4 text-[#C6A36A] shrink-0 mt-0.5" />
                      {product.careInstructions}
                    </p>
                    <p className="text-xs text-[#BFB5A7]">
                      Every return undergoes multi-point embroidery inspection,
                      specialist dry cleaning, and odor-neutralizing steam finishing.
                    </p>
                  </div>
                )}

                {activeTab === "delivery" && (
                  <div className="space-y-2.5">
                    <p className="flex items-start gap-2.5">
                      <Truck className="h-4 w-4 text-[#C6A36A] shrink-0 mt-0.5" />
                      Dispatched to arrive the day prior to your event, or available for
                      private showroom fitting &amp; collection by appointment.
                    </p>
                    <p className="text-xs text-[#BFB5A7]">
                      Minimum lead time: {product.deliveryLeadDays} days ahead of your
                      occasion date.
                    </p>
                  </div>
                )}

                {activeTab === "terms" && (
                  <div className="space-y-2 text-xs text-[#BFB5A7]">
                    <p>
                      • Refundable security deposit ({formatINR(product.securityDeposit)})
                      is released within 2–4 business days after return inspection.
                    </p>
                    <p>
                      • Free cancellation or date reschedule up to 10 days before the
                      scheduled rental start date (see full{" "}
                      <Link href="/policies/rental" className="text-[#C6A36A] underline">
                        Rental Policy
                      </Link>
                      ).
                    </p>
                    <p>
                      • Minor normal wear is covered; irreparable damage or missing
                      dupatta/pieces may incur atelier repair deductions.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Similar Outfits */}
        {similar.length > 0 && (
          <section className="mt-24 pt-16 pb-20 lg:pb-0 border-t border-[#C6A36A]/20">
            <p className="eyebrow text-[#C6A36A] mb-2">Styled Pairings</p>
            <h2 className="font-editorial text-3xl md:text-5xl font-light mb-10">
              Similar <span className="italic text-[#DEC292]">Ensembles</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {similar.map((item, idx) => (
                <ProductCard key={item.id} product={item} index={idx} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky Mobile Bottom Booking Bar (safe-area aware, 44px+ touch target) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-[#C6A36A]/30 bg-[#100D0D]/95 px-4 pt-3 backdrop-blur-md safe-pb lg:hidden">
        <div className="min-w-0">
          <p className="truncate font-editorial text-lg leading-tight text-[#F6F0E8]">
            {product.name}
          </p>
          <p className="text-xs text-[#C6A36A]">
            {formatINR(rentalPrice)} <span className="text-[#BFB5A7]">/ {duration}d</span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleReserve}
          disabled={!availability.available || availability.checking}
          className="shrink-0 min-h-[44px] bg-[#C6A36A] px-5 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-[#100D0D] disabled:opacity-45 cursor-pointer"
        >
          {availability.available ? "Reserve" : "Unavailable"}
        </button>
      </div>
    </div>
  );
}
