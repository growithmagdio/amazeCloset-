"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Check, Loader2 } from "lucide-react";
import { CartItem, Look, WardrobeItem } from "@/lib/types";
import { formatINR, formatReadableDate } from "@/lib/format";
import { sizeLabel } from "@/lib/cart";
import { LookCheck, LookProduct, itemName } from "@/lib/lookbook";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { primaryBtn, secondaryBtn } from "@/components/account/ui";
import { Modal } from "./Modal";

export type BagRow = {
  key: string;
  name: string;
  detail: string;
  ok: boolean;
  reason?: string;
  priceNote?: string;
  amount?: number;
  deposit?: number;
  cartItem?: CartItem;
};


/** One row per piece: whether it can go to the bag now, and the bag line if so */
export function buildBagRows(look: Look, check: LookCheck, products: Record<string, LookProduct>, wardrobe: Record<string, WardrobeItem>): BagRow[] {
  const out: BagRow[] = [];
      for (const item of look.items) {
        const name = itemName(item, wardrobe);
        if (item.source === "WARDROBE") {
          out.push({ key: item.id, name, detail: "From your wardrobe", ok: false, reason: "Your own piece. Nothing to add or pay." });
          continue;
        }
        const p = item.productId ? products[item.productId] : undefined;
        const r = check.results[item.id];
        const mode = item.mode ?? "RENT";
        const detail = `${mode === "BUY" ? "Buy" : `Rent · ${look.durationDays} days`}${item.size ? ` · ${sizeLabel(item.size, item.fit)}` : ""}`;
        if (!p || !r || r.status !== "AVAILABLE") {
          out.push({ key: item.id, name, detail, ok: false, reason: r?.message ?? "This piece could not be checked." });
          continue;
        }
        if (mode === "BUY") {
          const price = r.purchasePrice ?? 0;
          const before = p.purchasePrice ?? price;
          out.push({
            key: item.id,
            name,
            detail,
            ok: true,
            amount: price,
            priceNote: before !== price ? `Price updated from ${formatINR(before)}` : undefined,
            cartItem: {
              mode: "BUY",
              productId: p.id,
              slug: p.slug,
              name: p.name,
              designer: p.designer,
              image: p.image,
              category: p.category,
              size: item.size!,
              ...(item.fit ? { fit: item.fit } : {}),
              eventDate: "",
              durationDays: 3,
              rentalPrice: 0,
              securityDeposit: 0,
              quantity: 1,
              maxQuantity: r.saleQty,
              purchasePrice: price,
              vendorName: p.vendorName,
            },
          });
        } else {
          const price = r.rentalPrice ?? 0;
          const deposit = r.securityDeposit ?? 0;
          const before = p.rentalPrices[look.durationDays];
          out.push({
            key: item.id,
            name,
            detail,
            ok: true,
            amount: price,
            deposit,
            priceNote: before !== price ? `Price updated from ${formatINR(before)}` : undefined,
            cartItem: {
              mode: "RENT",
              productId: p.id,
              slug: p.slug,
              name: p.name,
              designer: p.designer,
              image: p.image,
              category: p.category,
              size: item.size!,
              ...(item.fit ? { fit: item.fit } : {}),
              eventDate: look.eventDate!,
              durationDays: look.durationDays,
              rentalPrice: price,
              securityDeposit: deposit,
              vendorName: p.vendorName,
            },
          });
        }
      }
      return out;
}

/**
 * Rechecks every piece with the server (listing, Rent / Buy, size, stock,
 * rental dates, current price), then adds only the pieces that pass to the
 * existing bag. Everything else is listed with the reason and stays in the
 * look. Owned pieces are never added.
 */
export function AddLookToBagDialog({
  open,
  onClose,
  look,
  products,
  wardrobe,
}: {
  open: boolean;
  onClose: () => void;
  look: Look;
  products: Record<string, LookProduct>;
  wardrobe: Record<string, WardrobeItem>;
}) {
  const { addItemsToCart } = useApp();
  const { checkLook } = useLookbooks();
  const [state, setState] = useState<"checking" | "review" | "added" | "error">("checking");
  const [rows, setRows] = useState<BagRow[]>([]);
  const [addedCount, setAddedCount] = useState(0);

  const build = useCallback((check: LookCheck): BagRow[] => buildBagRows(look, check, products, wardrobe), [look, products, wardrobe]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const t = setTimeout(() => {
      setState("checking");
      setAddedCount(0);
      checkLook(look)
        .then((c) => {
          if (cancelled) return;
          setRows(build(c));
          setState("review");
        })
        .catch(() => !cancelled && setState("error"));
    }, 0);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // Run once each time the dialog opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const ready = rows.filter((r) => r.ok);
  const skipped = rows.filter((r) => !r.ok);
  const rental = ready.filter((r) => r.cartItem?.mode === "RENT").reduce((s, r) => s + (r.amount ?? 0), 0);
  const deposits = ready.reduce((s, r) => s + (r.deposit ?? 0), 0);
  const purchase = ready.filter((r) => r.cartItem?.mode === "BUY").reduce((s, r) => s + (r.amount ?? 0), 0);

  const add = () => {
    const items = ready.map((r) => r.cartItem!).filter(Boolean);
    addItemsToCart(items, `${items.length} piece${items.length === 1 ? "" : "s"} from “${look.name}” added to your bag.`);
    setAddedCount(items.length);
    setState("added");
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow={look.name}
      title={state === "added" ? "Added to your bag" : "Add look to bag"}
      wide
      footer={
        state === "review" ? (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className={secondaryBtn}>
              Keep styling
            </button>
            <button type="button" onClick={add} disabled={ready.length === 0} className={primaryBtn}>
              {ready.length === 0 ? "Nothing to add yet" : `Add ${ready.length} piece${ready.length === 1 ? "" : "s"} to bag`}
            </button>
          </div>
        ) : state === "added" ? (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className={secondaryBtn}>
              Keep styling
            </button>
            <Link href="/cart" className={secondaryBtn}>
              View bag
            </Link>
            <Link href="/checkout" className={primaryBtn}>
              Continue to checkout <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : null
      }
    >
      {state === "checking" && (
        <p className="flex items-center gap-3 py-8 text-sm text-[#BFB5A7]" role="status">
          <Loader2 className="h-4 w-4 animate-spin text-[#C6A36A]" /> Checking current prices, stock and rental dates…
        </p>
      )}
      {state === "error" && (
        <p className="flex items-start gap-3 py-6 text-sm text-red-200" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> Availability could not be checked right now, so nothing was added. Please try again.
        </p>
      )}
      {state === "added" && (
        <div className="space-y-4 py-2 text-sm font-light text-[#CFC6B8]">
          <p className="flex items-start gap-3">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A36A]" />
            {addedCount} piece{addedCount === 1 ? " is" : "s are"} in your bag. Rental dates are held when you check out, while you pay.
          </p>
          {skipped.length > 0 && <p className="text-[0.8rem] text-[#BFB5A7]">{skipped.length} piece{skipped.length === 1 ? " stays" : "s stay"} in your look and {skipped.length === 1 ? "was" : "were"} not added.</p>}
        </div>
      )}
      {state === "review" && (
        <div className="space-y-6">
          {look.eventDate && (
            <p className="text-[0.75rem] text-[#BFB5A7]">
              Rental pieces for <span className="text-[#F6F0E8]">{formatReadableDate(look.eventDate)}</span>, {look.durationDays} days. Checked just now; nothing is reserved until you place the order.
            </p>
          )}
          {ready.length > 0 && (
            <section>
              <h3 className="mb-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">Will be added ({ready.length})</h3>
              <ul className="divide-y divide-[#F6F0E8]/10 border-y border-[#F6F0E8]/10">
                {ready.map((r) => (
                  <li key={r.key} className="flex items-start justify-between gap-4 py-3">
                    <span className="min-w-0">
                      <span className="block text-sm text-[#F6F0E8]">{r.name}</span>
                      <span className="block text-[0.7rem] text-[#BFB5A7]">{r.detail}</span>
                      {r.priceNote && <span className="block text-[0.7rem] text-[#DEC292]">{r.priceNote}</span>}
                    </span>
                    <span className="shrink-0 text-right font-numeral text-sm">
                      {formatINR(r.amount ?? 0)}
                      {r.deposit ? <span className="block text-[0.66rem] text-[#BFB5A7]">+ {formatINR(r.deposit)} deposit</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
              <dl className="mt-3 space-y-1 text-[0.78rem]">
                <div className="flex justify-between"><dt className="text-[#BFB5A7]">Rental charges</dt><dd className="font-numeral">{formatINR(rental)}</dd></div>
                <div className="flex justify-between"><dt className="text-[#BFB5A7]">Purchase charges</dt><dd className="font-numeral">{formatINR(purchase)}</dd></div>
                <div className="flex justify-between"><dt className="text-[#BFB5A7]">Refundable deposits (held separately)</dt><dd className="font-numeral">{formatINR(deposits)}</dd></div>
              </dl>
            </section>
          )}
          {skipped.length > 0 && (
            <section>
              <h3 className="mb-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#BFB5A7]">Not added ({skipped.length})</h3>
              <ul className="divide-y divide-[#F6F0E8]/10 border-y border-[#F6F0E8]/10">
                {skipped.map((r) => (
                  <li key={r.key} className="flex items-start gap-3 py-3">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DEC292]" />
                    <span className="min-w-0">
                      <span className="block text-sm text-[#F6F0E8]">{r.name}</span>
                      <span className="block text-[0.7rem] text-[#BFB5A7]">
                        {r.detail} — {r.reason}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[0.7rem] text-[#BFB5A7]">These stay in your look so you can fix or replace them.</p>
            </section>
          )}
        </div>
      )}
    </Modal>
  );
}
