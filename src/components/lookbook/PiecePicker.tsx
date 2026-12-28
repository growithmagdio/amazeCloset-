"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Heart, Plus, Search, X } from "lucide-react";
import { LookItem, RentalDuration, WardrobeItem } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import { LookProduct, LookSlot, soldOut } from "@/lib/lookbook";
import { useApp } from "@/components/providers/AppProvider";
import { PieceImage } from "./LookBoard";
import { WardrobeForm } from "./WardrobeForm";

/**
 * Drawer (full screen on phones) for choosing or replacing the piece in
 * one slot: catalogue pieces for that slot with wishlisted ones first,
 * or the customer's own pieces.
 */
export function PiecePicker({
  open,
  slotId,
  slots,
  wardrobeSlots,
  products,
  wardrobe,
  current,
  durationDays,
  onSlotChange,
  onPickProduct,
  onPickWardrobe,
  onClose,
}: {
  open: boolean;
  slotId: string;
  slots: LookSlot[];
  wardrobeSlots: LookSlot[];
  products: LookProduct[];
  wardrobe: WardrobeItem[];
  current?: LookItem;
  durationDays: RentalDuration;
  onSlotChange: (slotId: string) => void;
  onPickProduct: (p: LookProduct) => void;
  onPickWardrobe: (w: WardrobeItem) => void;
  onClose: () => void;
}) {
  const { wishlist } = useApp();
  const [tab, setTab] = useState<"catalogue" | "wardrobe">("catalogue");
  const [q, setQ] = useState("");
  const [adding, setAdding] = useState(false);
  const slot = slots.find((s) => s.id === slotId) ?? wardrobeSlots.find((s) => s.id === slotId);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const inSlot = products.filter((p) => p.slotId === slotId);
    const matches = needle
      ? inSlot.filter((p) => `${p.name} ${p.designer} ${p.vendorName ?? ""} ${p.category}`.toLowerCase().includes(needle))
      : inSlot;
    const wished = new Set(wishlist);
    return {
      saved: matches.filter((p) => wished.has(p.id)),
      rest: matches.filter((p) => !wished.has(p.id)),
    };
  }, [products, slotId, q, wishlist]);

  const owned = wardrobe.filter((w) => w.slotId === slotId);
  const canOwn = wardrobeSlots.some((s) => s.id === slotId);

  if (!open || !slot) return null;

  const priceLine = (p: LookProduct) => {
    const parts: string[] = [];
    if (p.rentable) parts.push(`Rent ${formatINR(p.rentalPrices[durationDays])} · ${durationDays} days`);
    if (p.buyable && p.purchasePrice) parts.push(`Buy ${formatINR(p.purchasePrice)}`);
    return parts;
  };

  const productTile = (p: LookProduct) => {
    const selected = current?.source === "CATALOGUE" && current.productId === p.id;
    const out = soldOut(p);
    return (
      <li key={p.id} className={cn("flex flex-col border bg-[#100D0D]", selected ? "border-[#C6A36A]" : "border-[#F6F0E8]/10")}>
        <div className="relative aspect-[4/5] bg-[#1C1818]">
          <PieceImage src={p.image} alt={p.name} sizes="(max-width: 640px) 45vw, 200px" />
          {wishlist.includes(p.id) && (
            <span className="absolute right-2 top-2 bg-[#100D0D]/80 p-1 text-[#C6A36A]" title="In your wishlist">
              <Heart className="h-3 w-3 fill-current" aria-label="In your wishlist" />
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-1 p-3">
          <p className="text-[0.58rem] uppercase tracking-[0.18em] text-[#C6A36A] truncate">{p.vendorName ?? p.designer}</p>
          <p className="font-editorial text-lg leading-tight text-[#F6F0E8]">{p.name}</p>
          <div className="mt-auto space-y-0.5 pt-1 text-[0.7rem] text-[#BFB5A7]">
            {priceLine(p).map((l) => (
              <p key={l}>{l}</p>
            ))}
            {p.rentable && <p className="text-[0.64rem]">+ {formatINR(p.securityDeposit)} refundable deposit</p>}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              disabled={out || selected}
              onClick={() => onPickProduct(p)}
              className={cn(
                "flex-1 py-2.5 text-[0.6rem] uppercase tracking-[0.2em] transition-colors cursor-pointer disabled:cursor-not-allowed",
                selected ? "bg-[#C6A36A]/15 text-[#DEC292]" : "bg-[#C6A36A] text-[#100D0D] hover:bg-[#DEC292] disabled:opacity-40"
              )}
            >
              {selected ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3 w-3" /> In this look
                </span>
              ) : out ? (
                "Sold out"
              ) : current ? (
                "Replace with this"
              ) : (
                "Use in look"
              )}
            </button>
            <Link href={`/products/${p.slug}`} target="_blank" className="px-1 text-[0.58rem] uppercase tracking-[0.18em] text-[#BFB5A7] hover:text-[#C6A36A]">
              View
            </Link>
          </div>
        </div>
      </li>
    );
  };

  return (
    <div className="fixed inset-0 z-[120] flex justify-end">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm cursor-default" />
      <aside role="dialog" aria-modal="true" aria-label={slot.pickLabel} className="relative flex h-full w-full flex-col border-l border-[#C6A36A]/25 bg-[#161212] text-[#F6F0E8] sm:max-w-[560px]">
        <div className="border-b border-[#F6F0E8]/10 px-5 pb-4 pt-5 sm:px-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow text-[#C6A36A] mb-1">{current ? "Replace a piece" : "Add a piece"}</p>
              <h2 className="font-editorial text-2xl md:text-3xl font-light">{slot.pickLabel}</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 inline-flex h-10 w-10 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 no-scrollbar sm:-mx-6 sm:px-6" role="tablist" aria-label="Slot">
            {slots.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={s.id === slotId}
                onClick={() => {
                  onSlotChange(s.id);
                  setAdding(false);
                }}
                className={cn(
                  "shrink-0 border px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.18em] cursor-pointer",
                  s.id === slotId ? "border-[#C6A36A] bg-[#C6A36A]/15 text-[#DEC292]" : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:text-[#F6F0E8]"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="mt-4 flex border-b border-[#F6F0E8]/10">
            {(["catalogue", "wardrobe"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                aria-pressed={tab === t}
                className={cn(
                  "-mb-px border-b px-1 pb-2 mr-6 text-[0.62rem] uppercase tracking-[0.2em] cursor-pointer",
                  tab === t ? "border-[#C6A36A] text-[#C6A36A]" : "border-transparent text-[#BFB5A7] hover:text-[#F6F0E8]"
                )}
              >
                {t === "catalogue" ? "From the marketplace" : `My wardrobe${owned.length ? ` (${owned.length})` : ""}`}
              </button>
            ))}
          </div>
        </div>

        <div data-lenis-prevent className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
          {tab === "catalogue" ? (
            <>
              <label className="relative mb-5 block">
                <span className="sr-only">Search pieces</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#BFB5A7]" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by name, designer or partner"
                  className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] py-3 pl-10 pr-4 text-sm text-[#F6F0E8] placeholder:text-[#BFB5A7]/50 focus:border-[#C6A36A] focus:outline-none"
                />
              </label>
              {list.saved.length > 0 && (
                <section className="mb-6">
                  <h3 className="mb-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#BFB5A7]">From your wishlist</h3>
                  <ul className="grid grid-cols-2 gap-3">
                    {list.saved.map((p) => productTile(p))}
                  </ul>
                </section>
              )}
              {list.rest.length > 0 && (
                <section>
                  {list.saved.length > 0 && <h3 className="mb-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#BFB5A7]">More pieces</h3>}
                  <ul className="grid grid-cols-2 gap-3">
                    {list.rest.map((p) => productTile(p))}
                  </ul>
                </section>
              )}
              {list.saved.length + list.rest.length === 0 && (
                <p className="py-10 text-center text-sm text-[#BFB5A7]">
                  {q ? "No pieces match your search." : "No partner has listed pieces for this slot yet."}
                </p>
              )}
            </>
          ) : !canOwn ? (
            <p className="py-10 text-center text-sm text-[#BFB5A7]">Your own pieces can be added to the other slots.</p>
          ) : adding ? (
            <WardrobeForm
              slots={wardrobeSlots}
              fixedSlotId={slotId}
              onCancel={() => setAdding(false)}
              onDone={(w) => {
                setAdding(false);
                onPickWardrobe(w);
              }}
            />
          ) : (
            <>
              <p className="mb-5 text-[0.75rem] leading-relaxed text-[#BFB5A7]">
                Style pieces you already own. They show as ₹0 and are never added to the bag.
              </p>
              {owned.length > 0 && (
                <ul className="mb-5 grid grid-cols-2 gap-3">
                  {owned.map((w) => {
                    const selected = current?.wardrobeItemId === w.id;
                    return (
                      <li key={w.id} className={cn("border bg-[#100D0D]", selected ? "border-[#C6A36A]" : "border-[#F6F0E8]/10")}>
                        <div className="relative aspect-[4/5] bg-[#1C1818]">
                          <PieceImage src={w.photo} alt={w.name} sizes="200px" />
                        </div>
                        <div className="p-3">
                          <p className="text-[0.58rem] uppercase tracking-[0.18em] text-[#DEC292]">Your own · ₹0</p>
                          <p className="font-editorial text-lg leading-tight">{w.name}</p>
                          <button
                            type="button"
                            disabled={selected}
                            onClick={() => onPickWardrobe(w)}
                            className="mt-2 w-full bg-[#C6A36A] py-2.5 text-[0.6rem] uppercase tracking-[0.2em] text-[#100D0D] hover:bg-[#DEC292] disabled:bg-[#C6A36A]/15 disabled:text-[#DEC292] cursor-pointer disabled:cursor-default"
                          >
                            {selected ? "In this look" : current ? "Replace with this" : "Use in look"}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              <button type="button" onClick={() => setAdding(true)} className="inline-flex w-full items-center justify-center gap-2 border border-dashed border-[#C6A36A]/50 py-4 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:bg-[#C6A36A]/10 cursor-pointer">
                <Plus className="h-3.5 w-3.5" /> Add a piece I own
              </button>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
