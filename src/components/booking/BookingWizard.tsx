"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { fitSummary } from "@/lib/custom-fit";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Booking, CustomFit, Product, RentalDuration } from "@/lib/types";
import { CITIES, OCCASIONS } from "@/lib/constants";
import {
  computeRentalWindow,
  formatINR,
  formatReadableDate,
  getMinSelectableEventDate,
  getRentalPrice,
} from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";

const STEP_LABELS = [
  "Outfit",
  "Dates",
  "Size & Fit",
  "Guest Details",
  "Review",
  "Received",
];

interface BookingWizardProps {
  products: Product[];
  initialSlug?: string;
  initialSize?: string;
  initialDate?: string;
  initialDuration?: number;
  /** JSON of the customer's custom measurements from the product page */
  initialFit?: string;
}

export function BookingWizard({
  products,
  initialSlug,
  initialSize,
  initialDate,
  initialFit,
  initialDuration,
}: BookingWizardProps) {
  const { account, clearCart, showToast } = useApp();
  const router = useRouter();

  const initialProduct =
    products.find((p) => p.slug === initialSlug) ?? products[0];

  // Coming from a product page, the outfit, dates and size are already chosen,
  // so the wizard starts at Guest Details and the first three steps are not shown.
  const prefilled = Boolean(initialSlug && initialSize && initialDate && products.some((p) => p.slug === initialSlug));
  const FIRST_STEP = prefilled ? 3 : 0;
  const parsedFit = (() => {
    try {
      return initialFit ? (JSON.parse(initialFit) as CustomFit) : undefined;
    } catch {
      return undefined;
    }
  })();
  const [step, setStep] = useState(FIRST_STEP);
  const [productId, setProductId] = useState(initialProduct?.id ?? "");
  const [size, setSize] = useState(
    initialSize || initialProduct?.sizes[0]?.size || "M"
  );
  const [durationDays, setDurationDays] = useState<RentalDuration>(
    initialDuration === 5 ? 5 : initialDuration === 7 ? 7 : 3
  );
  const [eventDate, setEventDate] = useState(
    initialDate || getMinSelectableEventDate(10)
  );
  const [occasion, setOccasion] = useState("Wedding");

  const [availability, setAvailability] = useState<{
    checking: boolean;
    available: boolean;
    remainingUnits?: number;
    conflictReason?: string;
  }>({ checking: false, available: true });

  const [measurements, setMeasurements] = useState({
    bustOrChest: parsedFit?.bustOrChest ?? account.measurements?.bustOrChest ?? "",
    waist: parsedFit?.waist ?? account.measurements?.waist ?? "",
    hip: parsedFit?.hip ?? account.measurements?.hip ?? "",
    garmentLength: parsedFit?.garmentLength ?? account.measurements?.garmentLength ?? "",
    heelHeight: account.measurements?.heelHeight ?? "",
    notes: parsedFit?.notes ?? account.measurements?.notes ?? "",
  });

  const [customerName, setCustomerName] = useState(account.name ?? "");
  const [customerEmail, setCustomerEmail] = useState(account.email ?? "");
  const [customerPhone, setCustomerPhone] = useState(account.phone ?? "");
  const [city, setCity] = useState(account.city || "Mumbai");
  const [deliveryMethod, setDeliveryMethod] = useState<"DOORSTEP" | "SHOWROOM_PICKUP">(
    "DOORSTEP"
  );
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "RAZORPAY_DEMO" | "UPI_DEMO" | "CARD_DEMO" | "PAY_AT_SHOWROOM"
  >("RAZORPAY_DEMO");
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [notes, setNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const selectedProduct = products.find((p) => p.id === productId) ?? products[0];
  const rentalAmount = selectedProduct
    ? getRentalPrice(selectedProduct, durationDays)
    : 0;
  const securityDeposit = selectedProduct?.securityDeposit ?? 0;
  const totalAmount = rentalAmount + securityDeposit;
  const windowDates = computeRentalWindow(eventDate, durationDays);

  // Sync size when outfit changes
  useEffect(() => {
    if (
      selectedProduct &&
      !selectedProduct.sizes.some((s) => s.size === size)
    ) {
      setSize(selectedProduct.sizes[0]?.size ?? "M");
    }
  }, [selectedProduct, size]);

  // Real-time availability conflict check
  useEffect(() => {
    if (!productId || !size || !eventDate) return;
    let cancelled = false;
    const verify = async () => {
      setAvailability((p) => ({ ...p, checking: true }));
      try {
        const res = await fetch(
          `/api/availability?productId=${encodeURIComponent(productId)}&size=${encodeURIComponent(size)}&eventDate=${encodeURIComponent(eventDate)}&durationDays=${durationDays}`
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
        if (!cancelled) setAvailability({ checking: false, available: false });
      }
    };
    verify();
    return () => {
      cancelled = true;
    };
  }, [productId, size, eventDate, durationDays]);

  const handleConfirmBooking = async () => {
    setSubmitError("");
    if (!agreedTerms) {
      setSubmitError("Please acknowledge the rental policy & deposit terms.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct.id,
          customerName,
          customerEmail,
          customerPhone,
          size,
          eventDate,
          durationDays,
          deliveryMethod,
          deliveryAddress: deliveryMethod === "DOORSTEP" ? deliveryAddress : undefined,
          city,
          occasion,
          paymentMethod,
          measurements,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? "Could not complete reservation.");
        return;
      }
      setConfirmedBooking(data.booking);
      clearCart();
      setStep(5);
      showToast(`Request ${data.booking.bookingRef} received. Payment pending.`);
    } catch {
      setSubmitError("Network error while creating reservation.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!selectedProduct) {
    return (
      <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] flex items-center justify-center">
        No outfits available to book right now.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <header className="mb-10 pb-8 border-b border-[#C6A36A]/20">
          <p className="eyebrow text-[#C6A36A] mb-2">Reservation Atelier</p>
          <h1 className="font-editorial text-4xl md:text-6xl font-light">
            Reserve Your <span className="italic text-[#DEC292]">Look</span>
          </h1>
          <p className="mt-3 text-xs md:text-sm text-[#BFB5A7] font-light">
            Live calendar conflict prevention, transparent refundable deposit, and
            non-destructive custom alteration support.
          </p>
        </header>

        {/* Step Indicator */}
        <div className="mb-12 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar pb-2">
          {STEP_LABELS.map((label, idx) => {
            if (idx < FIRST_STEP) return null;
            const done = step > idx;
            const active = step === idx;
            return (
              <div key={label} className="flex items-center gap-3 shrink-0">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-[0.65rem] ${
                    done
                      ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]"
                      : active
                      ? "border-[#C6A36A] text-[#C6A36A]"
                      : "border-[#F6F0E8]/20 text-[#BFB5A7]"
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx + 1 - FIRST_STEP}
                </div>
                <span
                  className={`text-[0.62rem] uppercase tracking-[0.2em] ${
                    active ? "text-[#C6A36A]" : "text-[#BFB5A7]"
                  }`}
                >
                  {label}
                </span>
                {idx < STEP_LABELS.length - 1 && (
                  <span className="hidden sm:block h-px w-8 md:w-14 bg-[#F6F0E8]/15" />
                )}
              </div>
            );
          })}
        </div>

        {step === 5 && confirmedBooking ? (
          <div className="mx-auto max-w-2xl border border-[#C6A36A]/45 bg-[#181414] p-8 md:p-12 text-center space-y-6">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A36A] bg-[#C6A36A]/15 text-[#C6A36A]">
              <Sparkles className="h-7 w-7" />
            </div>
            <p className="eyebrow text-[#C6A36A]">Reservation Request Received</p>
            <h2 className="font-editorial text-4xl md:text-5xl font-light text-[#F6F0E8]">
              Your Masterpiece Awaits
            </h2>
            <p className="text-sm text-[#BFB5A7] font-light">
              Booking Reference:{" "}
              <span className="text-[#C6A36A] font-medium tracking-wider">
                {confirmedBooking.bookingRef}
              </span>
            </p>

            <div className="border-y border-[#F6F0E8]/12 py-6 text-left grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[#BFB5A7] uppercase tracking-[0.18em]">Outfit</p>
                <p className="text-[#F6F0E8] mt-1 font-editorial text-xl">
                  {confirmedBooking.productName}
                </p>
              </div>
              <div>
                <p className="text-[#BFB5A7] uppercase tracking-[0.18em]">Event Date</p>
                <p className="text-[#F6F0E8] mt-1">
                  {formatReadableDate(confirmedBooking.eventDate)} (Size{" "}
                  {confirmedBooking.size})
                </p>
              </div>
              <div>
                <p className="text-[#BFB5A7] uppercase tracking-[0.18em]">Rental Window</p>
                <p className="text-[#F6F0E8] mt-1">
                  {formatReadableDate(confirmedBooking.rentalStartDate)} →{" "}
                  {formatReadableDate(confirmedBooking.rentalEndDate)}
                </p>
              </div>
              <div>
                <p className="text-[#BFB5A7] uppercase tracking-[0.18em]">Total Due</p>
                <p className="text-[#C6A36A] mt-1 font-medium">
                  {formatINR(confirmedBooking.totalAmount)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 border border-[#C6A36A]/40 bg-[#100D0D] p-4 text-left">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-[#C6A36A]" />
              <div className="space-y-1">
                <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                  Payment Pending – Gateway Not Connected
                </p>
                <p className="text-xs font-light leading-relaxed text-[#BFB5A7]">
                  No payment has been taken. Your dates are held while our concierge
                  contacts you to complete payment.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <Link
                href="/bookings"
                className="bg-[#C6A36A] px-7 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#DEC292]"
              >
                View My Bookings
              </Link>
              <Link
                href="/collections"
                className="border border-[#F6F0E8]/25 px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.22em] text-[#F6F0E8] hover:border-[#C6A36A]"
              >
                Continue Browsing
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Main Step Column */}
            <div className="lg:col-span-8 border border-[#F6F0E8]/12 bg-[#161212] p-6 md:p-10 space-y-8">
              {/* Step 0: Select Outfit */}
              {step === 0 && (
                <div className="space-y-6">
                  <div>
                    <p className="eyebrow text-[#C6A36A]">Step 1</p>
                    <h2 className="font-editorial text-3xl mt-1">Select Your Outfit</h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[520px] overflow-y-auto pr-2">
                    {products.map((p) => {
                      const active = p.id === productId;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setProductId(p.id)}
                          className={`flex gap-4 border p-3 text-left transition-all cursor-pointer ${
                            active
                              ? "border-[#C6A36A] bg-[#C6A36A]/10"
                              : "border-[#F6F0E8]/12 hover:border-[#C6A36A]/50"
                          }`}
                        >
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-24 w-16 object-cover object-top shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                              {p.category}
                            </p>
                            <p className="font-editorial text-lg leading-snug text-[#F6F0E8] truncate">
                              {p.name}
                            </p>
                            <p className="text-xs text-[#BFB5A7] mt-1">
                              {formatINR(p.rentalPrice3Day)} / 3 days
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 1: Event Date, Availability & Duration */}
              {step === 1 && (
                <div className="space-y-6">
                  <div>
                    <p className="eyebrow text-[#C6A36A]">Steps 2–4</p>
                    <h2 className="font-editorial text-3xl mt-1">
                      Event Date, Availability &amp; Duration
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                        <Calendar className="h-3.5 w-3.5" /> Event Date
                      </label>
                      <input
                        type="date"
                        min={getMinSelectableEventDate(selectedProduct.deliveryLeadDays)}
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] [color-scheme:dark] focus:border-[#C6A36A] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A] block">
                        Occasion
                      </label>
                      <select
                        value={occasion}
                        onChange={(e) => setOccasion(e.target.value)}
                        className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                      >
                        {OCCASIONS.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                      Select Rental Duration
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                      {([3, 5, 7] as const).map((days) => (
                        <button
                          key={days}
                          type="button"
                          onClick={() => setDurationDays(days)}
                          className={`border p-4 text-center cursor-pointer transition-colors ${
                            durationDays === days
                              ? "border-[#C6A36A] bg-[#C6A36A]/15 text-[#F6F0E8]"
                              : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]/50"
                          }`}
                        >
                          <p className="text-sm font-medium">{days} Days</p>
                          <p className="text-xs text-[#C6A36A] mt-1">
                            {formatINR(getRentalPrice(selectedProduct, days))}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                      Select Size (to check live calendar)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {selectedProduct.sizes.map((s) => (
                        <button
                          key={s.size}
                          type="button"
                          onClick={() => setSize(s.size)}
                          className={`border px-4 py-2 text-xs uppercase cursor-pointer ${
                            size === s.size
                              ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D] font-medium"
                              : "border-[#F6F0E8]/20 text-[#F6F0E8]"
                          }`}
                        >
                          {s.size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    className={`border p-4 text-xs flex items-start gap-2.5 ${
                      availability.available
                        ? "border-emerald-400/35 bg-emerald-950/25 text-emerald-200"
                        : "border-red-400/40 bg-red-950/30 text-red-200"
                    }`}
                  >
                    {availability.available ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    )}
                    <div>
                      {availability.checking ? (
                        <span>Checking calendar conflicts...</span>
                      ) : availability.available ? (
                        <span>
                          Available in Size {size} from{" "}
                          {formatReadableDate(windowDates.rentalStartDate)} to{" "}
                          {formatReadableDate(windowDates.rentalEndDate)} (
                          {availability.remainingUnits ?? 1} unit open). Not held until you send the request.
                        </span>
                      ) : (
                        <span>{availability.conflictReason}</span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Measurements */}
              {step === 2 && (
                <div className="space-y-6">
                  <div>
                    <p className="eyebrow text-[#C6A36A]">Steps 5–6</p>
                    <h2 className="font-editorial text-3xl mt-1">
                      Size &amp; Optional Measurements
                    </h2>
                    <p className="text-xs text-[#BFB5A7] mt-1 font-light">
                      Leave fields blank if you prefer standard Size {size} measurements.
                      All atelier adjustments are temporary and fabric-safe.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { key: "bustOrChest", label: "Bust / Chest (inches)" },
                      { key: "waist", label: "Waist (inches)" },
                      { key: "hip", label: "Hip (inches)" },
                      { key: "garmentLength", label: "Preferred Length (inches)" },
                      { key: "heelHeight", label: "Heel Height (if applicable)" },
                    ].map((f) => (
                      <div key={f.key} className="space-y-1.5">
                        <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7]">
                          {f.label}
                        </label>
                        <input
                          type="text"
                          value={measurements[f.key as keyof typeof measurements]}
                          onChange={(e) =>
                            setMeasurements((prev) => ({
                              ...prev,
                              [f.key]: e.target.value,
                            }))
                          }
                          placeholder="e.g. 34"
                          className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7]">
                      Fitting / Styling Notes
                    </label>
                    <textarea
                      rows={3}
                      value={measurements.notes}
                      onChange={(e) =>
                        setMeasurements((prev) => ({ ...prev, notes: e.target.value }))
                      }
                      placeholder="Any blouse neckline, sleeve, or draping preference..."
                      className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Customer Info & Delivery */}
              {step === 3 && (
                <div className="space-y-6">
                  <div>
                    <p className="eyebrow text-[#C6A36A]">{prefilled ? "Step 1" : "Step 7"}</p>
                    <h2 className="font-editorial text-3xl mt-1">
                      Client Details &amp; Delivery
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your full name"
                        className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                        City *
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                      >
                        {CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    {(["DOORSTEP", "SHOWROOM_PICKUP"] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setDeliveryMethod(mode)}
                        className={`border p-4 text-left cursor-pointer ${
                          deliveryMethod === mode
                            ? "border-[#C6A36A] bg-[#C6A36A]/12"
                            : "border-[#F6F0E8]/15"
                        }`}
                      >
                        <p className="text-xs uppercase tracking-[0.2em] text-[#F6F0E8]">
                          {mode === "DOORSTEP" ? "Doorstep Delivery" : "Showroom Fitting & Pickup"}
                        </p>
                        <p className="text-[0.7rem] text-[#BFB5A7] mt-1 font-light">
                          {mode === "DOORSTEP"
                            ? "Dispatched in archival garment vault prior to event."
                            : "Private fitting & collection by appointment."}
                        </p>
                      </button>
                    ))}
                  </div>

                  {deliveryMethod === "DOORSTEP" && (
                    <div className="space-y-1.5">
                      <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7]">
                        Delivery Address
                      </label>
                      <textarea
                        rows={2}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="Street, apartment, landmark, pincode"
                        className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7]">
                      Special Requests
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Optional note for our concierge team"
                      className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Step 4: Review & Payment */}
              {step === 4 && (
                <div className="space-y-6">
                  <div>
                    <p className="eyebrow text-[#C6A36A]">{prefilled ? "Step 2" : "Steps 8–9"}</p>
                    <h2 className="font-editorial text-3xl mt-1">
                      Review Charges &amp; Payment
                    </h2>
                  </div>

                  <div className="border border-[#C6A36A]/30 bg-[#100D0D] p-5 space-y-2.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#BFB5A7]">
                        {selectedProduct.name} ({durationDays} Days, Size {size})
                      </span>
                      <span className="text-[#F6F0E8]">{formatINR(rentalAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#BFB5A7]">Refundable Security Deposit</span>
                      <span className="text-[#F6F0E8]">{formatINR(securityDeposit)}</span>
                    </div>
                    <div className="flex justify-between border-t border-[#F6F0E8]/12 pt-3 text-base">
                      <span className="font-editorial text-xl">Total Payable</span>
                      <span className="text-[#C6A36A] font-medium">
                        {formatINR(totalAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                      <CreditCard className="h-3.5 w-3.5" />
                      Preferred Payment Method
                    </p>
                    <p className="text-[0.7rem] text-[#BFB5A7] font-light">
                      Payment Pending – Gateway Not Connected. Your preference is
                      recorded with the request; no money is taken online yet.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      {[
                        { id: "RAZORPAY_DEMO", label: "Razorpay (Not Connected)" },
                        { id: "UPI_DEMO", label: "UPI (Not Connected)" },
                        { id: "CARD_DEMO", label: "Credit / Debit Card (Not Connected)" },
                        { id: "PAY_AT_SHOWROOM", label: "Pay at Showroom Fitting" },
                      ].map((pm) => (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() =>
                            setPaymentMethod(pm.id as typeof paymentMethod)
                          }
                          className={`border px-4 py-3 text-left text-xs uppercase tracking-[0.16em] cursor-pointer ${
                            paymentMethod === pm.id
                              ? "border-[#C6A36A] bg-[#C6A36A]/15 text-[#F6F0E8]"
                              : "border-[#F6F0E8]/15 text-[#BFB5A7]"
                          }`}
                        >
                          {pm.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="flex items-start gap-3 text-xs text-[#BFB5A7] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={agreedTerms}
                      onChange={(e) => setAgreedTerms(e.target.checked)}
                      className="mt-0.5 accent-[#C6A36A]"
                    />
                    <span>
                      I acknowledge the{" "}
                      <Link href="/policies/rental" className="text-[#C6A36A] underline">
                        Rental Policy
                      </Link>
                      , cancellation window, and refundable security deposit inspection
                      terms.
                    </span>
                  </label>

                  {submitError && (
                    <div className="border border-red-400/40 bg-red-950/30 p-3.5 text-xs text-red-200 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      {submitError}
                    </div>
                  )}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="flex items-center justify-between pt-6 border-t border-[#F6F0E8]/10">
                <button
                  type="button"
                  onClick={() => {
                    if (step === FIRST_STEP && prefilled) return router.push(`/products/${selectedProduct.slug}`);
                    setStep((s) => Math.max(FIRST_STEP, s - 1));
                  }}
                  disabled={step === FIRST_STEP && !prefilled}
                  className="inline-flex items-center gap-2 border border-[#F6F0E8]/20 px-5 py-3 text-[0.65rem] uppercase tracking-[0.2em] text-[#F6F0E8] disabled:opacity-30 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 1 && !availability.available) {
                        showToast("Please pick an open date or size before continuing.", "error");
                        return;
                      }
                      if (
                        step === 3 &&
                        (!customerName.trim() || !customerEmail.includes("@") || customerPhone.length < 8)
                      ) {
                        showToast("Please complete your name, email, and phone number.", "error");
                        return;
                      }
                      setStep((s) => s + 1);
                    }}
                    className="inline-flex items-center gap-2 bg-[#C6A36A] px-7 py-3 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#DEC292] cursor-pointer"
                  >
                    Continue
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleConfirmBooking}
                    disabled={submitting || !availability.available}
                    className="inline-flex items-center gap-2 bg-[#C6A36A] px-8 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#DEC292] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Sending..." : "Request Reservation"}
                    <Check className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Sticky Order Summary */}
            <aside className="lg:col-span-4">
              <div className="lg:sticky lg:top-24 border border-[#C6A36A]/25 bg-[#161212] p-6 space-y-5">
                <p className="eyebrow text-[#C6A36A]">Booking Summary</p>
                <div className="flex gap-4">
                  <img
                    src={selectedProduct.images[0]}
                    alt={selectedProduct.name}
                    className="h-28 w-20 object-cover object-top shrink-0"
                  />
                  <div className="space-y-1">
                    <p className="text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                      {selectedProduct.category}
                    </p>
                    <p className="font-editorial text-xl leading-snug text-[#F6F0E8]">
                      {selectedProduct.name}
                    </p>
                    <p className="text-xs text-[#BFB5A7]">
                      {parsedFit ? `Custom fit (from ${size})` : `Size ${size}`} • {durationDays} Days
                    </p>
                    <p className="text-xs text-[#BFB5A7]">
                      {formatReadableDate(eventDate)}
                    </p>
                    {prefilled && (
                      <Link
                        href={`/products/${selectedProduct.slug}`}
                        className="inline-block pt-1 text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A] underline underline-offset-4 hover:text-[#DEC292]"
                        data-testid="change-selection"
                      >
                        Change outfit, dates or size
                      </Link>
                    )}
                  </div>
                </div>
                {parsedFit && (
                  <p className="text-[0.7rem] text-[#DEC292]" data-testid="wizard-fit">
                    Your measurements: {fitSummary(parsedFit)}
                  </p>
                )}

                <div className="space-y-2 border-t border-[#F6F0E8]/10 pt-4 text-xs">
                  <div className="flex justify-between text-[#BFB5A7]">
                    <span>Rental Charge</span>
                    <span className="text-[#F6F0E8]">{formatINR(rentalAmount)}</span>
                  </div>
                  <div className="flex justify-between text-[#BFB5A7]">
                    <span>Refundable Deposit</span>
                    <span className="text-[#F6F0E8]">{formatINR(securityDeposit)}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#F6F0E8]/10 pt-3 text-sm font-medium">
                    <span>Estimated Total</span>
                    <span className="text-[#C6A36A]">{formatINR(totalAmount)}</span>
                  </div>
                </div>

                <p className="flex items-start gap-2 text-[0.68rem] text-[#BFB5A7] leading-relaxed">
                  <ShieldCheck className="h-4 w-4 text-[#C6A36A] shrink-0 mt-0.5" />
                  Includes professional dry cleaning, steaming, and non-destructive
                  fit refinement.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
