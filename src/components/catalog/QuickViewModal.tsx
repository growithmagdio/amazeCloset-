"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, ShieldCheck, X } from "lucide-react";
import { CustomFit, ListingMode, Product } from "@/lib/types";
import { hasSizeChart } from "@/lib/custom-fit";
import { CustomFitDialog, CustomFitNote, CustomSizeButton } from "./CustomFitDialog";
import { canBuy, canRent, discountPercent } from "@/lib/marketplace";
import {
  formatINR,
  formatReadableDate,
  getMinSelectableEventDate,
  getRentalPrice,
} from "@/lib/format";
import { useEventPlan } from "@/lib/event-plan";
import { useApp } from "@/components/providers/AppProvider";
import { AddToLookbook } from "@/components/lookbook/AddToLookbook";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [fit, setFit] = useState<CustomFit | null>(null);
  const [fitOpen, setFitOpen] = useState(false);
  const { addToCart, toggleWishlist, isWishlisted } = useApp();
  const { plan, expired } = useEventPlan();

  const [modePick, setModePick] = useState<{
    id: string;
    mode: ListingMode;
  } | null>(null);

  const rentable = product ? canRent(product) : true;
  const buyable = product ? canBuy(product) : false;
  const mode: ListingMode =
    product && modePick?.id === product.id
      ? modePick.mode
      : rentable
        ? "RENT"
        : "BUY";
  const sizeOptions = product
    ? product.sizes.filter((s) =>
        mode === "BUY" ? (s.saleQty ?? 0) > 0 : true,
      )
    : [];
  const size =
    sizeOptions.find((s) => s.size === selectedSize)?.size ||
    sizeOptions[0]?.size ||
    product?.sizes[0]?.size ||
    "M";
  const discount = product ? discountPercent(product) : 0;

  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-8">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#100D0D]/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative grid w-full max-w-4xl grid-cols-1 md:grid-cols-2 md:grid-rows-[minmax(0,1fr)] overflow-y-auto overscroll-contain md:overflow-hidden bg-[#F6F0E8] text-[#100D0D] border border-[#C6A36A]/40 shadow-2xl max-h-[calc(100dvh-2rem)] md:max-h-[min(88dvh,720px)]"
            data-lenis-prevent
            data-testid="quick-view"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center bg-[#100D0D]/85 text-[#F6F0E8] hover:bg-[#431A28] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="h-[42dvh] w-full bg-[#242020] overflow-hidden md:h-full md:min-h-0">
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="flex flex-col md:min-h-0">
              <div
                className="flex-1 p-6 md:p-8 lg:px-10 md:overflow-y-auto overscroll-contain"
                data-lenis-prevent
              >
                <div className="space-y-4">
                  <p className="eyebrow text-[#431A28]">{product.category}</p>
                  <h2 className="font-editorial text-3xl md:text-4xl leading-tight text-[#100D0D]">
                    {product.name}
                  </h2>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#635B55]">
                    {product.designer}
                  </p>

                  {rentable && buyable && (
                    <div
                      className="grid grid-cols-2 border border-[#100D0D]/20"
                      role="tablist"
                      aria-label="Rent or buy"
                    >
                      {(["RENT", "BUY"] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          role="tab"
                          aria-selected={mode === m}
                          onClick={() =>
                            setModePick({ id: product.id, mode: m })
                          }
                          className={`py-2.5 text-[0.62rem] uppercase tracking-[0.24em] transition-colors cursor-pointer ${
                            mode === m
                              ? "bg-[#100D0D] text-[#F6F0E8]"
                              : "text-[#100D0D] hover:bg-[#100D0D]/5"
                          }`}
                        >
                          {m === "RENT" ? "Rent" : "Buy"}
                        </button>
                      ))}
                    </div>
                  )}

                  {mode === "BUY" ? (
                    <div className="flex items-baseline gap-3 border-y border-[#100D0D]/12 py-4">
                      <span className="font-editorial text-3xl text-[#100D0D]">
                        {formatINR(product.purchasePrice ?? 0)}
                      </span>
                      {discount > 0 && (
                        <span className="text-xs text-[#635B55] line-through">
                          {formatINR(product.mrp ?? 0)}
                        </span>
                      )}
                      <span className="ml-auto text-xs text-[#431A28]">
                        {discount > 0 ? `${discount}% off` : "To keep"}
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-3 border-y border-[#100D0D]/12 py-4">
                      <span className="font-editorial text-3xl text-[#100D0D]">
                        {formatINR(product.rentalPrice3Day)}
                      </span>
                      <span className="text-xs text-[#635B55]">
                        / 3-Day Rental
                      </span>
                      <span className="ml-auto text-xs text-[#431A28]">
                        Deposit: {formatINR(product.securityDeposit)}
                      </span>
                    </div>
                  )}

                  <p className="text-sm leading-relaxed text-[#423C38] font-light">
                    {product.description}
                  </p>

                  <div className="space-y-2.5 pt-2">
                    <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[#635B55]">
                      Select Size
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {sizeOptions.map((s) => (
                        <button
                          key={s.size}
                          type="button"
                          onClick={() => {
                            setFit(null);
                            setSelectedSize(s.size);
                          }}
                          className={`min-w-12 border px-3.5 py-2 text-xs tracking-wider transition-colors cursor-pointer ${
                            !fit && size === s.size
                              ? "border-[#100D0D] bg-[#100D0D] text-[#F6F0E8]"
                              : "border-[#100D0D]/20 text-[#100D0D] hover:border-[#431A28]"
                          }`}
                        >
                          {s.size}
                        </button>
                      ))}
                      {hasSizeChart(product) && <CustomSizeButton light compact active={!!fit} onClick={() => setFitOpen(true)} />}
                    </div>
                    {fit && <CustomFitNote light fit={fit} onEdit={() => setFitOpen(true)} />}
                    {fitOpen && (
                      <CustomFitDialog
                        open
                        product={product}
                        initial={fit ?? undefined}
                        onClose={() => setFitOpen(false)}
                        onSave={(f) => {
                          setFit(f);
                          setSelectedSize(f.baseSize);
                          setFitOpen(false);
                        }}
                      />
                    )}
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <Link
                    href={`/products/${product.slug}${mode === "BUY" && rentable ? "?mode=buy" : ""}`}
                    onClick={onClose}
                    className="flex items-center justify-center gap-2 border border-[#100D0D]/25 py-3 text-[0.66rem] uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#C6A36A] hover:border-[#C6A36A] transition-colors"
                  >
                    {mode === "BUY"
                      ? "View Full Details"
                      : "Check Event Date & Full Details"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>

                  {mode !== "BUY" && (
                    <p
                      className="text-center text-[0.68rem] text-[#635B55]"
                      data-testid="qv-date-note"
                    >
                      {plan &&
                      !expired &&
                      plan.eventDate >=
                        getMinSelectableEventDate(product.deliveryLeadDays)
                        ? `Adds a rental for your event on ${formatReadableDate(plan.eventDate)}, ${plan.durationDays} days.`
                        : `Adds a rental for ${formatReadableDate(getMinSelectableEventDate(product.deliveryLeadDays + 7))}, 3 days. Choose your exact date on the product page.`}
                    </p>
                  )}
                  <AddToLookbook
                    product={product}
                    mode={mode}
                    size={size}
                    tone="light"
                  />

                  <p className="flex items-center justify-center gap-2 text-[0.68rem] text-[#635B55] pt-1">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#431A28]" />
                    {mode === "BUY"
                      ? "Ships directly from the listing partner"
                      : "Professional cleaning & safe alterations included"}
                  </p>
                </div>
              </div>
              <div className="sticky bottom-0 border-t border-[#100D0D]/10 bg-[#F6F0E8] px-6 py-4 md:px-8 lg:px-10">
                <div className="flex gap-2.5" data-testid="qv-actions">
                  <button
                    type="button"
                    disabled={sizeOptions.length === 0}
                    onClick={() => {
                      if (mode === "BUY") {
                        addToCart({
                          mode: "BUY",
                          productId: product.id,
                          slug: product.slug,
                          name: product.name,
                          designer: product.designer,
                          image: product.images[0],
                          category: product.category,
                          size,
                          ...(fit ? { fit } : {}),
                          eventDate: "",
                          durationDays: 3,
                          rentalPrice: 0,
                          securityDeposit: 0,
                          quantity: 1,
                          purchasePrice: product.purchasePrice,
                        });
                        onClose();
                        return;
                      }
                      addToCart({
                        mode: "RENT",
                        productId: product.id,
                        slug: product.slug,
                        name: product.name,
                        designer: product.designer,
                        image: product.images[0],
                        category: product.category,
                        size,
                        ...(fit ? { fit } : {}),
                        // The customer's saved event date when it suits this piece; otherwise the earliest sensible date
                        eventDate:
                          plan &&
                          !expired &&
                          plan.eventDate >=
                            getMinSelectableEventDate(product.deliveryLeadDays)
                            ? plan.eventDate
                            : getMinSelectableEventDate(
                                product.deliveryLeadDays + 7,
                              ),
                        durationDays: plan && !expired ? plan.durationDays : 3,
                        rentalPrice: getRentalPrice(
                          product,
                          plan && !expired ? plan.durationDays : 3,
                        ),
                        securityDeposit: product.securityDeposit,
                      });
                      onClose();
                    }}
                    className="flex-1 bg-[#100D0D] py-3.5 text-[0.68rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:bg-[#431A28] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {mode === "BUY" ? "Add to Bag" : "Add to Rental Bag"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    className="flex h-[46px] w-[46px] items-center justify-center border border-[#100D0D]/25 text-[#100D0D] hover:border-[#431A28] cursor-pointer"
                    aria-label="Toggle wishlist"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isWishlisted(product.id)
                          ? "fill-[#431A28] text-[#431A28]"
                          : ""
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
