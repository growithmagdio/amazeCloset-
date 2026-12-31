"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, CalendarDays, Check, Loader2 } from "lucide-react";
import { CategoryNode, LookItem, RentalDuration } from "@/lib/types";
import { cn, computeRentalWindow, formatINR, formatReadableDate, getMinSelectableEventDate } from "@/lib/format";
import { LookProduct, MIN_EVENT_LEAD_DAYS, fitSize, itemImage, itemName, lookTotals, missingDetails, sizesFor, visibleSlots } from "@/lib/lookbook";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { inputCls, panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { LookBoard, PieceImage } from "./LookBoard";
import { buildBagRows } from "./AddLookToBagDialog";
import { CHECKOUT_SCOPE_KEY, CheckoutScope, lineId } from "@/lib/cart";
import { hasSizeChart } from "@/lib/custom-fit";
import { CustomFitDialog, CustomFitNote, CustomSizeButton } from "@/components/catalog/CustomFitDialog";

/**
 * The look the customer picked in Compare, laid out like a product page:
 * rental length, a size for every piece, the event date, then checkout.
 * Pieces are rechecked with the server before they go to the bag.
 */
export function SelectLookClient({ lookbookId, products, categories }: { lookbookId: string; products: LookProduct[]; categories: CategoryNode[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const { addItemsToCart, cart, showToast } = useApp();
  const lb = useLookbooks();
  const { ready, lookbooks, wardrobe } = lb;
  const productsById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const wardrobeById = useMemo(() => Object.fromEntries(wardrobe.map((w) => [w.id, w])), [wardrobe]);
  const [busy, setBusy] = useState(false);
  const [problems, setProblems] = useState<{ name: string; reason: string }[]>([]);
  const [tried, setTried] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [fitFor, setFitFor] = useState<LookItem | null>(null);

  if (!ready) return <LoadingFrame />;
  const book = lookbooks.find((b) => b.id === lookbookId);
  const look = book?.looks.find((l) => l.id === params.get("look")) ?? book?.looks.find((l) => l.savedAt) ?? book?.looks[0];
  if (!book || !look) {
    return (
      <LookbookFrame title="Look not found" crumbs={[{ label: "My Lookbooks", href: "/lookbook" }]}>
        <p className="text-sm text-[#BFB5A7]">This look is not saved in this browser.</p>
        <Link href="/lookbook" className={cn(primaryBtn, "mt-6")}>
          My Lookbooks
        </Link>
      </LookbookFrame>
    );
  }

  const lookIndex = book.looks.findIndex((l) => l.id === look.id);
  const slots = visibleSlots(categories, products, look.items.map((i) => i.slotId));
  const totals = lookTotals(look, productsById);
  const catalogue = look.items.filter((i) => i.source === "CATALOGUE");
  const owned = look.items.filter((i) => i.source === "WARDROBE");
  const hasRentals = catalogue.some((i) => i.mode !== "BUY");
  const minDate = getMinSelectableEventDate(MIN_EVENT_LEAD_DAYS);
  const dateBad = hasRentals && (!look.eventDate || look.eventDate < minDate);
  const missing = catalogue.filter((i) => missingDetails(i, look, i.productId ? productsById[i.productId] : undefined));
  const rentalWindow = look.eventDate && hasRentals ? computeRentalWindow(look.eventDate, look.durationDays) : null;
  const rentalFor = (d: RentalDuration) =>
    catalogue.reduce((s, i) => {
      const p = i.productId ? productsById[i.productId] : undefined;
      return s + (p && i.mode !== "BUY" && p.rentable ? p.rentalPrices[d] : 0);
    }, 0);
  const shown = active ? look.items.find((i) => i.id === active) : look.items.find((i) => i.slotId === "outfit") ?? look.items[0];
  const otherInBag = cart.length;

  const update = (item: LookItem, patch: Partial<Pick<LookItem, "mode" | "size" | "fit">>) => lb.updateItem(book.id, look.id, item.id, patch);

  const proceed = async () => {
    setTried(true);
    setProblems([]);
    if (dateBad || missing.length) return;
    setBusy(true);
    try {
      const check = await lb.checkLook(look);
      const rows = buildBagRows(look, check, productsById, wardrobeById);
      const bad = rows.filter((r) => !r.ok && r.reason && !/your own piece/i.test(r.reason));
      if (bad.length) {
        setProblems(bad.map((r) => ({ name: r.name, reason: r.reason! })));
        return;
      }
      const items = rows.filter((r) => r.ok && r.cartItem).map((r) => r.cartItem!);
      addItemsToCart(items, `${look.name}: ${items.length} piece${items.length === 1 ? "" : "s"} ready for checkout.`);
      // Check out this look only; anything else already in the bag stays there for later
      try {
        const scope: CheckoutScope = { label: look.name, ids: items.map(lineId), backHref: `/lookbook/${book.id}/select?look=${look.id}` };
        sessionStorage.setItem(CHECKOUT_SCOPE_KEY, JSON.stringify(scope));
      } catch {
        // without storage the whole bag is checked out
      }
      router.push("/checkout?look=1");
    } catch {
      showToast("Availability could not be checked right now. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  };

  const fitProduct = fitFor?.productId ? productsById[fitFor.productId] : undefined;
  return (
    <>
    {fitFor && fitProduct && (
      <CustomFitDialog
        open
        product={fitProduct}
        initial={fitFor.fit}
        onClose={() => setFitFor(null)}
        onSave={(f) => {
          update(fitFor, { size: f.baseSize, fit: f });
          setFitFor(null);
        }}
      />
    )}
    <LookbookFrame
      eyebrow="Your selected look"
      crumbs={[
        { label: "My Lookbooks", href: "/lookbook" },
        { label: book.name, href: `/lookbook/${book.id}?look=${look.id}` },
        { label: "Compare", href: `/lookbook/${book.id}/compare` },
        { label: look.name },
      ]}
      title={
        <>
          Make it <span className="italic text-[#DEC292]">yours</span>
        </>
      }
      intro="Choose how long you need it, a size for every piece and your event date. We check everything again before checkout."
      actions={
        <Link href={`/lookbook/${book.id}/compare`} className={secondaryBtn}>
          <ArrowLeft className="h-3.5 w-3.5" /> Back to comparison
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12" data-testid="select-look-page">
        {/* Visual */}
        <section className="lg:col-span-6 space-y-3" aria-label="Look pieces">
          <div className="relative aspect-[4/5] overflow-hidden bg-[#1C1818]">
            {shown ? (
              <PieceImage src={itemImage(shown, productsById, wardrobeById)} alt={itemName(shown, wardrobeById)} sizes="(max-width: 1024px) 100vw, 50vw" className="object-[50%_20%]" />
            ) : null}
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {look.items.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => setActive(i.id)}
                aria-label={`Show ${itemName(i, wardrobeById)}`}
                className={cn("relative h-24 w-20 shrink-0 overflow-hidden border", shown?.id === i.id ? "border-[#C6A36A]" : "border-[#F6F0E8]/10")}
              >
                <PieceImage src={itemImage(i, productsById, wardrobeById)} alt="" sizes="80px" />
              </button>
            ))}
          </div>
          <div className="hidden lg:block">
            <p className="mb-2 mt-6 text-[0.58rem] uppercase tracking-[0.22em] text-[#BFB5A7]">The complete look</p>
            <LookBoard look={look} slots={slots} products={productsById} wardrobe={wardrobeById} compact />
          </div>
        </section>

        {/* Details */}
        <section className="lg:col-span-6 space-y-8" aria-label="Book this look">
          <div>
            <p className="text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">
              Look {String.fromCharCode(65 + lookIndex)} · {book.name}
            </p>
            <h2 className="mt-2 font-editorial text-4xl md:text-5xl font-light leading-tight">{look.name}</h2>
            <p className="mt-2 text-[0.75rem] uppercase tracking-[0.18em] text-[#BFB5A7]">
              {catalogue.length} piece{catalogue.length === 1 ? "" : "s"} from AmazeCloset partners{owned.length ? ` · ${owned.length} of your own` : ""}
            </p>
            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="font-numeral text-5xl text-[#DEC292]" data-testid="select-total">
                {formatINR(totals.estimatedSpend)}
              </span>
              <span className="text-[0.7rem] uppercase tracking-[0.2em] text-[#BFB5A7]">
                {totals.rentCount ? `${look.durationDays}-day rental` : "to buy"}
                {totals.rentCount && totals.buyCount ? " + purchases" : ""}
              </span>
            </div>
            {totals.deposits > 0 && (
              <p className="mt-2 text-sm text-[#CFC6B8]">
                Refundable Security Deposit: <span className="font-numeral text-[#F6F0E8]">{formatINR(totals.deposits)}</span> (returned after atelier inspection)
              </p>
            )}
          </div>

          {hasRentals && (
            <div className="border-t border-[#F6F0E8]/10 pt-6">
              <p className="mb-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">Rental duration</p>
              <div className="grid grid-cols-3 gap-3">
                {([3, 5, 7] as RentalDuration[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    aria-pressed={look.durationDays === d}
                    onClick={() => lb.updateLook(book.id, look.id, { durationDays: d })}
                    className={cn(
                      "border px-3 py-3 text-center transition-colors cursor-pointer",
                      look.durationDays === d ? "border-[#C6A36A] bg-[#C6A36A]/12" : "border-[#F6F0E8]/15 hover:border-[#C6A36A]/50"
                    )}
                  >
                    <span className="block text-sm text-[#F6F0E8]">{d} Days</span>
                    <span className="block font-numeral text-[0.72rem] text-[#C6A36A]">{formatINR(rentalFor(d))}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-[#F6F0E8]/10 pt-6">
            <p className="mb-4 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">Select size for each piece</p>
            <ul className="space-y-5">
              {look.items.map((i) => {
                const p = i.productId ? productsById[i.productId] : undefined;
                const name = itemName(i, wardrobeById);
                if (i.source === "WARDROBE") {
                  return (
                    <li key={i.id} className="flex items-center gap-4">
                      <span className="relative h-16 w-12 shrink-0 overflow-hidden bg-[#242020]">
                        <PieceImage src={itemImage(i, productsById, wardrobeById)} alt={name} sizes="48px" />
                      </span>
                      <span className="text-sm">
                        {name}
                        <span className="block text-[0.7rem] text-[#BFB5A7]">Your own piece · not charged or delivered</span>
                      </span>
                    </li>
                  );
                }
                if (!p) {
                  return (
                    <li key={i.id} className="text-sm text-red-300">
                      {name} is no longer listed and will be left out.
                    </li>
                  );
                }
                const mode = i.mode ?? "RENT";
                const sizes = sizesFor(p, mode);
                const needSize = tried && !i.size;
                return (
                  <li key={i.id} className="flex gap-4" data-testid="select-piece">
                    <span className="relative h-24 w-[72px] shrink-0 overflow-hidden bg-[#242020]">
                      <PieceImage src={p.image} alt={name} sizes="72px" />
                    </span>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-editorial text-lg leading-tight">{name}</p>
                          <p className="text-[0.66rem] text-[#BFB5A7]">{p.vendorName ?? p.designer}</p>
                        </div>
                        <p className="shrink-0 font-numeral text-sm">{formatINR(mode === "BUY" ? p.purchasePrice ?? 0 : p.rentalPrices[look.durationDays])}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {p.rentable && p.buyable ? (
                          <div className="inline-flex border border-[#F6F0E8]/15" role="group" aria-label={`Rent or buy ${name}`}>
                            {(["RENT", "BUY"] as const).map((m) => (
                              <button
                                key={m}
                                type="button"
                                aria-pressed={mode === m}
                                onClick={() => update(i, { mode: m, size: fitSize(p, m, i.size) })}
                                className={cn("px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.18em] cursor-pointer", mode === m ? "bg-[#C6A36A] text-[#100D0D]" : "text-[#BFB5A7] hover:text-[#F6F0E8]")}
                              >
                                {m === "RENT" ? "Rent" : "Buy"}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="border border-[#F6F0E8]/10 px-2.5 py-1.5 text-[0.56rem] uppercase tracking-[0.18em] text-[#BFB5A7]">{p.rentable ? "Rent" : "Buy"}</span>
                        )}
                        {sizes.map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            aria-pressed={!i.fit && i.size === sz}
                            onClick={() => update(i, { size: sz, fit: undefined })}
                            className={cn(
                              "min-w-[44px] border px-3 py-1.5 text-[0.72rem] transition-colors cursor-pointer",
                              !i.fit && i.size === sz ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/20 text-[#F6F0E8] hover:border-[#C6A36A]"
                            )}
                          >
                            {sz}
                          </button>
                        ))}
                        {sizes.length > 0 && hasSizeChart(p) && <CustomSizeButton compact active={!!i.fit} onClick={() => setFitFor(i)} className="py-1.5" />}
                        {sizes.length === 0 && <span className="text-[0.7rem] text-red-300">No sizes left to {mode === "BUY" ? "buy" : "rent"}</span>}
                      </div>
                      {i.fit && <CustomFitNote fit={i.fit} onEdit={() => setFitFor(i)} />}
                      {needSize && sizes.length > 0 && <p className="text-[0.7rem] text-[#DEC292]">Choose a size.</p>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {hasRentals && (
            <div className={cn(panelCls, "p-5")}>
              <label htmlFor="select-date" className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                <CalendarDays className="h-3.5 w-3.5" /> Select event date
              </label>
              <input
                id="select-date"
                type="date"
                min={minDate}
                value={look.eventDate ?? ""}
                onChange={(e) => lb.updateLook(book.id, look.id, { eventDate: e.target.value || undefined })}
                className={cn(inputCls, "mt-3 [color-scheme:dark]")}
              />
              {rentalWindow ? (
                <p className="mt-2 text-[0.72rem] text-[#CFC6B8]">
                  Delivered {formatReadableDate(rentalWindow.rentalStartDate)}, collected {formatReadableDate(rentalWindow.rentalEndDate)}.
                </p>
              ) : (
                tried && dateBad && <p className="mt-2 text-[0.72rem] text-[#DEC292]">Choose your event date, {formatReadableDate(minDate)} or later.</p>
              )}
            </div>
          )}

          {problems.length > 0 && (
            <div role="alert" className="border border-red-400/40 bg-red-950/30 p-4 text-[0.78rem] text-red-200">
              <p className="mb-2 flex items-center gap-2 font-medium">
                <AlertCircle className="h-4 w-4" /> Some pieces can&apos;t be booked for these details
              </p>
              <ul className="list-disc space-y-1 pl-5">
                {problems.map((p) => (
                  <li key={p.name}>
                    {p.name}: {p.reason}
                  </li>
                ))}
              </ul>
              <Link href={`/lookbook/${book.id}?look=${look.id}`} className="mt-3 inline-block text-[#F6F0E8] underline underline-offset-4">
                Change a piece in the builder
              </Link>
            </div>
          )}

          <div className="space-y-3 border-t border-[#F6F0E8]/10 pt-6">
            <dl className="space-y-1.5 text-sm">
              {totals.rentCount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#BFB5A7]">Rental ({look.durationDays} days)</dt>
                  <dd className="font-numeral">{formatINR(totals.rental)}</dd>
                </div>
              )}
              {totals.buyCount > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#BFB5A7]">Purchase</dt>
                  <dd className="font-numeral">{formatINR(totals.purchase)}</dd>
                </div>
              )}
              {totals.deposits > 0 && (
                <div className="flex justify-between">
                  <dt className="text-[#BFB5A7]">Refundable deposit</dt>
                  <dd className="font-numeral">{formatINR(totals.deposits)}</dd>
                </div>
              )}
            </dl>
            <button type="button" onClick={proceed} disabled={busy || catalogue.length === 0} className={cn(primaryBtn, "w-full")} data-testid="select-continue">
              {busy ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking availability…
                </>
              ) : (
                <>
                  Continue to checkout <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </button>
            {tried && (dateBad || missing.length > 0) && (
              <p role="alert" className="text-center text-[0.72rem] text-[#DEC292]">
                {missing.length > 0 ? `Choose a size for ${missing.length} piece${missing.length === 1 ? "" : "s"}` : ""}
                {missing.length > 0 && dateBad ? " and your event date" : dateBad ? "Choose your event date" : ""} to continue.
              </p>
            )}
            <p className="flex items-center justify-center gap-1.5 text-center text-[0.66rem] text-[#BFB5A7]">
              <Check className="h-3 w-3 text-[#C6A36A]" /> Availability and prices are checked again now. Owned pieces are never charged.
            </p>
            {otherInBag > 0 && <p className="text-center text-[0.66rem] text-[#BFB5A7]">Checkout shows only this look. The {otherInBag} other piece{otherInBag === 1 ? " in your bag stays" : "s in your bag stay"} there for later.</p>}
          </div>
        </section>
      </div>
    </LookbookFrame>
    </>
  );
}

