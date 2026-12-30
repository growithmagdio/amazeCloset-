"use client";

import React from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { LookItem, RentalDuration, WardrobeItem } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import { LookProduct, LookSlot, soldOut } from "@/lib/lookbook";
import { PieceImage } from "./LookBoard";

export type TrayGroup = "outfit" | "jewellery" | "bag" | "footwear" | "accessory" | "owned";

const GROUPS: { id: TrayGroup; label: string; shop: string }[] = [
  { id: "outfit", label: "Outfits", shop: "/shop/women" },
  { id: "jewellery", label: "Jewellery", shop: "/shop/jewellery" },
  { id: "bag", label: "Bags", shop: "/shop/accessories/handbags" },
  { id: "footwear", label: "Footwear", shop: "/shop/accessories/footwear" },
  { id: "accessory", label: "Accessories", shop: "/shop/accessories" },
  { id: "owned", label: "Owned", shop: "/lookbook/wardrobe" },
];

/** Which tray group a slot belongs to */
export function groupOfSlot(slot?: Pick<LookSlot, "id" | "group">): TrayGroup {
  if (!slot) return "outfit";
  if (slot.id === "outfit") return "outfit";
  if (slot.group === "JEWELLERY") return "jewellery";
  if (slot.id === "bag") return "bag";
  if (slot.id === "footwear") return "footwear";
  return "accessory";
}

/**
 * Left column of the builder: every piece that can go into the look,
 * grouped like the look itself, with "Use in look" on each.
 */
export function SelectionTray({
  group,
  onGroup,
  slots,
  products,
  wardrobe,
  items,
  durationDays,
  onUse,
  onUseOwned,
  onAddOwned,
}: {
  group: TrayGroup;
  onGroup: (g: TrayGroup) => void;
  slots: LookSlot[];
  products: LookProduct[];
  wardrobe: WardrobeItem[];
  items: LookItem[];
  durationDays: RentalDuration;
  onUse: (p: LookProduct) => void;
  onUseOwned: (w: WardrobeItem) => void;
  onAddOwned: () => void;
}) {
  const slotById = Object.fromEntries(slots.map((s) => [s.id, s]));
  const inLook = new Set(items.filter((i) => i.source === "CATALOGUE").map((i) => i.productId));
  const ownedInLook = new Set(items.filter((i) => i.source === "WARDROBE").map((i) => i.wardrobeItemId));
  const byGroup = (g: TrayGroup) => products.filter((p) => groupOfSlot(slotById[p.slotId] ?? { id: p.slotId, group: "OTHER" }) === g);
  const groups = GROUPS.filter((g) => g.id === "owned" || byGroup(g.id).length > 0);
  const list = group === "owned" ? [] : byGroup(group);
  const count = group === "owned" ? wardrobe.length : list.length;
  const shop = GROUPS.find((g) => g.id === group)?.shop ?? "/shop";

  const price = (p: LookProduct) =>
    p.rentable
      ? `Rent · ${formatINR(p.rentalPrices[durationDays])}`
      : `Buy · ${formatINR(p.purchasePrice ?? 0)}`;

  return (
    <div className="border border-[#F6F0E8]/10 bg-[#161212]" data-testid="selection-tray">
      <div className="flex items-baseline justify-between px-4 pt-4">
        <h2 className="text-sm font-medium text-[#F6F0E8]">Selection tray</h2>
        <span className="text-[0.62rem] text-[#BFB5A7]">
          {count} item{count === 1 ? "" : "s"}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5 px-4 pb-3 pt-3" role="tablist" aria-label="Selection tray">
        {groups.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={group === g.id}
            onClick={() => onGroup(g.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-[0.66rem] transition-colors cursor-pointer",
              group === g.id ? "border-[#C6A36A] bg-[#C6A36A]/18 text-[#F6F0E8]" : "border-transparent text-[#BFB5A7] hover:text-[#F6F0E8]"
            )}
          >
            {g.label}
          </button>
        ))}
      </div>
      <div data-lenis-prevent className="max-h-[70vh] overflow-y-auto px-4 pb-4 lg:max-h-[calc(100vh-260px)]">
        {group === "owned" ? (
          <>
            {wardrobe.length === 0 && <p className="py-4 text-[0.75rem] text-[#BFB5A7]">Add pieces you already own. They show as ₹0 and are never added to the bag.</p>}
            <ul className="grid grid-cols-2 gap-2.5">
              {wardrobe.map((w) => {
                const on = ownedInLook.has(w.id);
                return (
                  <li key={w.id} className={cn("border bg-[#100D0D]", on ? "border-[#C6A36A]" : "border-[#F6F0E8]/8")}>
                    <div className="relative aspect-[3/4] bg-[#1C1818]">
                      <PieceImage src={w.photo} alt={w.name} sizes="140px" />
                    </div>
                    <div className="p-2">
                      <p className="truncate text-[0.72rem] text-[#F6F0E8]">{w.name}</p>
                      <p className="text-[0.62rem] text-[#BFB5A7]">Owned · ₹0</p>
                      <TrayButton on={on} onClick={() => onUseOwned(w)} label={w.name} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={onAddOwned} className="mt-3 inline-flex w-full items-center justify-center gap-2 border border-dashed border-[#C6A36A]/50 py-3 text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A] hover:bg-[#C6A36A]/10 cursor-pointer">
              <Plus className="h-3.5 w-3.5" /> Add a piece I own
            </button>
          </>
        ) : (
          <ul className="grid grid-cols-2 gap-2.5">
            {list.map((p) => {
              const on = inLook.has(p.id);
              const out = soldOut(p);
              return (
                <li key={p.id} className={cn("border bg-[#100D0D]", on ? "border-[#C6A36A]" : "border-[#F6F0E8]/8")} data-testid="tray-item">
                  <Link href={`/products/${p.slug}`} className="relative block aspect-[3/4] bg-[#1C1818]" aria-label={`View ${p.name}`}>
                    <PieceImage src={p.image} alt={p.name} sizes="140px" />
                  </Link>
                  <div className="p-2">
                    <p className="truncate text-[0.72rem] text-[#F6F0E8]" title={p.name}>
                      {p.name}
                    </p>
                    <p className="text-[0.62rem] text-[#BFB5A7]">{price(p)}</p>
                    {out ? (
                      <p className="mt-1.5 py-1.5 text-center text-[0.58rem] uppercase tracking-[0.16em] text-[#BFB5A7]">Sold out</p>
                    ) : (
                      <TrayButton on={on} onClick={() => onUse(p)} label={p.name} />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <Link href={shop} className="mt-3 flex items-center justify-center gap-1.5 border border-[#F6F0E8]/10 py-2.5 text-[0.62rem] text-[#BFB5A7] hover:border-[#C6A36A]/50 hover:text-[#C6A36A]">
          <Plus className="h-3 w-3" /> Discover more
        </Link>
      </div>
    </div>
  );
}

function TrayButton({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={on}
      aria-label={on ? `${label} is in this look` : `Use ${label} in look`}
      className={cn(
        "mt-1.5 w-full border py-1.5 text-[0.62rem] transition-colors cursor-pointer disabled:cursor-default",
        on ? "border-[#C6A36A]/50 bg-[#C6A36A]/15 text-[#DEC292]" : "border-[#F6F0E8]/15 text-[#CFC6B8] hover:border-[#C6A36A] hover:text-[#F6F0E8]"
      )}
    >
      {on ? (
        <span className="inline-flex items-center gap-1">
          <Check className="h-3 w-3" /> Selected
        </span>
      ) : (
        "Use in look"
      )}
    </button>
  );
}
