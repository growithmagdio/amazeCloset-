"use client";

import React from "react";
import Image from "next/image";
import { Plus, Shirt } from "lucide-react";
import { Look, LookItem, WardrobeItem } from "@/lib/types";
import { cn } from "@/lib/format";
import { LookProduct, LookSlot, itemImage, itemName } from "@/lib/lookbook";

/** Product photo, or a customer's own photo kept as a data URL */
export function PieceImage({ src, alt, sizes, className }: { src?: string; alt: string; sizes: string; className?: string }) {
  if (!src) {
    return (
      <span className={cn("absolute inset-0 flex items-center justify-center bg-[#242020] text-[#C6A36A]/60", className)}>
        <Shirt className="h-6 w-6" aria-hidden />
        <span className="sr-only">{alt}</span>
      </span>
    );
  }
  if (src.startsWith("data:")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className={cn("absolute inset-0 h-full w-full object-cover", className)} />;
  }
  return <Image src={src} alt={alt} fill sizes={sizes} className={cn("object-cover", className)} />;
}

/**
 * The visual board: the outfit large, every other slot as a tile.
 * Tiles open the picker for that slot when `onSlot` is given.
 */
export function LookBoard({
  look,
  slots,
  products,
  wardrobe,
  onSlot,
  compact,
}: {
  look: Look;
  slots: LookSlot[];
  products: Record<string, LookProduct>;
  wardrobe: Record<string, WardrobeItem>;
  onSlot?: (slotId: string) => void;
  compact?: boolean;
}) {
  const bySlot = Object.fromEntries(look.items.map((i) => [i.slotId, i]));
  const outfit = bySlot["outfit"];
  const others = slots.filter((s) => s.id !== "outfit");

  if (compact) {
    const filled = others.filter((s) => bySlot[s.id]);
    return (
      <div className="grid grid-cols-[1.3fr_1fr] gap-1.5">
        <Tile slot={slots[0]} big item={bySlot[slots[0].id]} products={products} wardrobe={wardrobe} onSlot={onSlot} />
        <div className="grid grid-cols-2 content-start gap-1.5">
          {(filled.length ? filled : others).slice(0, 6).map((s) => (
            <Tile key={s.id} slot={s} item={bySlot[s.id]} products={products} wardrobe={wardrobe} onSlot={onSlot} />
          ))}
          {filled.length > 6 && (
            <span className="flex aspect-square items-center justify-center bg-[#1C1818] text-xs text-[#BFB5A7]">+{filled.length - 6}</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1.25fr_1fr]">
      <Tile slot={slots[0]} big item={bySlot[slots[0].id]} products={products} wardrobe={wardrobe} onSlot={onSlot} />
      <div className="grid grid-cols-4 content-start gap-2 sm:grid-cols-3">
        {others.map((s) => (
          <Tile key={s.id} slot={s} item={bySlot[s.id]} products={products} wardrobe={wardrobe} onSlot={onSlot} />
        ))}
      </div>
      {!outfit && onSlot && <span className="sr-only">This look has no outfit yet.</span>}
    </div>
  );
}

function Tile({
  slot,
  big,
  item,
  products,
  wardrobe,
  onSlot,
}: {
  slot: LookSlot;
  big?: boolean;
  item?: LookItem;
  products: Record<string, LookProduct>;
  wardrobe: Record<string, WardrobeItem>;
  onSlot?: (slotId: string) => void;
}) {
    const name = item ? itemName(item, wardrobe) : "";
    const inner = (
      <>
        {item ? (
          <PieceImage src={itemImage(item, products, wardrobe)} alt={name} sizes={big ? "(max-width: 768px) 90vw, 30vw" : "120px"} />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-[#BFB5A7]/70 transition-colors group-hover:text-[#C6A36A]">
            <Plus className={big ? "h-6 w-6" : "h-4 w-4"} aria-hidden />
            {big && <span className="text-[0.62rem] uppercase tracking-[0.2em]">Choose an outfit</span>}
          </span>
        )}
        {item?.source === "WARDROBE" && (
          <span className="absolute left-1.5 top-1.5 bg-[#100D0D]/85 px-1.5 py-0.5 text-[0.5rem] uppercase tracking-[0.16em] text-[#DEC292]">Owned</span>
        )}
        <span
          className={cn(
            "absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-[#100D0D]/95 to-transparent px-2 pb-1.5 pt-4 text-left uppercase text-[#F6F0E8]/90",
            big ? "text-[0.6rem] tracking-[0.2em]" : "text-[0.5rem] tracking-[0.14em]"
          )}
        >
          {slot.label}
        </span>
      </>
    );
    const cls = cn(
      "group relative block overflow-hidden",
      item ? "bg-[#1C1818]" : "border border-dashed border-[#F6F0E8]/20 bg-[#100D0D]",
      big ? "aspect-[4/5] sm:aspect-[3/4]" : "aspect-square",
      onSlot && "cursor-pointer hover:border-[#C6A36A]/60"
    );
    const label = item ? `${slot.label}: ${name}. Change` : `Add ${slot.label.toLowerCase()}`;
    return onSlot ? (
      <button type="button" onClick={() => onSlot(slot.id)} className={cls} aria-label={label}>
        {inner}
      </button>
    ) : (
      <div className={cls} aria-label={item ? `${slot.label}: ${name}` : `${slot.label}: empty`}>
        {inner}
      </div>
    );
  }
