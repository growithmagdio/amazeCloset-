"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Layers } from "lucide-react";
import { CategoryNode, Look, LookItem } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { LookProduct, lookTotals, visibleSlots, fitSize } from "@/lib/lookbook";
import { decodeSharedLook } from "@/lib/lookbook/share";
import { newId } from "@/lib/lookbook/store";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { LookBoard } from "./LookBoard";

export function SharedLookClient({ products, categories }: { products: LookProduct[]; categories: CategoryNode[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const { showToast } = useApp();
  const { ready, createLookbook } = useLookbooks();
  const shared = useMemo(() => decodeSharedLook(params.get("d")), [params]);
  const productsById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);

  if (!ready) return <LoadingFrame />;
  if (!shared) {
    return (
      <LookbookFrame title="Look not found" crumbs={[{ label: "My Lookbooks", href: "/lookbook" }, { label: "Shared look" }]}>
        <p className="text-sm text-[#BFB5A7]">This share link is incomplete or has been changed. Ask for the link again.</p>
        <Link href="/lookbook" className={cn(primaryBtn, "mt-6")}>
          Go to my Lookbooks
        </Link>
      </LookbookFrame>
    );
  }

  const t = new Date().toISOString();
  // Catalogue pieces still listed keep their choice; owned pieces are shown by name only.
  const items: LookItem[] = [];
  let unlisted = 0;
  for (const i of shared.items) {
    if (i.w) {
      items.push({ id: newId("li"), slotId: i.s, source: "WARDROBE", snapshot: { name: i.n }, addedAt: t });
      continue;
    }
    const p = i.p ? productsById[i.p] : undefined;
    if (!p) {
      unlisted += 1;
      continue;
    }
    const mode = i.m === "BUY" && p.buyable ? "BUY" : p.rentable ? "RENT" : p.buyable ? "BUY" : undefined;
    items.push({
      id: newId("li"),
      slotId: p.slotId,
      source: "CATALOGUE",
      productId: p.id,
      mode,
      size: mode ? fitSize(p, mode, i.z) : undefined,
      snapshot: { name: p.name, designer: p.designer, vendorName: p.vendorName, image: p.image },
      addedAt: t,
    });
  }
  const look: Look = { id: "shared", name: shared.look, eventDate: shared.date, durationDays: shared.days, items, createdAt: t, updatedAt: t };
  const slots = visibleSlots(categories, products, items.map((i) => i.slotId));
  const totals = lookTotals(look, productsById);
  const owned = items.filter((i) => i.source === "WARDROBE");

  const saveCopy = () => {
    const catalogue = items.filter((i) => i.source === "CATALOGUE");
    const { lookbookId, lookId } = createLookbook(`${shared.book} (shared)`.slice(0, 60), shared.occasion, {
      name: shared.look,
      eventDate: shared.date && shared.date >= new Date().toISOString().slice(0, 10) ? shared.date : undefined,
      durationDays: shared.days,
      items: catalogue,
    });
    showToast(owned.length ? `Saved. ${owned.length} owned piece${owned.length === 1 ? " belongs" : "s belong"} to the sender, so ${owned.length === 1 ? "it was" : "they were"} left out.` : "Saved to your Lookbooks.");
    router.push(`/lookbook/${lookbookId}?look=${lookId}`);
  };

  return (
    <LookbookFrame
      crumbs={[{ label: "My Lookbooks", href: "/lookbook" }, { label: "Shared look" }]}
      title={shared.look}
      intro={
        <>
          {shared.occasion && <span className="text-[#DEC292]">{shared.occasion} · </span>}From the lookbook “{shared.book}”. View only; save a copy to change it.
        </>
      }
      actions={
        <button type="button" onClick={saveCopy} disabled={items.filter((i) => i.source === "CATALOGUE").length === 0} className={primaryBtn} data-testid="save-shared-copy">
          <Layers className="h-3.5 w-3.5" /> Save a copy
        </button>
      }
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12" data-testid="shared-look">
        <section className={cn(panelCls, "p-5 md:p-6 lg:col-span-7")}>
          <LookBoard look={look} slots={slots} products={productsById} wardrobe={{}} />
          {shared.date && (
            <p className="mt-4 flex items-center gap-2 text-[0.75rem] text-[#CFC6B8]">
              <CalendarDays className="h-3.5 w-3.5 text-[#C6A36A]" /> Planned for {formatReadableDate(shared.date)}, {shared.days} days
            </p>
          )}
        </section>
        <section className={cn(panelCls, "p-5 md:p-6 lg:col-span-5 space-y-4")}>
          <h2 className="font-editorial text-2xl">Pieces</h2>
          <ul className="space-y-2 text-sm">
            {items.map((i) => {
              const p = i.productId ? productsById[i.productId] : undefined;
              return (
                <li key={i.id} className="flex justify-between gap-4 border-b border-[#F6F0E8]/10 pb-2">
                  <span className="min-w-0">
                    <span className="block truncate text-[#F6F0E8]">{i.snapshot.name}</span>
                    <span className="block text-[0.66rem] text-[#BFB5A7]">
                      {i.source === "WARDROBE" ? "From the sender's wardrobe" : `${i.mode === "BUY" ? "Buy" : "Rent"}${i.size ? ` · Size ${i.size}` : ""}${p?.vendorName ? ` · ${p.vendorName}` : ""}`}
                    </span>
                  </span>
                  <span className="shrink-0 font-numeral">
                    {i.source === "WARDROBE" ? formatINR(0) : p ? formatINR(i.mode === "BUY" ? p.purchasePrice ?? 0 : p.rentalPrices[look.durationDays]) : "-"}
                  </span>
                </li>
              );
            })}
          </ul>
          {unlisted > 0 && <p className="text-[0.72rem] text-[#DEC292]">{unlisted} piece{unlisted === 1 ? " is" : "s are"} no longer listed and {unlisted === 1 ? "was" : "were"} left out.</p>}
          <dl className="space-y-1.5 border-t border-[#F6F0E8]/10 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-[#BFB5A7]">Rental subtotal</dt><dd className="font-numeral">{formatINR(totals.rental)}</dd></div>
            <div className="flex justify-between"><dt className="text-[#BFB5A7]">Purchase subtotal</dt><dd className="font-numeral">{formatINR(totals.purchase)}</dd></div>
            <div className="flex justify-between text-base"><dt>Estimated total</dt><dd className="font-numeral" data-testid="shared-total">{formatINR(totals.estimatedSpend)}</dd></div>
            <div className="flex justify-between"><dt className="text-[#BFB5A7]">Refundable deposit (separate)</dt><dd className="font-numeral">{formatINR(totals.deposits)}</dd></div>
          </dl>
          <p className="text-[0.68rem] text-[#BFB5A7]">Current prices. Availability is checked when you add the look to your bag.</p>
          <Link href="/shop" className={cn(secondaryBtn, "w-full")}>Browse the collection</Link>
        </section>
      </div>
    </LookbookFrame>
  );
}
