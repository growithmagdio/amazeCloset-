"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Heart, Layers } from "lucide-react";
import { motion } from "framer-motion";
import { Product, Vendor } from "@/lib/types";
import { formatINR, cn } from "@/lib/format";
import { canBuy, canRent, discountPercent, isInStock, modeLabel } from "@/lib/marketplace";
import { useApp } from "@/components/providers/AppProvider";
import { QuickAddToLookbook } from "@/components/lookbook/QuickAddToLookbook";

interface ProductCardProps {
  product: Product;
  tone?: "dark" | "ivory";
  onQuickView?: (product: Product) => void;
  index?: number;
  /** Fade the card up as it scrolls into view (off for cards on the rail) */
  reveal?: boolean;
  /** Marketplace cards: show the listing partner and Rent / Buy pricing */
  vendor?: Vendor;
  /** Which price to lead with when the shopper filtered to Rent or Buy */
  view?: "ALL" | "RENT" | "BUY";
}

export function ProductCard({
  product,
  tone = "dark",
  onQuickView,
  index = 0,
  reveal = true,
  vendor,
  view = "ALL",
}: ProductCardProps) {
  const { isWishlisted, toggleWishlist } = useApp();
  const [adding, setAdding] = useState(false);
  const saved = isWishlisted(product.id);
  const available = isInStock(product);
  const marketplace = Boolean(vendor);
  const rentable = canRent(product);
  const buyable = canBuy(product);
  /** Lead with the purchase price for Buy-only pieces or when filtered to Buy */
  const leadBuy = buyable && (!rentable || view === "BUY");
  const discount = discountPercent(product);
  const href = `/products/${product.slug}${leadBuy && rentable ? "?mode=buy" : ""}`;

  return (
    <motion.article
      initial={reveal ? { opacity: 0, y: 26 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.8, delay: Math.min(index * 0.08, 0.36), ease: [0.16, 1, 0.3, 1] }}
      className="group relative flex flex-col"
    >
      {/* Image Frame */}
      <div
        data-cursor="VIEW"
        className={cn(
          "relative aspect-[3/4] w-full overflow-hidden editorial-image-zoom",
          tone === "dark" ? "bg-[#1B1717]" : "bg-[#E9DFD2]"
        )}
      >
        <Link href={href} className="relative block h-full w-full">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw"
            className="object-cover object-top"
          />
        </Link>

        {/* Subtle bottom vignette */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#100D0D]/70 via-[#100D0D]/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-95" />

        {/* Top Badges */}
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          {product.isNewArrival && (
            <span className="bg-[#100D0D]/80 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.22em] text-[#C6A36A] backdrop-blur-sm border border-[#C6A36A]/30">
              New
            </span>
          )}
          {marketplace && (
            <span className="bg-[#100D0D]/80 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.2em] text-[#DEC292] backdrop-blur-sm">
              {modeLabel(product)}
            </span>
          )}
          {marketplace && buyable && discount > 0 && (
            <span className="bg-[#431A28]/90 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.2em] text-[#F6F0E8] backdrop-blur-sm">
              Save {discount}%
            </span>
          )}
          {available ? (
            !marketplace && <span className="bg-[#100D0D]/70 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.2em] text-[#F6F0E8]/90 backdrop-blur-sm">
              Available
            </span>
          ) : (
            <span className="bg-[#431A28]/90 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.2em] text-[#F6F0E8]">
              Waitlist
            </span>
          )}
        </div>

        {/* Wishlist Button — 44px minimum touch target */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          className="absolute right-2.5 top-2.5 flex h-11 w-11 items-center justify-center rounded-full bg-[#100D0D]/70 text-[#F6F0E8] backdrop-blur-sm border border-[#F6F0E8]/15 hover:border-[#C6A36A] hover:text-[#C6A36A] transition-all cursor-pointer"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-transform duration-300",
              saved ? "fill-[#C6A36A] text-[#C6A36A] scale-110" : "stroke-[1.5]"
            )}
          />
        </button>

        {/* Quick Actions Bar on Hover */}
        <div className="absolute inset-x-3.5 bottom-3.5 flex items-center gap-2 translate-y-2 opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
          <button
            type="button"
            onClick={() => setAdding(true)}
            aria-label={`Add ${product.name} to a lookbook`}
            data-testid="card-add-to-lookbook"
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#F6F0E8]/95 text-center text-[0.6rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#C6A36A] transition-colors cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden /> Add to Lookbook
          </button>
          {onQuickView && (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              aria-label={`Quick view ${product.name}`}
              className="flex h-11 w-11 items-center justify-center bg-[#100D0D]/85 text-[#F6F0E8] border border-[#C6A36A]/40 hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors cursor-pointer"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Editorial Metadata */}
      <div className="pt-4 space-y-1.5">
        <div className="flex items-center justify-between gap-2 text-[0.62rem] uppercase tracking-[0.22em]">
          <span className={tone === "dark" ? "text-[#C6A36A]" : "text-[#431A28]"}>
            {product.category}
          </span>
          <span className={tone === "dark" ? "text-[#BFB5A7]/70" : "text-[#635B55]"}>
            {product.sizes.map((s) => s.size).slice(0, 4).join(" · ")}
          </span>
        </div>

        <Link
          href={href}
          className={cn(
            "block font-editorial text-[1.4rem] leading-tight transition-colors",
            tone === "dark"
              ? "text-[#F6F0E8] group-hover:text-[#C6A36A]"
              : "text-[#100D0D] group-hover:text-[#431A28]"
          )}
        >
          {product.name}
        </Link>

        {vendor && (
          <p
            className={cn(
              "text-[0.62rem] uppercase tracking-[0.18em]",
              tone === "dark" ? "text-[#BFB5A7]" : "text-[#635B55]"
            )}
          >
            {vendor.name} <span className="opacity-60">· {vendor.city}</span>
          </p>
        )}

        {leadBuy ? (
          <div className="flex items-baseline justify-between pt-1">
            <p className={cn("text-sm", tone === "dark" ? "text-[#F6F0E8]" : "text-[#1C1818]")}>
              <span className="font-medium">{formatINR(product.purchasePrice ?? 0)}</span>
              {discount > 0 && (
                <span
                  className={cn(
                    "ml-2 text-[0.7rem] font-light line-through",
                    tone === "dark" ? "text-[#BFB5A7]/75" : "text-[#635B55]"
                  )}
                >
                  {formatINR(product.mrp ?? 0)}
                </span>
              )}
            </p>
            <p className="text-[0.68rem] font-light text-[#C6A36A]">
              {discount > 0 ? `${discount}% off` : "To buy"}
            </p>
          </div>
        ) : (
        <div className="flex items-baseline justify-between pt-1">
          <p className={cn("text-sm", tone === "dark" ? "text-[#F6F0E8]" : "text-[#1C1818]")}>
            <span className="font-medium">{formatINR(product.rentalPrice3Day)}</span>
            <span
              className={cn(
                "ml-1.5 text-[0.7rem] font-light",
                tone === "dark" ? "text-[#BFB5A7]" : "text-[#635B55]"
              )}
            >
              / 3 days
            </span>
          </p>
          <p
            className={cn(
              "text-[0.68rem] font-light",
              tone === "dark" ? "text-[#BFB5A7]/75" : "text-[#635B55]"
            )}
          >
            {marketplace && buyable
              ? `Buy ${formatINR(product.purchasePrice ?? 0)}`
              : `Retail ${formatINR(product.retailValue)}`}
          </p>
        </div>
        )}
      </div>
      {adding && <QuickAddToLookbook product={product} vendor={vendor} view={view} onClose={() => setAdding(false)} />}
    </motion.article>
  );
}
