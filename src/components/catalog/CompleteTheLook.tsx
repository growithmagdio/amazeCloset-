"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Layers } from "lucide-react";
import { ListingMode, Product, RentalDuration, Vendor } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import { canBuy, canRent } from "@/lib/marketplace";
import { slotIdForProduct } from "@/lib/lookbook";
import { AddToLookbookDialog, LookbookPick } from "@/components/lookbook/AddToLookbook";

const SLOT_LABEL: Record<string, string> = {
  necklace: "Necklace",
  earrings: "Earrings",
  "maang-tikka": "Maang Tikka",
  bangles: "Bangles",
  "nethi-chutti": "Nethi Chutti",
  rings: "Ring",
  bag: "Bag",
  accessory: "Accessory",
};

/**
 * Jewellery and accessories that suit this outfit. The customer picks the
 * pieces they like and adds them (with or without the outfit) to a look.
 */
export function CompleteTheLook({
  outfit,
  outfitVendor,
  pieces,
  vendorsById,
  mode,
  size,
  eventDate,
  durationDays,
}: {
  outfit: Product;
  outfitVendor?: Vendor;
  pieces: Product[];
  vendorsById: Record<string, Vendor>;
  mode: ListingMode;
  size?: string;
  eventDate?: string;
  durationDays?: RentalDuration;
}) {
  const [picked, setPicked] = useState<string[]>(pieces.map((p) => p.id));
  const [withOutfit, setWithOutfit] = useState(true);
  const [open, setOpen] = useState(false);

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const chosen = pieces.filter((p) => picked.includes(p.id));
  const picks: LookbookPick[] = [
    ...(withOutfit ? [{ product: outfit, vendor: outfitVendor, mode, size }] : []),
    ...chosen.map((p) => ({ product: p, vendor: p.vendorId ? vendorsById[p.vendorId] : undefined, mode: (canRent(p) ? "RENT" : "BUY") as ListingMode })),
  ];

  return (
    <section className="mt-24 border-t border-[#C6A36A]/20 pt-16" aria-labelledby="complete-look" data-testid="complete-the-look">
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="eyebrow text-[#C6A36A] mb-2">Styled by our partners</p>
          <h2 id="complete-look" className="font-editorial text-3xl md:text-5xl font-light">
            Complete the <span className="italic text-[#DEC292]">look</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm font-light text-[#BFB5A7]">
            Jewellery and accessories chosen for {outfit.name}. Pick the ones you like and save them with the outfit in your Lookbook.
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <label className="flex cursor-pointer items-center gap-2 text-[0.75rem] text-[#CFC6B8]">
            <input type="checkbox" checked={withOutfit} onChange={(e) => setWithOutfit(e.target.checked)} className="accent-[#C6A36A]" />
            Include this outfit
          </label>
          <button
            type="button"
            disabled={picks.length === 0}
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-2 bg-[#C6A36A] px-6 py-3.5 text-[0.64rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#DEC292] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" />
            Add {picks.length} piece{picks.length === 1 ? "" : "s"} to Lookbook
          </button>
        </div>
      </div>

      <ul className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
        {pieces.map((p) => {
          const on = picked.includes(p.id);
          return (
            <li key={p.id} className="flex flex-col">
              <div className={cn("relative aspect-[4/5] overflow-hidden border bg-[#1C1818]", on ? "border-[#C6A36A]" : "border-transparent")}>
                <Link href={`/products/${p.slug}`} aria-label={`View ${p.name}`}>
                  <Image src={p.images[0]} alt={p.name} fill sizes="(max-width: 768px) 45vw, 260px" className="object-cover transition-transform duration-700 hover:scale-[1.03]" />
                </Link>
                <button
                  type="button"
                  onClick={() => toggle(p.id)}
                  aria-pressed={on}
                  aria-label={on ? `Deselect ${p.name}` : `Select ${p.name}`}
                  className={cn(
                    "absolute right-2 top-2 flex h-8 w-8 items-center justify-center border cursor-pointer",
                    on ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/40 bg-[#100D0D]/70 text-transparent hover:text-[#C6A36A]"
                  )}
                >
                  <Check className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 text-[0.56rem] uppercase tracking-[0.2em] text-[#C6A36A]">{SLOT_LABEL[slotIdForProduct(p)] ?? "Accessory"}</p>
              <Link href={`/products/${p.slug}`} className="font-editorial text-lg leading-tight text-[#F6F0E8] hover:text-[#DEC292]">
                {p.name}
              </Link>
              <p className="mt-1 text-[0.72rem] text-[#BFB5A7]">
                {canRent(p) ? `Rent ${formatINR(p.rentalPrice3Day)} / 3 days` : ""}
                {canRent(p) && canBuy(p) ? " · " : ""}
                {canBuy(p) && p.purchasePrice ? `Buy ${formatINR(p.purchasePrice)}` : ""}
              </p>
            </li>
          );
        })}
      </ul>

      {open && (
        <AddToLookbookDialog
          picks={picks}
          eventDate={mode === "RENT" ? eventDate : undefined}
          durationDays={durationDays}
          onClose={() => setOpen(false)}
        />
      )}
    </section>
  );
}
