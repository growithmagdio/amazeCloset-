"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import { CustomFit, ListingMode, Product, RentalDuration, Vendor } from "@/lib/types";
import { hasSizeChart } from "@/lib/custom-fit";
import { CustomFitDialog, CustomFitNote, CustomSizeButton } from "./CustomFitDialog";
import {
  addDays,
  computeRentalWindow,
  formatINR,
  formatReadableDate,
  getMinSelectableEventDate,
  getRentalPrice,
  toIsoDate,
} from "@/lib/format";
import {
  APPAREL_DEPARTMENTS,
  canBuy,
  canRent,
  departmentOf,
  discountPercent,
} from "@/lib/marketplace";
import { useApp } from "@/components/providers/AppProvider";
import { ProductCard } from "./ProductCard";
import { AvailabilityCalendar, UnavailableRange } from "./AvailabilityCalendar";
import { AddToLookbook } from "@/components/lookbook/AddToLookbook";
import { CompleteTheLook } from "./CompleteTheLook";
import { useEventPlan } from "@/lib/event-plan";
import { recordView } from "@/lib/recently-viewed";

interface ProductDetailClientProps {
  product: Product;
  similar: Product[];
  unavailableRanges: UnavailableRange[];
  /** Listing partner */
  vendor?: Vendor;
  moreFromVendor?: Product[];
  vendorsById?: Record<string, Vendor>;
  /** Shop / Department / Sub-category trail */
  crumbs?: { label: string; href: string }[];
  /** Jewellery and accessories suggested for an outfit */
  completeLook?: Product[];
  /** From ?mode=buy */
  initialMode?: ListingMode;
}

export function ProductDetailClient({
  product,
  similar,
  unavailableRanges,
  vendor,
  moreFromVendor = [],
  vendorsById = {},
  crumbs,
  initialMode,
  completeLook = [],
}: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, isWishlisted, showToast } = useApp();
  const { plan, expired: planExpired, setPlan } = useEventPlan();
  /** Set once the customer picks a date or length here, so the saved date never overrides their choice */
  const dateTouched = useRef(false);
  const actionsRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const [actionsVisible, setActionsVisible] = useState(false);

  const rentable = canRent(product);
  const buyable = canBuy(product);
  const isApparel = APPAREL_DEPARTMENTS.includes(departmentOf(product));
  const firstSaleSize = product.sizes.find((s) => (s.saleQty ?? 0) > 0)?.size;
  const [mode, setMode] = useState<ListingMode>(
    initialMode === "BUY" && buyable ? "BUY" : rentable ? "RENT" : "BUY"
  );
  const [quantity, setQuantity] = useState(1);

  const [activeImage, setActiveImage] = useState(0);
  const [size, setSize] = useState(
    (mode === "BUY" ? firstSaleSize : undefined) ?? product.sizes[0]?.size ?? "M"
  );
  const [duration, setDuration] = useState<RentalDuration>(3);
  // "Custom" size: the customer's own measurements, tailored from the closest stocked size
  const [fit, setFit] = useState<CustomFit | null>(null);
  const [fitOpen, setFitOpen] = useState(false);
  const customAllowed = hasSizeChart(product);
  const pickSize = (s: string) => {
    setFit(null);
    setSize(s);
  };
  const saveFit = (f: CustomFit) => {
    setFit(f);
    setSize(f.baseSize);
    setQuantity(1);
    setFitOpen(false);
  };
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
  const productMinDate = getMinSelectableEventDate(product.deliveryLeadDays);

  // Remember that this piece was viewed (Recently viewed on Shop and the bag)
  useEffect(() => {
    recordView(product.id);
  }, [product.id]);

  // Start from the customer's saved event date, unless they already chose one here
  useEffect(() => {
    if (!plan || planExpired || dateTouched.current) return;
    if (plan.eventDate < productMinDate) return;
    const t = setTimeout(() => {
      setEventDate(plan.eventDate);
      setDuration(plan.durationDays);
    }, 0);
    return () => clearTimeout(t);
  }, [plan, planExpired, productMinDate]);

  // The phone bar steps aside while the page's own buttons are on screen
  useEffect(() => {
    const el = actionsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setActionsVisible(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const pickDate = (d: string) => {
    dateTouched.current = true;
    setEventDate(d);
  };
  const pickDuration = (d: RentalDuration) => {
    dateTouched.current = true;
    setDuration(d);
  };
  const usingSavedDate = !!plan && !planExpired && plan.eventDate === eventDate && plan.durationDays === duration;
  const savedTooSoon = !!plan && !planExpired && plan.eventDate < productMinDate;
  const saved = isWishlisted(product.id);
  const activeSizeMeta = product.sizes.find((s) => s.size === size);
  const saleQty = activeSizeMeta?.saleQty ?? 0;
  const discount = discountPercent(product);
  const today = toIsoDate(new Date());
  const dispatchDays = vendor?.dispatchDays ?? 3;
  const deliveryFrom = addDays(today, dispatchDays + 2);
  const deliveryTo = addDays(today, dispatchDays + 6);

  const switchMode = (next: ListingMode) => {
    setMode(next);
    setQuantity(1);
    if (next === "BUY" && saleQty <= 0 && firstSaleSize) setSize(firstSaleSize);
  };

  const addPurchase = (goToBag = false) => {
    if (saleQty <= 0) return;
    addToCart({
      mode: "BUY",
      productId: product.id,
      slug: product.slug,
      name: product.name,
      designer: product.designer,
      image: product.images[0],
      category: product.category,
      size,
      eventDate: "",
      durationDays: 3,
      rentalPrice: 0,
      securityDeposit: 0,
      quantity: Math.min(quantity, saleQty),
      maxQuantity: saleQty,
      purchasePrice: product.purchasePrice,
      vendorName: vendor?.name,
      ...(fit ? { fit } : {}),
    });
    if (goToBag) router.push("/cart");
  };

  useEffect(() => {
    if (mode !== "RENT" || !eventDate || !size) return;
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
        // Never show a piece as available when the check did not run
        if (!cancelled)
          setAvailability({
            checking: false,
            available: false,
            conflictReason: "Availability could not be checked right now. Please try again in a moment.",
          });
      }
    };
    check();
    return () => {
      cancelled = true;
    };
  }, [product.id, size, eventDate, duration, mode]);

  const addRental = () => {
    if (!availability.available || availability.checking) return;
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
      ...(fit ? { fit } : {}),
    });
  };

  const handleReserve = () => {
    if (!availability.available) return;
    router.push(
      `/booking?product=${encodeURIComponent(product.slug)}&size=${encodeURIComponent(size)}&date=${encodeURIComponent(eventDate)}&duration=${duration}${fit ? `&fit=${encodeURIComponent(JSON.stringify(fit))}` : ""}`
    );
  };

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-24 pb-24">
      {fitOpen && (
        <CustomFitDialog open product={product} initial={fit ?? undefined} onClose={() => setFitOpen(false)} onSave={saveFit} />
      )}
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-3 text-[0.65rem] uppercase tracking-[0.22em] text-[#BFB5A7] py-6">
          {crumbs && crumbs.length > 0 ? (
            <>
              {crumbs.map((c, i) => (
                <React.Fragment key={c.href}>
                  {i > 0 && <span>/</span>}
                  <Link href={c.href} className="inline-flex items-center gap-1.5 hover:text-[#C6A36A]">
                    {i === 0 && <ArrowLeft className="h-3.5 w-3.5" />}
                    {c.label}
                  </Link>
                </React.Fragment>
              ))}
              <span>/</span>
              <span className="text-[#C6A36A]">{product.name}</span>
            </>
          ) : (
            <>
              <Link href="/collections" className="inline-flex items-center gap-1.5 hover:text-[#C6A36A]">
                <ArrowLeft className="h-3.5 w-3.5" />
                Collection
              </Link>
              <span>/</span>
              <span className="text-[#C6A36A]">{product.category}</span>
            </>
          )}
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
                By{" "}
                {vendor ? (
                  <Link href={`/designers/${vendor.slug}`} className="text-[#F6F0E8] hover:text-[#C6A36A]">
                    {product.designer}
                  </Link>
                ) : (
                  product.designer
                )}
                {vendor && <span className="text-[#BFB5A7]/70"> · {vendor.city}</span>}
              </p>

              {rentable && buyable && (
                <div className="mt-5 grid grid-cols-2 border border-[#F6F0E8]/15" role="tablist" aria-label="Rent or buy">
                  {(["RENT", "BUY"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="tab"
                      aria-selected={mode === m}
                      onClick={() => switchMode(m)}
                      className={`py-3 text-[0.65rem] uppercase tracking-[0.26em] transition-colors cursor-pointer ${
                        mode === m
                          ? "bg-[#C6A36A] text-[#100D0D] font-medium"
                          : "text-[#BFB5A7] hover:text-[#F6F0E8]"
                      }`}
                    >
                      {m === "RENT" ? "Rent" : "Buy"}
                      <span className="ml-2 font-numeral normal-case tracking-normal opacity-80">
                        {m === "RENT"
                          ? `from ${formatINR(product.rentalPrice3Day)}`
                          : formatINR(product.purchasePrice ?? 0)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {!rentable && buyable && (
                <p className="pt-3 text-[0.62rem] uppercase tracking-[0.24em] text-[#DEC292]">Available to buy</p>
              )}

              {mode === "BUY" ? (
                <>
                  <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-4">
                    <span className="font-numeral text-[2.4rem] text-[#DEC292]">
                      {formatINR(product.purchasePrice ?? 0)}
                    </span>
                    {discount > 0 && (
                      <>
                        <span className="text-xs text-[#BFB5A7] line-through">{formatINR(product.mrp ?? 0)}</span>
                        <span className="text-xs uppercase tracking-[0.18em] text-[#C6A36A]">{discount}% off</span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-[#BFB5A7]">Price for one piece. Yours to keep.</p>
                </>
              ) : (
              <>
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
              </>
              )}
            </div>

            {mode === "BUY" ? (
              <div className="space-y-6">
                {/* Size (purchase stock) */}
                <div className="space-y-2.5">
                  <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">Select Size</p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => {
                      const soldOut = (s.saleQty ?? 0) <= 0;
                      return (
                        <button
                          key={s.size}
                          type="button"
                          disabled={soldOut}
                          onClick={() => {
                            pickSize(s.size);
                            setQuantity(1);
                          }}
                          className={`min-w-12 border px-4 py-2.5 text-xs uppercase tracking-wider transition-colors ${
                            !fit && size === s.size
                              ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D] font-medium cursor-pointer"
                              : soldOut
                              ? "border-[#F6F0E8]/10 text-[#BFB5A7]/40 line-through cursor-not-allowed"
                              : "border-[#F6F0E8]/20 text-[#F6F0E8] hover:border-[#C6A36A] cursor-pointer"
                          }`}
                        >
                          {s.size}
                        </button>
                      );
                    })}
                    {customAllowed && <CustomSizeButton active={!!fit} onClick={() => setFitOpen(true)} className="py-2.5" />}
                  </div>
                  {fit && <CustomFitNote fit={fit} onEdit={() => setFitOpen(true)} />}
                </div>

                {/* Quantity + stock */}
                <div className="flex flex-wrap items-center justify-between gap-4 border border-[#C6A36A]/25 bg-[#181414] p-5">
                  <div className="space-y-2">
                    <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">Quantity</p>
                    <div className="flex items-center border border-[#F6F0E8]/20">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        className="flex h-11 w-11 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] disabled:opacity-30 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-numeral w-10 text-center text-sm" aria-live="polite">{quantity}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((q) => Math.min(saleQty, q + 1))}
                        disabled={quantity >= saleQty}
                        className="flex h-11 w-11 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] disabled:opacity-30 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  {saleQty > 0 ? (
                    <p className="flex items-center gap-2 text-xs text-emerald-300">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      In stock: <span className="font-numeral">{saleQty}</span> left in {size}
                    </p>
                  ) : (
                    <p className="flex items-center gap-2 text-xs text-red-300">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      Sold out in this size
                    </p>
                  )}
                </div>

                {/* Delivery estimate */}
                <div className="flex items-start gap-3 text-xs text-[#BFB5A7]">
                  <Truck className="h-4 w-4 shrink-0 mt-0.5 text-[#C6A36A]" />
                  <p className="leading-relaxed">
                    Ships from {vendor?.city ?? "the partner atelier"} within{" "}
                    <span className="font-numeral text-[#F6F0E8]">{dispatchDays}</span> working days.
                    Estimated delivery{" "}
                    <span className="text-[#F6F0E8]">
                      {formatReadableDate(deliveryFrom)} – {formatReadableDate(deliveryTo)}
                    </span>
                    .
                  </p>
                </div>

                <div className="space-y-3 pt-1">
                  <button
                    type="button"
                    onClick={() => addPurchase(false)}
                    disabled={saleQty <= 0}
                    className="w-full bg-[#C6A36A] py-4 text-[0.72rem] font-medium uppercase tracking-[0.26em] text-[#100D0D] hover:bg-[#DEC292] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {saleQty > 0 ? "Add to Bag" : "Sold Out"}
                  </button>
                  <button
                    type="button"
                    onClick={() => addPurchase(true)}
                    disabled={saleQty <= 0}
                    className="w-full border border-[#F6F0E8]/30 py-3.5 text-[0.68rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors disabled:opacity-40 cursor-pointer"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            ) : (
            <>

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
                    onClick={() => pickDuration(days)}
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
                {isApparel && (
                  <span className="inline-flex items-center gap-1 text-[0.65rem] text-[#BFB5A7]">
                    <Ruler className="h-3 w-3 text-[#C6A36A]" />
                    Safe alteration included
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s.size}
                    type="button"
                    onClick={() => pickSize(s.size)}
                    className={`min-w-12 border px-4 py-2.5 text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                      !fit && size === s.size
                        ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D] font-medium"
                        : "border-[#F6F0E8]/20 text-[#F6F0E8] hover:border-[#C6A36A]"
                    }`}
                  >
                    {s.size}
                  </button>
                ))}
                {customAllowed && <CustomSizeButton active={!!fit} onClick={() => setFitOpen(true)} className="py-2.5" />}
              </div>
              {fit ? (
                <CustomFitNote fit={fit} onEdit={() => setFitOpen(true)} />
              ) : activeSizeMeta && (
                <div className="flex flex-wrap gap-4 text-[0.7rem] text-[#BFB5A7] pt-1">
                  {activeSizeMeta.chest && <span>Chest/Bust: {activeSizeMeta.chest}</span>}
                  {activeSizeMeta.waist && <span>Waist: {activeSizeMeta.waist}</span>}
                  {activeSizeMeta.hip && <span>Hip: {activeSizeMeta.hip}</span>}
                  {activeSizeMeta.length && <span>Length: {activeSizeMeta.length}</span>}
                </div>
              )}
            </div>

            {/* Event Date & Live Availability Check */}
            <div ref={dateRef} className="scroll-mt-32 space-y-2.5 border border-[#C6A36A]/25 bg-[#181414] p-5">
              <label className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
                <Calendar className="h-3.5 w-3.5" />
                Select Event Date
              </label>
              <input
                type="date"
                min={getMinSelectableEventDate(product.deliveryLeadDays)}
                value={eventDate}
                onChange={(e) => pickDate(e.target.value)}
                className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none [color-scheme:dark]"
              />
              <div className="flex items-center justify-between text-[0.7rem] text-[#BFB5A7] pt-1">
                <span>Window: {formatReadableDate(windowDates.rentalStartDate)}</span>
                <span>→ {formatReadableDate(windowDates.rentalEndDate)}</span>
              </div>
              <div className="text-[0.7rem]" data-testid="pdp-date-note">
                {usingSavedDate ? (
                  <p className="text-[#C6A36A]">Using your saved event date. Change it here for this piece only.</p>
                ) : savedTooSoon ? (
                  <p className="text-[#DEC292]">
                    Your saved event date ({formatReadableDate(plan!.eventDate)}) is too soon for this piece; the earliest is {formatReadableDate(productMinDate)}.
                  </p>
                ) : (
                  <p className="text-[#BFB5A7]">
                    {plan && !planExpired
                      ? `Your saved event date is ${formatReadableDate(plan.eventDate)}, ${plan.durationDays} days. `
                      : "Shopping for one occasion? "}
                    <button
                      type="button"
                      onClick={() => {
                        setPlan(eventDate, duration);
                        showToast(`${formatReadableDate(eventDate)}, ${duration} days saved as your event date. It will be used for your other rentals too.`);
                      }}
                      className="text-[#C6A36A] underline-offset-4 hover:underline cursor-pointer"
                    >
                      {plan && !planExpired ? "Use this date instead" : "Save this as my event date"}
                    </button>
                  </p>
                )}
              </div>

              <AvailabilityCalendar
                key={`${size}-${duration}`}
                ranges={unavailableRanges}
                size={size}
                stockQty={activeSizeMeta?.stockQty ?? 0}
                duration={duration}
                minDate={getMinSelectableEventDate(product.deliveryLeadDays)}
                selected={eventDate}
                onSelect={pickDate}
              />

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
                {availability.available ? "Checkout This Look" : "Unavailable for Selected Dates"}
              </button>

              <button
                type="button"
                disabled={!availability.available}
                onClick={addRental}
                className="w-full border border-[#F6F0E8]/30 py-3.5 text-[0.68rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors disabled:opacity-40 cursor-pointer"
              >
                Add to Rental Bag
              </button>
            </div>
            </>
            )}

            <div ref={actionsRef} className="-mt-2 border-b border-[#F6F0E8]/10 pb-1">
              <AddToLookbook
                product={product}
                vendor={vendor}
                mode={mode}
                size={size}
                eventDate={mode === "RENT" ? eventDate : undefined}
                durationDays={duration}
              />
            </div>

            {vendor && (
              <Link
                href={`/designers/${vendor.slug}`}
                className="group flex items-center gap-4 border border-[#F6F0E8]/12 p-4 transition-colors hover:border-[#C6A36A]/50"
              >
                <Store className="h-5 w-5 shrink-0 text-[#C6A36A]" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[0.6rem] uppercase tracking-[0.22em] text-[#BFB5A7]">Listed by</span>
                  <span className="block truncate font-editorial text-xl text-[#F6F0E8] group-hover:text-[#DEC292]">
                    {vendor.name}
                  </span>
                  <span className="block text-[0.68rem] text-[#BFB5A7]">
                    {vendor.businessType} · {vendor.city}
                  </span>
                </span>
                <span className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">View all</span>
              </Link>
            )}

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
                      ? isApparel
                        ? "Story & Fabric"
                        : "Story & Details"
                      : tab === "care"
                      ? "Care & Hygiene"
                      : tab === "delivery"
                      ? mode === "BUY"
                        ? "Delivery"
                        : "Delivery / Pickup"
                      : mode === "BUY"
                      ? "Returns"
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
                      <span className="text-[#F6F0E8] font-medium">
                        {isApparel ? "Fabric:" : "Materials:"}
                      </span>{" "}
                      {product.fabric}
                    </p>
                    {product.specifications && product.specifications.length > 0 && (
                      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 border-y border-[#F6F0E8]/10 py-3 text-xs">
                        {product.specifications.map((spec) => (
                          <React.Fragment key={spec.label}>
                            <dt className="text-[#BFB5A7]">{spec.label}</dt>
                            <dd className="text-[#F6F0E8]">{spec.value}</dd>
                          </React.Fragment>
                        ))}
                        <dt className="text-[#BFB5A7]">Colour</dt>
                        <dd className="text-[#F6F0E8]">{product.color}</dd>
                        <dt className="text-[#BFB5A7]">SKU</dt>
                        <dd className="font-numeral text-[#F6F0E8]">{product.sku}</dd>
                      </dl>
                    )}
                    <div>
                      <p className="text-xs text-[#F6F0E8] font-medium mb-1.5">
                        {isApparel ? "Included in Garment Vault:" : "Included:"}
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

                {activeTab === "delivery" && mode === "BUY" && (
                  <div className="space-y-2.5">
                    <p className="flex items-start gap-2.5">
                      <Truck className="h-4 w-4 text-[#C6A36A] shrink-0 mt-0.5" />
                      Packed and shipped by {vendor?.name ?? "the listing partner"} from{" "}
                      {vendor?.city ?? "their atelier"} within {dispatchDays} working days of your order.
                    </p>
                    <p className="text-xs text-[#BFB5A7]">
                      Delivery times and charges are confirmed at checkout for your pincode.
                    </p>
                  </div>
                )}

                {activeTab === "delivery" && mode === "RENT" && (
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

                {activeTab === "terms" && mode === "BUY" && (
                  <div className="space-y-2 text-xs text-[#BFB5A7]">
                    <p>• {vendor?.returnPolicy ?? "Returns are handled by the listing partner."}</p>
                    <p>
                      • Purchases are sold by the listing partner through AmazeCloset. See our{" "}
                      <Link href="/policies/terms" className="text-[#C6A36A] underline">
                        Terms
                      </Link>
                      .
                    </p>
                  </div>
                )}

                {activeTab === "terms" && mode === "RENT" && (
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

        {isApparel && completeLook.length > 0 && (
          <CompleteTheLook outfit={product} outfitVendor={vendor} pieces={completeLook} vendorsById={vendorsById} mode={mode} size={size} eventDate={eventDate} durationDays={duration} />
        )}

        {/* Similar Outfits */}
        {similar.length > 0 && (
          <section className="mt-24 pt-16 pb-20 lg:pb-0 border-t border-[#C6A36A]/20">
            <p className="eyebrow text-[#C6A36A] mb-2">Styled Pairings</p>
            <h2 className="font-editorial text-3xl md:text-5xl font-light mb-10">
              Similar <span className="italic text-[#DEC292]">Ensembles</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {similar.map((item, idx) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  index={idx}
                  vendor={!isApparel && item.vendorId ? vendorsById[item.vendorId] : undefined}
                />
              ))}
            </div>
          </section>
        )}

        {vendor && moreFromVendor.length > 0 && (
          <section className="pt-16 pb-20 lg:pb-0 border-t border-[#C6A36A]/20">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-[#C6A36A] mb-2">Designer Collection</p>
                <h2 className="font-editorial text-3xl md:text-5xl font-light">
                  More from <span className="italic text-[#DEC292]">{vendor.name}</span>
                </h2>
              </div>
              <Link
                href={`/designers/${vendor.slug}`}
                className="text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:text-[#DEC292]"
              >
                View the collection
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
              {moreFromVendor.map((item, idx) => (
                <ProductCard key={item.id} product={item} index={idx} vendor={isApparel ? undefined : vendor} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky phone bar: price + Add to Bag; steps aside while the page's own buttons are on screen */}
      <div
        data-testid="pdp-sticky-bar"
        aria-hidden={actionsVisible}
        className={`fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t border-[#C6A36A]/30 bg-[#100D0D]/95 px-4 pt-3 backdrop-blur-md safe-pb transition-transform duration-300 lg:hidden ${
          actionsVisible ? "pointer-events-none translate-y-full" : "translate-y-0"
        }`}
      >
        <div className="min-w-0">
          <p className="truncate font-editorial text-lg leading-tight text-[#F6F0E8]">{product.name}</p>
          {mode === "BUY" ? (
            <p className="text-xs text-[#C6A36A]">
              {formatINR((product.purchasePrice ?? 0) * quantity)}
              {quantity > 1 && <span className="text-[#BFB5A7]"> · {quantity} pcs</span>}
              {size && <span className="text-[#BFB5A7]"> · Size {size}</span>}
            </p>
          ) : (
            <p className="text-xs text-[#C6A36A]">
              {formatINR(rentalPrice)} <span className="text-[#BFB5A7]">/ {duration} days · {formatReadableDate(eventDate)}</span>
              <span className="block text-[0.65rem] text-[#BFB5A7]">+ {formatINR(product.securityDeposit)} refundable deposit</span>
            </p>
          )}
        </div>
        {mode === "BUY" ? (
          <button
            type="button"
            tabIndex={actionsVisible ? -1 : 0}
            onClick={() => addPurchase(false)}
            disabled={saleQty <= 0}
            className="shrink-0 min-h-[44px] bg-[#C6A36A] px-5 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-[#100D0D] disabled:opacity-45 cursor-pointer"
          >
            {saleQty > 0 ? "Add to Bag" : "Sold Out"}
          </button>
        ) : availability.available && !availability.checking ? (
          <button
            type="button"
            tabIndex={actionsVisible ? -1 : 0}
            onClick={addRental}
            className="shrink-0 min-h-[44px] bg-[#C6A36A] px-5 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-[#100D0D] cursor-pointer"
          >
            Add to Bag
          </button>
        ) : (
          <button
            type="button"
            tabIndex={actionsVisible ? -1 : 0}
            onClick={() => dateRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="shrink-0 min-h-[44px] border border-[#C6A36A] px-5 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-[#C6A36A] cursor-pointer"
          >
            {availability.checking ? "Checking…" : "Change date"}
          </button>
        )}
      </div>
    </div>
  );
}
