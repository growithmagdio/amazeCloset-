"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { CategoryNode } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { LookProduct, lookTotals, visibleSlots } from "@/lib/lookbook";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { LookBoard } from "./LookBoard";

/** Every saved look across the customer's lookbooks, newest first */
export function SavedLooksClient({ products, categories }: { products: LookProduct[]; categories: CategoryNode[] }) {
  const { ready, lookbooks, wardrobe } = useLookbooks();
  const productsById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const wardrobeById = useMemo(() => Object.fromEntries(wardrobe.map((w) => [w.id, w])), [wardrobe]);
  if (!ready) return <LoadingFrame />;

  const saved = lookbooks
    .flatMap((b) => b.looks.map((l, i) => ({ book: b, look: l, letter: String.fromCharCode(65 + i) })))
    .filter((x) => x.look.savedAt)
    .sort((a, b) => (b.look.savedAt ?? "").localeCompare(a.look.savedAt ?? ""));

  return (
    <LookbookFrame
      eyebrow="Saved looks"
      title={
        <>
          Your saved <span className="italic text-[#DEC292]">looks</span>
        </>
      }
      intro="Looks you saved in your lookbooks. Compare them, then select the one to book."
    >
      {saved.length === 0 ? (
        <div className={cn(panelCls, "px-6 py-12 text-center")}>
          <p className="font-editorial text-3xl">No saved looks yet</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#BFB5A7]">Open a lookbook, put an outfit together and press Save look. It appears here.</p>
          <Link href="/lookbook" className={cn(primaryBtn, "mt-6")}>
            My Lookbooks
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map(({ book, look, letter }) => {
            const t = lookTotals(look, productsById);
            const slots = visibleSlots(categories, products, look.items.map((i) => i.slotId));
            return (
              <li key={look.id} className={cn(panelCls, "flex flex-col p-5")} data-testid="saved-look">
                <p className="text-[0.58rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                  {book.name} · Look {letter}
                </p>
                <h2 className="mb-4 font-editorial text-2xl leading-tight">{look.name}</h2>
                <LookBoard look={look} slots={slots} products={productsById} wardrobe={wardrobeById} compact />
                <p className="mt-4 text-[0.6rem] uppercase tracking-[0.2em] text-[#BFB5A7]">Estimated item spend</p>
                <p className="font-numeral text-3xl">{formatINR(t.estimatedSpend)}</p>
                <p className="text-[0.72rem] text-[#BFB5A7]">
                  {t.deposits > 0 ? `+ ${formatINR(t.deposits)} refundable deposit` : "No deposit"}
                  {look.eventDate ? ` · ${formatReadableDate(look.eventDate)}` : ""}
                </p>
                <div className="mt-auto space-y-2 pt-5">
                  <Link href={`/lookbook/${book.id}/select?look=${look.id}`} className={cn(primaryBtn, "w-full")}>
                    Select this look
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link href={`/lookbook/${book.id}/compare`} className={cn(secondaryBtn, "px-3")}>
                      Compare
                    </Link>
                    <Link href={`/lookbook/${book.id}?look=${look.id}`} className={cn(secondaryBtn, "px-3")}>
                      Edit look
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </LookbookFrame>
  );
}
