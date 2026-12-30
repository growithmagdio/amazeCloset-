"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Plus } from "lucide-react";
import { Product, Vendor } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { canBuy, canRent } from "@/lib/marketplace";
import { slotIdForProduct } from "@/lib/lookbook";
import { minEventDate } from "@/lib/event-plan";
import { newId } from "@/lib/lookbook/store";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { Modal } from "./Modal";

export const LOOKBOOK_OCCASIONS = ["Wedding guest", "Bride", "Groom", "Engagement", "Sangeet", "Mehendi", "Haldi", "Reception", "Festive dinner", "Everyday edit"];

/** The look a new piece goes into: the most recently changed one */
const latestLook = <T extends { updatedAt: string }>(looks: T[]) => [...looks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];

/**
 * "Add to a lookbook" card opened from a product card: put the piece into a
 * lookbook the customer already has, or start a new one for an occasion.
 */
export function QuickAddToLookbook({
  product,
  vendor,
  view = "ALL",
  onClose,
}: {
  product: Product;
  vendor?: Vendor;
  view?: "ALL" | "RENT" | "BUY";
  onClose: () => void;
}) {
  const { lookbooks, createLookbook, placeItem } = useLookbooks();
  const [tab, setTab] = useState<"existing" | "new">(lookbooks.length ? "existing" : "new");
  const [bookId, setBookId] = useState(lookbooks[0]?.id ?? "");
  const book = lookbooks.find((b) => b.id === bookId);
  const [lookId, setLookId] = useState(book ? latestLook(book.looks)?.id ?? "" : "");
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState(LOOKBOOK_OCCASIONS[0]);
  const [eventDate, setEventDate] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ lookbookId: string; lookId: string; bookName: string; lookName: string; replaced?: string } | null>(null);

  const rentable = canRent(product);
  const buyable = canBuy(product);
  const mode = buyable && (!rentable || view === "BUY") ? "BUY" : "RENT";
  const price = mode === "BUY" ? formatINR(product.purchasePrice ?? 0) : `${formatINR(product.rentalPrice3Day)} / 3 days`;
  const slotId = useMemo(() => slotIdForProduct(product), [product]);
  const look = book?.looks.find((l) => l.id === lookId) ?? (book ? latestLook(book.looks) : undefined);
  const inSlot = look?.items.find((i) => i.slotId === slotId);
  const already = inSlot?.productId === product.id;
  const min = minEventDate();

  const item = {
    slotId,
    source: "CATALOGUE" as const,
    productId: product.id,
    mode: mode as "RENT" | "BUY",
    size: product.sizes.length === 1 ? product.sizes[0].size : undefined,
    snapshot: { name: product.name, designer: product.designer, vendorName: vendor?.name, image: product.images[0] },
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (tab === "new") {
      if (name.trim().length < 2) return setError("Give it a name, for example “A celebration in Jaipur”.");
      if (eventDate && eventDate < min) return setError(`Rentals need at least 3 days for delivery. Choose ${formatReadableDate(min)} or later.`);
      const ids = createLookbook(name.trim().slice(0, 60), occasion, { ...(eventDate ? { eventDate } : {}), items: [{ ...item, id: newId("li"), addedAt: new Date().toISOString() }] });
      setDone({ ...ids, bookName: name.trim(), lookName: "Look A" });
      return;
    }
    if (!book || !look) return setError("Choose a lookbook.");
    placeItem(book.id, look.id, item);
    setDone({ lookbookId: book.id, lookId: look.id, bookName: book.name, lookName: look.name, replaced: inSlot && !already ? inSlot.snapshot.name : undefined });
  };

  if (done) {
    return (
      <Modal open onClose={onClose} eyebrow="Saved for the occasion" title="Added to your lookbook">
        <div className="space-y-5 text-sm" data-testid="quick-add-done">
          <p className="flex items-start gap-3 text-[#CFC6B8]">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A36A]" />
            <span>
              <span className="text-[#F6F0E8]">{product.name}</span> is in <span className="text-[#F6F0E8]">{done.bookName}</span>
              {done.replaced ? `, in place of ${done.replaced}.` : "."}
            </span>
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className={secondaryBtn}>
              Keep browsing
            </button>
            <Link href={`/lookbook/${done.lookbookId}?look=${done.lookId}`} className={primaryBtn} onClick={onClose}>
              Open lookbook
            </Link>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      eyebrow="A considered edit"
      title="Add to a lookbook"
      footer={
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7] hover:text-[#F6F0E8] cursor-pointer">
            Cancel
          </button>
          <button type="submit" form="quick-lookbook-form" className={primaryBtn} disabled={tab === "existing" && already}>
            <Plus className="h-3.5 w-3.5" /> Add to Lookbook
          </button>
        </div>
      }
    >
      <form id="quick-lookbook-form" onSubmit={submit} noValidate className="space-y-5" data-testid="quick-add-lookbook">
        <p className="-mt-2 text-sm text-[#BFB5A7]">
          {product.name} · <span className="font-numeral">{price}</span>
        </p>
        <div className="flex gap-6 border-b border-[#F6F0E8]/10" role="tablist" aria-label="Lookbook">
          {(
            [
              ["existing", "Choose existing"],
              ["new", "Create new"],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              disabled={k === "existing" && lookbooks.length === 0}
              onClick={() => {
                setTab(k);
                setError("");
              }}
              className={cn(
                "-mb-px border-b-2 pb-2.5 text-sm transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40",
                tab === k ? "border-[#C6A36A] text-[#F6F0E8]" : "border-transparent text-[#BFB5A7] hover:text-[#F6F0E8]"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "existing" ? (
          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">Your lookbooks</span>
              <select
                value={bookId}
                onChange={(e) => {
                  setBookId(e.target.value);
                  const b = lookbooks.find((x) => x.id === e.target.value);
                  setLookId(b ? latestLook(b.looks)?.id ?? "" : "");
                }}
                className={inputCls}
                aria-label="Your lookbooks"
              >
                {lookbooks.map((b) => {
                  const date = b.looks.map((l) => l.eventDate).filter(Boolean).sort()[0];
                  return (
                    <option key={b.id} value={b.id}>
                      {[b.name, b.occasion, date && formatReadableDate(date)].filter(Boolean).join(" · ")}
                    </option>
                  );
                })}
              </select>
            </label>
            {book && book.looks.length > 1 && (
              <label className="block space-y-2">
                <span className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">Look</span>
                <select value={look?.id ?? ""} onChange={(e) => setLookId(e.target.value)} className={inputCls} aria-label="Look">
                  {book.looks.map((l, i) => (
                    <option key={l.id} value={l.id}>
                      Look {String.fromCharCode(65 + i)} · {l.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {already ? (
              <p className="text-[0.75rem] text-[#C6A36A]">Already in {look?.name}.</p>
            ) : inSlot ? (
              <p className="text-[0.75rem] text-[#DEC292]">This replaces {inSlot.snapshot.name} in {look?.name}.</p>
            ) : null}
          </div>
        ) : (
          <div className="space-y-4">
            <label className="block space-y-2">
              <span className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">Occasion or project name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder="e.g. A celebration in Jaipur" className={inputCls} aria-label="Occasion or project name" autoFocus />
            </label>
            <label className="block space-y-2">
              <span className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">Occasion</span>
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className={inputCls} aria-label="Occasion">
                {LOOKBOOK_OCCASIONS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-2">
              <span className="text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                Event date <span className="normal-case tracking-normal text-[#BFB5A7]">(optional)</span>
              </span>
              <input type="date" min={min} value={eventDate} onChange={(e) => setEventDate(e.target.value)} className={`${inputCls} [color-scheme:dark]`} aria-label="Event date" />
            </label>
          </div>
        )}
        {error && (
          <p role="alert" className="text-[0.75rem] text-red-300">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
