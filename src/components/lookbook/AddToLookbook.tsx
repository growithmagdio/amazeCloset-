"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Layers } from "lucide-react";
import { ListingMode, Product, RentalDuration, Vendor } from "@/lib/types";
import { cn } from "@/lib/format";
import { MAX_LOOKS, defaultMode, fitSize, toLookProduct } from "@/lib/lookbook";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { Field, inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { Modal } from "./Modal";

const NEW = "__new__";

/**
 * "Add to Lookbook" for product pages and quick view. Places the piece in
 * its slot (replacing what was there) with the mode and size the customer
 * already chose. The look's event date is filled from the product page
 * only if the look has none yet.
 */
export function AddToLookbook({
  product,
  vendor,
  mode,
  size,
  eventDate,
  durationDays,
  tone = "dark",
  onAdded,
}: {
  product: Product;
  vendor?: Vendor;
  mode: ListingMode;
  size?: string;
  eventDate?: string;
  durationDays?: RentalDuration;
  tone?: "dark" | "light";
  onAdded?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex w-full items-center justify-center gap-2 py-3 text-[0.64rem] uppercase tracking-[0.22em] transition-colors cursor-pointer",
          tone === "dark" ? "text-[#DEC292] hover:text-[#C6A36A]" : "text-[#431A28] hover:text-[#100D0D]"
        )}
      >
        <Layers className="h-3.5 w-3.5" /> Add to Lookbook
      </button>
      {open && (
        <AddDialog
          product={product}
          vendor={vendor}
          mode={mode}
          size={size}
          eventDate={eventDate}
          durationDays={durationDays}
          onClose={() => setOpen(false)}
          onAdded={onAdded}
        />
      )}
    </>
  );
}

function AddDialog({
  product,
  vendor,
  mode,
  size,
  eventDate,
  durationDays,
  onClose,
  onAdded,
}: {
  product: Product;
  vendor?: Vendor;
  mode: ListingMode;
  size?: string;
  eventDate?: string;
  durationDays?: RentalDuration;
  onClose: () => void;
  onAdded?: () => void;
}) {
  const { showToast } = useApp();
  const lb = useLookbooks();
  const lp = useMemo(() => toLookProduct(product, vendor ? { [vendor.id]: vendor } : {}), [product, vendor]);
  const [bookId, setBookId] = useState<string>(lb.lookbooks[0]?.id ?? NEW);
  const book = lb.lookbooks.find((b) => b.id === bookId);
  const [lookId, setLookId] = useState<string>(book?.looks[0]?.id ?? NEW);
  const [newBookName, setNewBookName] = useState("My Lookbook");
  const [done, setDone] = useState<{ bookId: string; lookId: string; lookName: string; replaced?: string } | null>(null);

  const look = book?.looks.find((l) => l.id === lookId);
  const existing = look?.items.find((i) => i.slotId === lp.slotId);
  const finalMode = defaultMode(lp, mode);
  const finalSize = fitSize(lp, finalMode, size);

  const add = () => {
    let targetBook = bookId;
    let targetLook = lookId;
    let lookName = look?.name ?? "Look A";
    if (bookId === NEW) {
      const ids = lb.createLookbook(newBookName.trim() || "My Lookbook");
      targetBook = ids.lookbookId;
      targetLook = ids.lookId;
      lookName = "Look A";
    } else if (lookId === NEW) {
      const id = lb.addLook(bookId);
      if (!id) {
        showToast(`A lookbook can hold up to ${MAX_LOOKS} looks.`, "error");
        return;
      }
      targetLook = id;
      lookName = `Look ${String.fromCharCode(65 + (book?.looks.length ?? 0))}`;
    }
    lb.placeItem(targetBook, targetLook, {
      slotId: lp.slotId,
      source: "CATALOGUE",
      productId: lp.id,
      mode: finalMode,
      size: finalSize,
      snapshot: { name: lp.name, designer: lp.designer, vendorName: lp.vendorName, image: lp.image },
    });
    const target = lb.lookbooks.find((b) => b.id === targetBook)?.looks.find((l) => l.id === targetLook);
    if (finalMode === "RENT" && eventDate && !target?.eventDate) {
      lb.updateLook(targetBook, targetLook, { eventDate, durationDays: durationDays ?? 3 });
    }
    setDone({ bookId: targetBook, lookId: targetLook, lookName, replaced: existing && existing.productId !== lp.id ? existing.snapshot.name : undefined });
    showToast(`${lp.name} added to ${lookName}.`);
    onAdded?.();
  };

  return (
    <Modal
      open
      onClose={onClose}
      eyebrow="Lookbook"
      title={done ? "Added to your look" : "Add to Lookbook"}
      footer={
        done ? (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className={secondaryBtn}>
              Keep browsing
            </button>
            <Link href={`/lookbook/${done.bookId}?look=${done.lookId}`} className={primaryBtn}>
              Open lookbook
            </Link>
          </div>
        ) : (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className={secondaryBtn}>
              Cancel
            </button>
            <button type="button" onClick={add} className={primaryBtn}>
              Add to look
            </button>
          </div>
        )
      }
    >
      {done ? (
        <p className="flex items-start gap-3 text-sm font-light text-[#CFC6B8]">
          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A36A]" />
          <span>
            {lp.name} is in “{done.lookName}”{done.replaced ? `, replacing ${done.replaced}` : ""}. Nothing is reserved until you add the look to your bag and place the order.
          </span>
        </p>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-[#CFC6B8]">
            <span className="text-[#F6F0E8]">{lp.name}</span> · {finalMode === "BUY" ? "Buy" : "Rent"}
            {finalSize ? ` · ${finalSize}` : " · size chosen in the lookbook"}
          </p>
          {lb.lookbooks.length > 0 && (
            <Field label="Lookbook" htmlFor="atl-book">
              <select
                id="atl-book"
                value={bookId}
                onChange={(e) => {
                  setBookId(e.target.value);
                  const b = lb.lookbooks.find((x) => x.id === e.target.value);
                  setLookId(b?.looks[0]?.id ?? NEW);
                }}
                className={inputCls}
              >
                {lb.lookbooks.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
                <option value={NEW}>+ New lookbook</option>
              </select>
            </Field>
          )}
          {bookId === NEW ? (
            <Field label="New lookbook name" htmlFor="atl-new">
              <input id="atl-new" value={newBookName} onChange={(e) => setNewBookName(e.target.value)} maxLength={60} className={inputCls} />
            </Field>
          ) : (
            <Field label="Look" htmlFor="atl-look">
              <select id="atl-look" value={lookId} onChange={(e) => setLookId(e.target.value)} className={inputCls}>
                {book?.looks.map((l, i) => (
                  <option key={l.id} value={l.id}>
                    {String.fromCharCode(65 + i)} · {l.name}
                  </option>
                ))}
                {(book?.looks.length ?? 0) < MAX_LOOKS && <option value={NEW}>+ New look</option>}
              </select>
            </Field>
          )}
          {existing && existing.productId !== lp.id && (
            <p className="text-[0.75rem] text-[#DEC292]">This replaces {existing.snapshot.name} in that look.</p>
          )}
          {existing && existing.productId === lp.id && <p className="text-[0.75rem] text-[#BFB5A7]">This piece is already in that look; your choice of Rent or Buy and size will be updated.</p>}
        </div>
      )}
    </Modal>
  );
}
