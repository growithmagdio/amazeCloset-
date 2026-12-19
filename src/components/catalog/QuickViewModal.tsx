"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, ShieldCheck, X } from "lucide-react";
import { Product } from "@/lib/types";
import { formatINR, getMinSelectableEventDate } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const { addToCart, toggleWishlist, isWishlisted } = useApp();

  const size = selectedSize || product?.sizes[0]?.size || "M";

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
            className="relative grid w-full max-w-4xl grid-cols-1 md:grid-cols-2 overflow-hidden bg-[#F6F0E8] text-[#100D0D] border border-[#C6A36A]/40 shadow-2xl max-h-[90vh]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center bg-[#100D0D]/85 text-[#F6F0E8] hover:bg-[#431A28] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="aspect-[3/4] md:aspect-auto bg-[#242020] overflow-hidden max-h-[420px] md:max-h-full">
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="flex flex-col justify-between p-7 md:p-10 overflow-y-auto">
              <div className="space-y-4">
                <p className="eyebrow text-[#431A28]">{product.category}</p>
                <h2 className="font-editorial text-3xl md:text-4xl leading-tight text-[#100D0D]">
                  {product.name}
                </h2>
                <p className="text-xs uppercase tracking-[0.2em] text-[#635B55]">
                  {product.designer}
                </p>

                <div className="flex items-baseline gap-3 border-y border-[#100D0D]/12 py-4">
                  <span className="font-editorial text-3xl text-[#100D0D]">
                    {formatINR(product.rentalPrice3Day)}
                  </span>
                  <span className="text-xs text-[#635B55]">/ 3-Day Rental</span>
                  <span className="ml-auto text-xs text-[#431A28]">
                    Deposit: {formatINR(product.securityDeposit)}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#423C38] font-light">
                  {product.description}
                </p>

                <div className="space-y-2.5 pt-2">
                  <p className="text-[0.65rem] uppercase tracking-[0.22em] text-[#635B55]">
                    Select Size
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s.size}
                        type="button"
                        onClick={() => setSelectedSize(s.size)}
                        className={`min-w-12 border px-3.5 py-2 text-xs tracking-wider transition-colors cursor-pointer ${
                          size === s.size
                            ? "border-[#100D0D] bg-[#100D0D] text-[#F6F0E8]"
                            : "border-[#100D0D]/20 text-[#100D0D] hover:border-[#431A28]"
                        }`}
                      >
                        {s.size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-7 space-y-3">
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart({
                        productId: product.id,
                        slug: product.slug,
                        name: product.name,
                        designer: product.designer,
                        image: product.images[0],
                        category: product.category,
                        size,
                        eventDate: getMinSelectableEventDate(product.deliveryLeadDays + 7),
                        durationDays: 3,
                        rentalPrice: product.rentalPrice3Day,
                        securityDeposit: product.securityDeposit,
                      });
                      onClose();
                    }}
                    className="flex-1 bg-[#100D0D] py-3.5 text-[0.68rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:bg-[#431A28] transition-colors cursor-pointer"
                  >
                    Add to Rental Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id, product.name)}
                    className="flex h-[46px] w-[46px] items-center justify-center border border-[#100D0D]/25 text-[#100D0D] hover:border-[#431A28] cursor-pointer"
                    aria-label="Toggle wishlist"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isWishlisted(product.id) ? "fill-[#431A28] text-[#431A28]" : ""
                      }`}
                    />
                  </button>
                </div>

                <Link
                  href={`/products/${product.slug}`}
                  onClick={onClose}
                  className="flex items-center justify-center gap-2 border border-[#100D0D]/25 py-3 text-[0.66rem] uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#C6A36A] hover:border-[#C6A36A] transition-colors"
                >
                  Check Event Date &amp; Full Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>

                <p className="flex items-center justify-center gap-2 text-[0.68rem] text-[#635B55] pt-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#431A28]" />
                  Professional cleaning &amp; safe alterations included
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
