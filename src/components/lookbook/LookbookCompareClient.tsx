"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, ShoppingBag } from "lucide-react";
import { CategoryNode, Look } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { LookProduct, MAX_COMPARE, lookTotals, missingDetails, visibleSlots } from "@/lib/lookbook";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { inputCls, panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { LookBoard } from "./LookBoard";
import { AddLookToBagDialog } from "./AddLookToBagDialog";

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

export function LookbookCompareClient({
  lookbookId,
  products,
  categories,
}: {
  lookbookId: string;
  products: LookProduct[];
  categories: CategoryNode[];
}) {
  const { showToast } = useApp();
  const lb = useLookbooks();
  const { ready, lookbooks, wardrobe } = lb;
  const productsById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const wardrobeById = useMemo(() => Object.fromEntries(wardrobe.map((w) => [w.id, w])), [wardrobe]);
  const book = lookbooks.find((b) => b.id === lookbookId);

  const [picked, setPicked] = useState<string[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [bagLook, setBagLook] = useState<Look | null>(null);

  if (!ready) return <LoadingFrame />;
  if (!book) {
    return (
      <LookbookFrame title="Lookbook not found" crumbs={[{ label: "My Lookbooks", href: "/lookbook" }]}>
        <Link href="/lookbook" className={primaryBtn}>
          My Lookbooks
        </Link>
      </LookbookFrame>
    );
  }

  const savedLooks = book.looks.filter((l) => l.savedAt);
  const unsaved = book.looks.filter((l) => !l.savedAt && l.items.length > 0);
  const defaults = (savedLooks.length ? savedLooks : book.looks).slice(0, MAX_COMPARE).map((l) => l.id);
  const selectedIds = (picked ?? defaults).filter((id) => book.looks.some((l) => l.id === id));
  const selected = book.looks.filter((l) => selectedIds.includes(l.id));
  const budget = book.budgetTarget ?? null;
  const used = book.looks.flatMap((l) => l.items.map((i) => i.slotId));
  const slots = visibleSlots(categories, products, used);
  const rows = selected.map((look) => ({ look, totals: lookTotals(look, productsById) }));
  const spends = rows.filter((r) => r.totals.pieces > 0).map((r) => r.totals.estimatedSpend);
  const lowest = spends.length > 1 ? Math.min(...spends) : null;

  const toggle = (id: string) => {
    const has = selectedIds.includes(id);
    if (!has && selectedIds.length >= MAX_COMPARE) {
      showToast(`You can compare up to ${MAX_COMPARE} looks at a time.`, "error");
      return;
    }
    setPicked(has ? selectedIds.filter((x) => x !== id) : [...selectedIds, id]);
  };

  const checkAll = async () => {
    setChecking(true);
    try {
      const ready = selected.filter((l) => {
        const cat = l.items.filter((i) => i.source === "CATALOGUE");
        return cat.length > 0 && cat.every((i) => !missingDetails(i, l, i.productId ? productsById[i.productId] : undefined));
      });
      await Promise.all(ready.map((l) => lb.checkLook(l)));
      if (ready.length < selected.length) showToast("Some looks need sizes or an event date before they can be checked.", "error");
    } catch {
      showToast("Availability could not be checked right now. Please try again.", "error");
    } finally {
      setChecking(false);
    }
  };

  const availability = (look: Look) => {
    const cat = look.items.filter((i) => i.source === "CATALOGUE");
    if (cat.length === 0) return { tone: "muted", text: "No marketplace pieces" };
    if (cat.some((i) => missingDetails(i, look, i.productId ? productsById[i.productId] : undefined)))
      return { tone: "warn", text: "Needs sizes or an event date" };
    const c = lb.currentCheck(look);
    if (!c) return { tone: "muted", text: "Not confirmed" };
    const ok = cat.filter((i) => c.results[i.id]?.status === "AVAILABLE").length;
    return ok === cat.length
      ? { tone: "ok", text: `All ${ok} available at ${timeOf(c.checkedAt)}` }
      : { tone: "warn", text: `${ok} of ${cat.length} available at ${timeOf(c.checkedAt)}` };
  };

  return (
    <LookbookFrame
      eyebrow="Compare looks"
      crumbs={[{ label: "My Lookbooks", href: "/lookbook" }, { label: book.name, href: `/lookbook/${book.id}` }, { label: "Compare" }]}
      title={
        <>
          Find your <span className="italic text-[#DEC292]">favourite</span>
        </>
      }
      intro="Compare complete combinations, not just individual garments: what you rent, what you buy and the refundable deposit. Select the look you love to book it."
      actions={
        <Link href={`/lookbook/${book.id}`} className={secondaryBtn}>
          Back to builder
        </Link>
      }
    >
      <div className={cn(panelCls, "mb-8 flex flex-col gap-5 p-5 md:flex-row md:items-end md:justify-between md:p-6")}>
        <fieldset>
          <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">Compare up to {MAX_COMPARE}</legend>
          <div className="flex flex-wrap gap-2">
            {book.looks.map((l, i) => {
              const on = selectedIds.includes(l.id);
              return (
                <label key={l.id} className={cn("flex cursor-pointer items-center gap-2 border px-3 py-2 text-[0.75rem]", on ? "border-[#C6A36A] bg-[#C6A36A]/10" : "border-[#F6F0E8]/15 text-[#BFB5A7]")}>
                  <input type="checkbox" checked={on} onChange={() => toggle(l.id)} className="accent-[#C6A36A]" />
                  <span className="font-numeral">{String.fromCharCode(65 + i)}</span> {l.name}
                  {l.savedAt && <span className="text-[0.56rem] uppercase tracking-[0.16em] text-[#C6A36A]">Saved</span>}
                </label>
              );
            })}
          </div>
        </fieldset>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <label htmlFor="budget" className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
              Budget target (₹, optional)
            </label>
            <input
              id="budget"
              type="number"
              inputMode="numeric"
              min={0}
              step={500}
              value={budget ?? ""}
              placeholder="e.g. 60000"
              onChange={(e) => {
                const v = e.target.value === "" ? null : Math.max(0, Math.round(Number(e.target.value)));
                lb.updateLookbook(book.id, { budgetTarget: v !== null && Number.isFinite(v) ? v : null });
              }}
              className={cn(inputCls, "sm:w-44")}
            />
          </div>
          <button type="button" onClick={checkAll} disabled={checking || selected.length === 0} className={secondaryBtn}>
            {checking && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Check availability
          </button>
        </div>
      </div>

      {unsaved.length > 0 && (
        <p className="mb-6 text-[0.75rem] text-[#BFB5A7]" data-testid="unsaved-hint">
          {unsaved.length} look{unsaved.length === 1 ? " is" : "s are"} not saved yet ({unsaved.map((l) => l.name).join(", ")}). Press Save look in the builder to keep {unsaved.length === 1 ? "it" : "them"} here.
        </p>
      )}
      {selected.length === 0 ? (
        <p className="text-sm text-[#BFB5A7]">Choose at least one look to compare.</p>
      ) : (
        <ul className={cn("grid grid-cols-1 gap-6 sm:grid-cols-2", selected.length >= 3 && "xl:grid-cols-3", selected.length === 4 && "2xl:grid-cols-4")}>
          {rows.map(({ look, totals }) => {
            const idx = book.looks.findIndex((l) => l.id === look.id);
            const a = availability(look);
            const delta = budget !== null && budget > 0 ? budget - totals.estimatedSpend : null;
            return (
              <li key={look.id} className={cn(panelCls, "flex flex-col p-5")} data-testid="compare-card">
                <p className="eyebrow text-[#C6A36A]">Look {String.fromCharCode(65 + idx)}</p>
                <h2 className="mb-4 font-editorial text-2xl leading-tight">{look.name}</h2>
                <LookBoard look={look} slots={slots} products={productsById} wardrobe={wardrobeById} compact />
                <p className="mt-5 text-[0.6rem] uppercase tracking-[0.2em] text-[#BFB5A7]">Estimated item spend</p>
                <p className="font-numeral text-3xl">{formatINR(totals.estimatedSpend)}</p>
                <div className="min-h-[1.25rem] text-[0.72rem]">
                  {delta !== null &&
                    (delta >= 0 ? (
                      <span className="text-[#C6A36A]">{formatINR(delta)} under budget</span>
                    ) : (
                      <span className="text-red-300">{formatINR(-delta)} over budget</span>
                    ))}
                  {lowest !== null && totals.estimatedSpend === lowest && totals.pieces > 0 && <span className="ml-2 text-[#BFB5A7]">· Lowest total</span>}
                </div>
                <dl className="mt-3 divide-y divide-[#F6F0E8]/10 border-y border-[#F6F0E8]/10 text-[0.8rem]">
                  {(["OUTFIT", "JEWELLERY", "ACCESSORY"] as const).map((g) => {
                    const names = look.items
                      .filter((i) => {
                        if (i.source === "WARDROBE") return false;
                        const grp = slots.find((x) => x.id === i.slotId)?.group ?? (i.slotId === "outfit" ? "OUTFIT" : "ACCESSORY");
                        return g === "ACCESSORY" ? grp === "ACCESSORY" || grp === "OTHER" : grp === g;
                      })
                      .map((i) => `${i.snapshot.name} (${i.mode === "BUY" ? "Buy" : "Rent"})`);
                    return (
                      <div key={g} className="flex justify-between gap-3 py-2" data-testid={`compare-${g.toLowerCase()}`}>
                        <dt className="shrink-0 text-[#BFB5A7]">{g === "OUTFIT" ? "Outfit" : g === "JEWELLERY" ? "Jewellery" : "Accessories"}</dt>
                        <dd className="text-right text-[#F6F0E8]">{names.length ? names.join(", ") : <span className="text-[#BFB5A7]">None</span>}</dd>
                      </div>
                    );
                  })}
                  {[
                    ["Rental duration", totals.rentCount ? `${look.durationDays} days` : "No rentals"],
                    ["Rental subtotal", formatINR(totals.rental)],
                    ["Purchase subtotal", formatINR(totals.purchase)],
                    ["Refundable deposit", formatINR(totals.deposits)],
                    ["Pieces", `${totals.rentCount} rent · ${totals.buyCount} buy${totals.ownedCount ? ` · ${totals.ownedCount} owned (₹0)` : ""}`],
                    ["Event date", look.eventDate ? formatReadableDate(look.eventDate) : "Not set"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-3 py-2">
                      <dt className="text-[#BFB5A7]">{k}</dt>
                      <dd className="text-right font-numeral">{v}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3 py-2">
                    <dt className="text-[#BFB5A7]">Availability</dt>
                    <dd className={cn("flex items-center gap-1.5 text-right", a.tone === "ok" ? "text-[#C6A36A]" : a.tone === "warn" ? "text-[#DEC292]" : "text-[#BFB5A7]")} data-testid="compare-availability">
                      {a.tone === "ok" ? <CheckCircle2 className="h-3.5 w-3.5" /> : a.tone === "warn" ? <AlertCircle className="h-3.5 w-3.5" /> : null}
                      {a.text}
                    </dd>
                  </div>
                </dl>
                <div className="mt-auto space-y-2 pt-5">
                  {look.items.some((i) => i.source === "CATALOGUE") ? (
                    <Link href={`/lookbook/${book.id}/select?look=${look.id}`} className={cn(primaryBtn, "w-full px-4")} data-testid="select-look">
                      Select this look
                    </Link>
                  ) : (
                    <button type="button" disabled className={cn(primaryBtn, "w-full px-4")}>
                      Select this look
                    </button>
                  )}
                  <Link href={`/lookbook/${book.id}?look=${look.id}`} className={cn(secondaryBtn, "w-full px-4")}>
                    Edit look
                  </Link>
                  <button type="button" onClick={() => setBagLook(look)} disabled={!look.items.some((i) => i.source === "CATALOGUE")} className="flex w-full items-center justify-center gap-1.5 pt-1 text-[0.6rem] uppercase tracking-[0.18em] text-[#BFB5A7] hover:text-[#C6A36A] disabled:opacity-40 cursor-pointer">
                    <ShoppingBag className="h-3 w-3" /> Add straight to bag
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-6 text-[0.7rem] text-[#BFB5A7]">The estimated total is the rental plus purchase subtotals. Refundable deposits are shown separately and owned pieces are ₹0. Availability is only shown after it has been checked, and nothing is reserved until an order is placed.</p>

      {bagLook && <AddLookToBagDialog open onClose={() => setBagLook(null)} look={bagLook} products={productsById} wardrobe={wardrobeById} />}
    </LookbookFrame>
  );
}
