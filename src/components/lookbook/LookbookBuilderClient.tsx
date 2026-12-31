"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Share2,
  ShoppingBag,
} from "lucide-react";
import { CategoryNode, Look, LookItem, RentalDuration, WardrobeItem } from "@/lib/types";
import { cn, formatINR, formatReadableDate, getMinSelectableEventDate } from "@/lib/format";
import {
  LookProduct,
  LookSlot,
  MAX_LOOKS,
  MIN_EVENT_LEAD_DAYS,
  allSlots,
  defaultMode,
  fitSize,
  itemImage,
  itemName,
  lookTotals,
  missingDetails,
  sizesFor,
  visibleSlots,
  wardrobeSlots,
} from "@/lib/lookbook";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { useEventPlan } from "@/lib/event-plan";
import { inputCls, panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { LookBoard, PieceImage } from "./LookBoard";
import { SelectionTray, TrayGroup, groupOfSlot } from "./SelectionTray";
import { WardrobeForm } from "./WardrobeForm";
import { Modal } from "./Modal";
import { AddLookToBagDialog } from "./AddLookToBagDialog";
import { RequestDialog } from "./RequestDialog";
import { ShareLookDialog } from "./ShareLook";
import { ConfirmDialog, LookbookNameDialog, LookNameDialog } from "./Dialogs";
import { hasSizeChart } from "@/lib/custom-fit";
import { CustomFitDialog, CustomFitNote } from "@/components/catalog/CustomFitDialog";

const timeOf = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

export function LookbookBuilderClient({
  lookbookId,
  products,
  categories,
}: {
  lookbookId: string;
  products: LookProduct[];
  categories: CategoryNode[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const { showToast } = useApp();
  const lb = useLookbooks();
  const { ready, lookbooks, wardrobe, saveError } = lb;

  const productsById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const wardrobeById = useMemo(() => Object.fromEntries(wardrobe.map((w) => [w.id, w])), [wardrobe]);
  const slotOrder = useMemo(() => Object.fromEntries(allSlots(categories).map((s) => [s.id, s.order])), [categories]);
  const ownSlots = useMemo(() => wardrobeSlots(categories), [categories]);

  const book = lookbooks.find((b) => b.id === lookbookId);
  const lookId = params.get("look");
  const look = book?.looks.find((l) => l.id === lookId) ?? book?.looks[0];

  const [tray, setTray] = useState<TrayGroup>("outfit");
  const [notesOpen, setNotesOpen] = useState(false);
  const [addingOwned, setAddingOwned] = useState(false);
  const [dialog, setDialog] = useState<null | "book" | "look" | "delete-look" | "bag" | "request" | "share">(null);
  const [checking, setChecking] = useState(false);
  const { plan, expired: planExpired } = useEventPlan();

  if (!ready) return <LoadingFrame />;
  if (!book) {
    return (
      <LookbookFrame title="Lookbook not found" crumbs={[{ label: "My Lookbooks", href: "/lookbook" }]}>
        <p className="max-w-xl text-sm font-light text-[#BFB5A7]">
          This lookbook is not saved in this browser, or it belongs to another account. Until the backend is connected, lookbooks stay on the device where they were made.
        </p>
        <Link href="/lookbook" className={cn(primaryBtn, "mt-6")}>
          My Lookbooks
        </Link>
      </LookbookFrame>
    );
  }

  const selectLook = (id: string) => router.replace(`/lookbook/${book.id}?look=${id}`, { scroll: false });

  if (!look) {
    return (
      <LookbookFrame title={book.name} crumbs={[{ label: "My Lookbooks", href: "/lookbook" }, { label: book.name }]}>
        <p className="text-sm text-[#BFB5A7]">This lookbook has no looks yet.</p>
        <button
          type="button"
          className={cn(primaryBtn, "mt-6")}
          onClick={() => {
            const id = lb.addLook(book.id);
            if (id) selectLook(id);
          }}
        >
          <Plus className="h-3.5 w-3.5" /> New look
        </button>
      </LookbookFrame>
    );
  }

  const usedSlots = [...look.items.map((i) => i.slotId), ...wardrobe.map((w) => w.slotId)];
  const slots: LookSlot[] = visibleSlots(categories, products, usedSlots);
  const bySlot = Object.fromEntries(look.items.map((i) => [i.slotId, i])) as Record<string, LookItem>;
  const items = [...look.items].sort((a, b) => (slotOrder[a.slotId] ?? 99) - (slotOrder[b.slotId] ?? 99));
  const totals = lookTotals(look, productsById);
  const check = lb.currentCheck(look);
  const catalogueItems = look.items.filter((i) => i.source === "CATALOGUE");
  const needs = catalogueItems.filter((i) => missingDetails(i, look, i.productId ? productsById[i.productId] : undefined));
  const lookIndex = book.looks.findIndex((l) => l.id === look.id);
  const minDate = getMinSelectableEventDate(MIN_EVENT_LEAD_DAYS);
  const slotLabel = (id: string) => slots.find((s) => s.id === id)?.label ?? ownSlots.find((s) => s.id === id)?.label ?? "Piece";

  const pickProduct = (p: LookProduct) => {
    const existing = bySlot[p.slotId];
    const mode = defaultMode(p, existing?.source === "CATALOGUE" ? existing.mode : undefined);
    lb.placeItem(book.id, look.id, {
      slotId: p.slotId,
      source: "CATALOGUE",
      productId: p.id,
      mode,
      size: fitSize(p, mode, existing?.size),
      snapshot: { name: p.name, designer: p.designer, vendorName: p.vendorName, image: p.image },
    });
    showToast(existing ? `${slotLabel(p.slotId)} replaced with ${p.name}.` : `${p.name} added to ${look.name}.`);
  };

  const pickOwned = (w: WardrobeItem) => {
    lb.placeItem(book.id, look.id, {
      slotId: w.slotId,
      source: "WARDROBE",
      wardrobeItemId: w.id,
      snapshot: { name: w.name },
    });
    showToast(`${w.name} added to ${look.name}.`);
  };

  const runCheck = async () => {
    setChecking(true);
    try {
      await lb.checkLook(look);
    } catch {
      showToast("Availability could not be checked right now. Please try again.", "error");
    } finally {
      setChecking(false);
    }
  };

  const checkedOk = check ? catalogueItems.filter((i) => check.results[i.id]?.status === "AVAILABLE").length : 0;

  const isSaved = !!look.savedAt && look.savedAt >= look.updatedAt;
  const coreSlots = ["outfit", "jewellery", "bag", "footwear"].filter((g) => g === "outfit" || g === "jewellery" || slots.some((x) => x.id === g));
  const trayFor = (slotId: string) => groupOfSlot(slots.find((x) => x.id === slotId) ?? ownSlots.find((x) => x.id === slotId));
  const openTray = (slotId: string) => {
    setTray(trayFor(slotId));
    if (typeof window !== "undefined" && window.innerWidth < 1024) document.getElementById("selection-tray")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const rowsByCore = (core: string) =>
    items.filter((i) => {
      const g = i.source === "WARDROBE" ? trayFor(i.slotId) : trayFor(i.slotId);
      return core === "jewellery" ? g === "jewellery" : g === core;
    });
  const otherItems = items.filter((i) => !coreSlots.includes(trayFor(i.slotId)));
  const coreLabel: Record<string, string> = { outfit: "Garment", jewellery: "Jewellery", bag: "Bag", footwear: "Footwear" };

  const save = () => {
    lb.saveLook(book.id, look.id);
    showToast(`${look.name} saved. No items reserved.`);
  };

  const row = (item: LookItem) => (
    <PieceRow
      key={item.id}
      item={item}
      look={look}
      slotLabel={slotLabel(item.slotId)}
      product={item.productId ? productsById[item.productId] : undefined}
      wardrobe={wardrobeById}
      products={productsById}
      result={check?.results[item.id]?.status}
      resultMessage={check?.results[item.id]?.message}
      onChange={() => openTray(item.slotId)}
      onRemove={() => {
        lb.removeItem(book.id, look.id, item.id);
        showToast(`${itemName(item, wardrobeById)} removed from ${look.name}.`);
      }}
      onUpdate={(patch) => lb.updateItem(book.id, look.id, item.id, patch)}
    />
  );

  return (
    <LookbookFrame
      eyebrow="Personal Lookbook"
      crumbs={[{ label: "My Lookbooks", href: "/lookbook" }, { label: book.name }]}
      title={book.name}
      intro={
        <>
          {book.occasion && <span className="text-[#DEC292]">{book.occasion} · </span>}
          Build, personalise and compare complete outfits.
          {book.notes && <span className="mt-2 block text-[0.8rem] italic text-[#BFB5A7]" data-testid="lookbook-notes">“{book.notes}”</span>}
        </>
      }
      actions={
        <>
          <button type="button" onClick={() => setDialog("book")} className={secondaryBtn}>
            Edit name
          </button>
          <Link href={`/lookbook/${book.id}/compare`} className={primaryBtn} data-testid="compare-looks-link">
            Compare looks
          </Link>
        </>
      }
    >
      {/* Look tabs */}
      <div className="-mx-6 mb-6 flex gap-2 overflow-x-auto px-6 pb-1 no-scrollbar md:mx-0 md:px-0" role="tablist" aria-label="Looks">
        {book.looks.map((l, i) => {
          const active = l.id === look.id;
          return (
            <button
              key={l.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectLook(l.id)}
              className={cn(
                "min-w-[132px] shrink-0 border px-4 py-2.5 text-left transition-colors cursor-pointer",
                active ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/12 bg-[#161212] hover:border-[#C6A36A]/50"
              )}
            >
              <span className={cn("block text-[0.72rem] font-medium", active ? "text-[#100D0D]" : "text-[#F6F0E8]")}>
                Look {String.fromCharCode(65 + i)}
                {l.savedAt && <Check className="ml-1 inline h-3 w-3" aria-label="saved" />}
              </span>
              <span className={cn("block max-w-[170px] truncate text-[0.62rem]", active ? "text-[#100D0D]/75" : "text-[#BFB5A7]")}>{l.name}</span>
            </button>
          );
        })}
        {book.looks.length < MAX_LOOKS && (
          <button
            type="button"
            onClick={() => {
              const id = lb.addLook(book.id);
              if (id) {
                selectLook(id);
                showToast("New look created. Start with an outfit.");
              }
            }}
            className="inline-flex shrink-0 items-center gap-2 border border-[#F6F0E8]/12 bg-[#161212] px-5 py-2.5 text-[0.7rem] text-[#CFC6B8] hover:border-[#C6A36A]/60 hover:text-[#C6A36A] cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" /> New look
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_minmax(0,1fr)_320px] xl:grid-cols-[280px_minmax(0,1fr)_350px]">
        {/* Selection tray */}
        <aside id="selection-tray" className="order-2 scroll-mt-28 lg:order-none lg:sticky lg:top-28 lg:self-start" aria-label="Selection tray">
          <SelectionTray
            group={tray}
            onGroup={setTray}
            slots={slots}
            products={products}
            wardrobe={wardrobe}
            items={look.items}
            durationDays={look.durationDays}
            onUse={pickProduct}
            onUseOwned={pickOwned}
            onAddOwned={() => setAddingOwned(true)}
          />
        </aside>

        {/* Board */}
        <section className="order-1 lg:order-none" aria-label="Look board">
          <div className={cn(panelCls, "p-5 md:p-6")}>
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[0.58rem] uppercase tracking-[0.22em] text-[#BFB5A7]">Look {String.fromCharCode(65 + lookIndex)}</p>
                <h2 className="font-editorial text-3xl md:text-4xl font-light break-words">{look.name}</h2>
              </div>
              <button type="button" onClick={() => setDialog("look")} className="shrink-0 border border-[#F6F0E8]/15 px-3 py-2 text-[0.62rem] text-[#CFC6B8] hover:border-[#C6A36A] hover:text-[#C6A36A] cursor-pointer">
                Edit name
              </button>
            </div>

            <LookBoard look={look} slots={slots} products={productsById} wardrobe={wardrobeById} onSlot={openTray} />
            <div className="mt-3 flex items-center justify-between gap-3 text-[0.66rem] text-[#BFB5A7]">
              <span>Styling reference · not a virtual try-on</span>
              <button type="button" onClick={() => setNotesOpen((v) => !v)} className="text-[#C6A36A] hover:text-[#DEC292] cursor-pointer" aria-expanded={notesOpen}>
                + Photo / notes
              </button>
            </div>
            {notesOpen && (
              <div className="mt-3 space-y-1.5">
                <label htmlFor="look-notes" className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                  Styling notes
                </label>
                <textarea
                  id="look-notes"
                  rows={3}
                  maxLength={600}
                  value={look.notes ?? ""}
                  onChange={(e) => lb.updateLook(book.id, look.id, { notes: e.target.value })}
                  placeholder="Hairstyle, dupatta drape, fit questions…"
                  className={inputCls}
                />
                <p className="text-[0.64rem] text-[#BFB5A7]">
                  Add your own pieces with photos from the{" "}
                  <button type="button" className="text-[#C6A36A] underline-offset-4 hover:underline cursor-pointer" onClick={() => setTray("owned")}>
                    Owned
                  </button>{" "}
                  tab.
                </p>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#F6F0E8]/10 pt-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="look-date" className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                  <CalendarDays className="h-3.5 w-3.5" /> Event date
                </label>
                <input
                  id="look-date"
                  type="date"
                  min={minDate}
                  value={look.eventDate ?? ""}
                  onChange={(e) => lb.updateLook(book.id, look.id, { eventDate: e.target.value || undefined })}
                  className={`${inputCls} [color-scheme:dark]`}
                />
                {plan && !planExpired && (look.eventDate !== plan.eventDate || look.durationDays !== plan.durationDays) && (
                  <p className="text-[0.7rem] text-[#BFB5A7]" data-testid="look-date-offer">
                    Your saved event date is {formatReadableDate(plan.eventDate)}, {plan.durationDays} days.{" "}
                    <button
                      type="button"
                      onClick={() => {
                        lb.updateLook(book.id, look.id, { eventDate: plan.eventDate, durationDays: plan.durationDays });
                        showToast(`${look.name} now uses ${formatReadableDate(plan.eventDate)}, ${plan.durationDays} days.`);
                      }}
                      className="text-[#C6A36A] underline-offset-4 hover:underline cursor-pointer"
                    >
                      Use it for this look
                    </button>
                  </p>
                )}
                {look.eventDate && look.eventDate < minDate && (
                  <p className="text-[0.7rem] text-red-300">This date is too soon for rental delivery. Choose {formatReadableDate(minDate)} or later.</p>
                )}
              </div>
              <div className="space-y-1.5">
                <span className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">Rental duration</span>
                <div className="grid grid-cols-3 gap-2">
                  {([3, 5, 7] as RentalDuration[]).map((d) => (
                    <button
                      key={d}
                      type="button"
                      aria-pressed={look.durationDays === d}
                      onClick={() => lb.updateLook(book.id, look.id, { durationDays: d })}
                      className={cn(
                        "border py-3 text-xs transition-colors cursor-pointer",
                        look.durationDays === d ? "border-[#C6A36A] bg-[#C6A36A]/15 text-[#F6F0E8]" : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]/50"
                      )}
                    >
                      {d} days
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Outfit details */}
        <section className="order-3 lg:order-none" aria-label="Outfit details">
          <div className={cn(panelCls, "lg:sticky lg:top-28")} data-testid="outfit-details">
            <div className="flex items-baseline justify-between border-b border-[#F6F0E8]/10 px-5 py-4">
              <h2 className="text-sm font-medium text-[#F6F0E8]">Outfit details</h2>
              <span className="text-[0.62rem] text-[#BFB5A7]">
                {totals.pieces} piece{totals.pieces === 1 ? "" : "s"}
              </span>
            </div>

            {coreSlots.map((core) => {
              const list = rowsByCore(core);
              return (
                <div key={core} data-testid={`piece-group-${core === "outfit" ? "outfit" : core === "jewellery" ? "jewellery" : core}`}>
                  {list.length ? (
                    <ul className="divide-y divide-[#F6F0E8]/10 border-b border-[#F6F0E8]/10">{list.map(row)}</ul>
                  ) : (
                    <button type="button" onClick={() => setTray(core as TrayGroup)} className="flex w-full items-center gap-3 border-b border-[#F6F0E8]/10 px-5 py-3 text-left hover:bg-[#1C1818] cursor-pointer" data-testid={`empty-${core}`}>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-dashed border-[#F6F0E8]/20 text-[#BFB5A7]">
                        <Plus className="h-4 w-4" />
                      </span>
                      <span>
                        <span className="block text-[0.78rem] text-[#F6F0E8]">{coreLabel[core]}</span>
                        <span className="text-[0.66rem] text-[#C6A36A] underline underline-offset-4">Choose item</span>
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
            {otherItems.length > 0 && (
              <div data-testid="piece-group-accessories">
                <ul className="divide-y divide-[#F6F0E8]/10 border-b border-[#F6F0E8]/10">{otherItems.map(row)}</ul>
              </div>
            )}
            {totals.ownedCount > 0 && <span className="sr-only" data-testid="piece-group-from-my-wardrobe">Includes pieces from your wardrobe</span>}

            {/* Totals */}
            <div className="px-5 py-5">
              <dl className="space-y-1.5 text-[0.8rem]">
                <TotalRow label={`Rental (${look.durationDays} days)`} value={formatINR(totals.rental)} testId="rental-subtotal" />
                <TotalRow label="Purchase" value={formatINR(totals.purchase)} testId="purchase-subtotal" />
                <TotalRow label="From wardrobe" value={formatINR(0)} testId={totals.ownedCount > 0 ? "owned-subtotal" : undefined} />
              </dl>
              <div className="mt-4 border-t border-[#F6F0E8]/10 pt-4">
                <p className="text-[0.6rem] uppercase tracking-[0.2em] text-[#BFB5A7]">Estimated item spend</p>
                <p className="font-numeral text-4xl text-[#F6F0E8]" data-testid="estimated-spend">
                  {formatINR(totals.estimatedSpend)}
                </p>
              </div>
              <dl className="mt-2 text-[0.8rem]">
                <TotalRow label="Refundable deposit" value={formatINR(totals.deposits)} testId="deposits" />
              </dl>
              <p className="mt-1.5 text-[0.64rem] text-[#BFB5A7]">Fees and taxes confirmed separately. The deposit is returned after the rental comes back.</p>
            </div>

            {/* Availability */}
            {catalogueItems.length > 0 && (
              <div className="border-t border-[#F6F0E8]/10 px-5 py-3" aria-live="polite">
                {needs.length > 0 ? (
                  <p className="flex items-start gap-2 text-[0.7rem] text-[#DEC292]">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {needs.length} piece{needs.length === 1 ? " needs" : "s need"} a size{catalogueItems.some((i) => i.mode !== "BUY") && !look.eventDate ? " or the event date" : ""}.
                  </p>
                ) : check ? (
                  <p className="flex items-start gap-2 text-[0.7rem] text-[#CFC6B8]" data-testid="availability-status">
                    {checkedOk === catalogueItems.length ? <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C6A36A]" /> : <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#DEC292]" />}
                    <span>
                      {checkedOk} of {catalogueItems.length} available{look.eventDate ? ` for ${formatReadableDate(look.eventDate)}` : ""} at {timeOf(check.checkedAt)}.
                    </span>
                  </p>
                ) : (
                  <button type="button" onClick={runCheck} disabled={checking} className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A] hover:text-[#DEC292] disabled:opacity-50 cursor-pointer" data-testid="availability-status">
                    {checking && <Loader2 className="h-3 w-3 animate-spin" />} Check availability
                  </button>
                )}
              </div>
            )}

            <div className="space-y-2.5 border-t border-[#F6F0E8]/10 px-5 py-5">
              <button type="button" onClick={save} disabled={look.items.length === 0} className={cn(primaryBtn, "w-full")} data-testid="save-look">
                {isSaved ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Saved · Save again
                  </>
                ) : (
                  "Save look"
                )}
              </button>
              <button
                type="button"
                className={cn(secondaryBtn, "w-full")}
                disabled={book.looks.length >= MAX_LOOKS}
                onClick={() => {
                  const id = lb.duplicateLook(book.id, look.id);
                  if (id) {
                    selectLook(id);
                    showToast("Look duplicated. Change any piece to try a variation.");
                  }
                }}
              >
                Duplicate look
              </button>
              <button type="button" onClick={() => setDialog("delete-look")} className="w-full py-1 text-center text-[0.66rem] text-[#BFB5A7] underline underline-offset-4 hover:text-red-300 cursor-pointer">
                Delete this look
              </button>
              <p className="text-center text-[0.62rem] text-[#BFB5A7]" aria-live="polite">
                {saveError ? <span className="text-red-300">Not saved: this browser&apos;s storage is full.</span> : "Saving a look does not reserve items."}
              </p>
              {isSaved && (
                <Link href={`/lookbook/${book.id}/compare`} className="flex items-center justify-center gap-2 pt-1 text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A] hover:text-[#DEC292]" data-testid="go-compare">
                  Compare saved looks <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
            <div className="grid grid-cols-3 border-t border-[#F6F0E8]/10 text-[0.58rem] uppercase tracking-[0.16em]">
              <button type="button" data-testid="share-look" onClick={() => setDialog("share")} className="flex flex-col items-center gap-1 py-3 text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
                <Share2 className="h-3.5 w-3.5" /> Share
              </button>
              <button type="button" onClick={() => setDialog("bag")} disabled={catalogueItems.length === 0} className="flex flex-col items-center gap-1 border-x border-[#F6F0E8]/10 py-3 text-[#BFB5A7] hover:text-[#C6A36A] disabled:opacity-40 cursor-pointer" data-testid="add-look-to-bag">
                <ShoppingBag className="h-3.5 w-3.5" /> Add to bag
              </button>
              <button type="button" onClick={() => setDialog("request")} disabled={look.items.length === 0} className="flex flex-col items-center gap-1 py-3 text-[#BFB5A7] hover:text-[#C6A36A] disabled:opacity-40 cursor-pointer">
                <CalendarDays className="h-3.5 w-3.5" /> Styling
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Phone: totals and Save stay in reach */}
      <div className="fixed inset-x-0 bottom-0 z-[90] flex items-center justify-between gap-4 border-t border-[#C6A36A]/25 bg-[#100D0D]/95 px-5 py-3 backdrop-blur lg:hidden">
        <span>
          <span className="block text-[0.55rem] uppercase tracking-[0.2em] text-[#BFB5A7]">Estimated item spend</span>
          <span className="font-numeral text-xl">{formatINR(totals.estimatedSpend)}</span>
          {totals.deposits > 0 && <span className="block text-[0.6rem] text-[#BFB5A7]">+ {formatINR(totals.deposits)} refundable deposit</span>}
        </span>
        <button type="button" onClick={save} disabled={look.items.length === 0} className="inline-flex items-center gap-2 bg-[#C6A36A] px-5 py-3 text-[0.6rem] font-medium uppercase tracking-[0.2em] text-[#100D0D] disabled:opacity-40 cursor-pointer">
          {isSaved ? "Saved · Save again" : "Save look"}
        </button>
      </div>

      {addingOwned && (
        <Modal open onClose={() => setAddingOwned(false)} eyebrow="My wardrobe" title="Add a piece I own">
          <WardrobeForm
            slots={ownSlots}
            onCancel={() => setAddingOwned(false)}
            onDone={(w) => {
              setAddingOwned(false);
              pickOwned(w);
            }}
          />
        </Modal>
      )}

      <LookbookNameDialog open={dialog === "book"} onClose={() => setDialog(null)} book={book} />
      <LookNameDialog open={dialog === "look"} onClose={() => setDialog(null)} bookId={book.id} look={look} />
      <ConfirmDialog
        open={dialog === "delete-look"}
        onClose={() => setDialog(null)}
        title="Delete this look?"
        body={`“${look.name}” and its ${look.items.length} piece${look.items.length === 1 ? "" : "s"} will be removed from this lookbook. Pieces already in your bag stay there.`}
        confirm="Delete look"
        onConfirm={() => {
          const next = book.looks.find((l) => l.id !== look.id);
          lb.deleteLook(book.id, look.id);
          setDialog(null);
          if (next) selectLook(next.id);
          showToast("Look removed.");
        }}
      />
      {dialog === "share" && <ShareLookDialog onClose={() => setDialog(null)} book={book} look={look} />}
      {dialog === "bag" && <AddLookToBagDialog open onClose={() => setDialog(null)} look={look} products={productsById} wardrobe={wardrobeById} />}
      {dialog === "request" && <RequestDialog open onClose={() => setDialog(null)} book={book} look={look} wardrobe={wardrobeById} />}
      <div className="h-20 lg:hidden" aria-hidden />
    </LookbookFrame>
  );
}

function TotalRow({ label, value, testId }: { label: string; value: string; testId?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-[#BFB5A7]">{label}</dt>
      <dd className="font-numeral text-[#F6F0E8]" data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}

function PieceRow({
  item,
  look,
  slotLabel,
  product: p,
  products,
  wardrobe,
  result,
  resultMessage,
  onChange,
  onRemove,
  onUpdate,
}: {
  item: LookItem;
  look: Look;
  slotLabel: string;
  product?: LookProduct;
  products: Record<string, LookProduct>;
  wardrobe: Record<string, WardrobeItem>;
  result?: string;
  resultMessage?: string;
  onChange: () => void;
  onRemove: () => void;
  onUpdate: (patch: Partial<Pick<LookItem, "mode" | "size" | "fit">>) => void;
}) {
  const name = itemName(item, wardrobe);
  const [fitOpen, setFitOpen] = useState(false);
  const owned = item.source === "WARDROBE";
  const mode = item.mode ?? "RENT";
  const missing = missingDetails(item, look, p);

  return (
    <li className="flex gap-4 px-5 py-4 md:px-6" data-testid="look-piece">
      <span className="relative h-24 w-[72px] shrink-0 overflow-hidden bg-[#242020]">
        <PieceImage src={itemImage(item, products, wardrobe)} alt={name} sizes="72px" />
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[0.56rem] uppercase tracking-[0.2em] text-[#C6A36A]">{slotLabel}</p>
            {p ? (
              <Link href={`/products/${p.slug}`} className="block font-editorial text-lg leading-tight text-[#F6F0E8] hover:text-[#DEC292]">
                {name}
              </Link>
            ) : (
              <p className="font-editorial text-lg leading-tight text-[#F6F0E8]">{name}</p>
            )}
            <p className="truncate text-[0.68rem] text-[#BFB5A7]">
              {owned ? "Your own piece · not charged" : p ? `${p.designer}${p.vendorName && p.vendorName !== p.designer ? ` · ${p.vendorName}` : ""}` : "No longer listed"}
            </p>
          </div>
          <div className="shrink-0 text-right">
            {owned ? (
              <p className="font-numeral text-sm">{formatINR(0)}</p>
            ) : p ? (
              mode === "BUY" ? (
                <>
                  <p className="font-numeral text-sm">{formatINR(p.purchasePrice ?? 0)}</p>
                  {p.mrp && p.purchasePrice && p.mrp > p.purchasePrice && <p className="font-numeral text-[0.66rem] text-[#BFB5A7] line-through">{formatINR(p.mrp)}</p>}
                </>
              ) : (
                <>
                  <p className="font-numeral text-sm">{formatINR(p.rentalPrices[look.durationDays])}</p>
                  <p className="text-[0.62rem] text-[#BFB5A7]">+ {formatINR(p.securityDeposit)} deposit</p>
                </>
              )
            ) : null}
          </div>
        </div>

        {p && !owned && (
          <div className="flex flex-wrap items-center gap-2">
            {p.rentable && p.buyable ? (
              <div className="inline-flex border border-[#F6F0E8]/15" role="group" aria-label={`Rent or buy ${name}`}>
                {(["RENT", "BUY"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    aria-pressed={mode === m}
                    onClick={() => {
                      const next = fitSize(p, m, item.size);
                      onUpdate({ mode: m, size: next, ...(next !== item.size ? { fit: undefined } : {}) });
                    }}
                    className={cn("px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.18em] cursor-pointer", mode === m ? "bg-[#C6A36A] text-[#100D0D]" : "text-[#BFB5A7] hover:text-[#F6F0E8]")}
                  >
                    {m === "RENT" ? "Rent" : "Buy"}
                  </button>
                ))}
              </div>
            ) : (
              <span className="border border-[#F6F0E8]/10 px-2.5 py-1.5 text-[0.56rem] uppercase tracking-[0.18em] text-[#BFB5A7]">{p.rentable ? "Rent only" : "Buy only"}</span>
            )}
            <label className="sr-only" htmlFor={`size-${item.id}`}>
              Size for {name}
            </label>
            <select
              id={`size-${item.id}`}
              value={item.fit ? "__fit" : (item.size ?? "")}
              onChange={(e) => {
                if (e.target.value === "__custom" || e.target.value === "__fit") return setFitOpen(true);
                onUpdate({ size: e.target.value || undefined, fit: undefined });
              }}
              className={cn("border bg-[#100D0D] px-2.5 py-1.5 text-[0.7rem] text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none", item.size ? "border-[#F6F0E8]/15" : "border-[#DEC292]/60")}
            >
              <option value="">{sizesFor(p, mode).length ? "Choose size" : "No sizes left"}</option>
              {sizesFor(p, mode).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
              {item.fit && <option value="__fit">Custom fit (from {item.fit.baseSize})</option>}
              {sizesFor(p, mode).length > 0 && hasSizeChart(p) && <option value="__custom">{item.fit ? "Edit my measurements…" : "Custom (my measurements)…"}</option>}
            </select>
            {fitOpen && (
              <CustomFitDialog
                open
                product={p}
                initial={item.fit}
                onClose={() => setFitOpen(false)}
                onSave={(f) => {
                  onUpdate({ size: f.baseSize, fit: f });
                  setFitOpen(false);
                }}
              />
            )}
          </div>
        )}
        {p && !owned && item.fit && <CustomFitNote fit={item.fit} onEdit={() => setFitOpen(true)} />}

        {missing && !owned ? (
          <p className="text-[0.68rem] text-[#DEC292]">{missing}</p>
        ) : result === "AVAILABLE" ? (
          <p className="text-[0.68rem] text-[#C6A36A]">Available{mode === "RENT" && look.eventDate ? " for your dates" : ""}</p>
        ) : result ? (
          <p className="text-[0.68rem] text-red-300">{resultMessage ?? "Not available"}</p>
        ) : null}

        <div className="flex gap-4 text-[0.6rem] uppercase tracking-[0.2em]">
          <button type="button" onClick={onChange} className="text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
            Change
          </button>
          <button type="button" onClick={onRemove} className="text-[#BFB5A7] hover:text-red-300 cursor-pointer">
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
