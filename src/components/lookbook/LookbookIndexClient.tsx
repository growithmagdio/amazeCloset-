"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Copy, Heart, Pencil, Plus, Trash2 } from "lucide-react";
import { CategoryNode, LookItem, Lookbook } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { LookProduct, defaultMode, fitSize, lookTotals, visibleSlots } from "@/lib/lookbook";
import { newId } from "@/lib/lookbook/store";
import { useApp } from "@/components/providers/AppProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { LookBoard } from "./LookBoard";
import { ConfirmDialog, LookbookNameDialog } from "./Dialogs";

export function LookbookIndexClient({ products, categories }: { products: LookProduct[]; categories: CategoryNode[] }) {
  const router = useRouter();
  const { wishlist, showToast } = useApp();
  const { user } = useAuth();
  const { ready, lookbooks, wardrobe, createLookbook, deleteLookbook, duplicateLookbook } = useLookbooks();
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<Lookbook | null>(null);
  const [deleting, setDeleting] = useState<Lookbook | null>(null);

  const productsById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const wardrobeById = useMemo(() => Object.fromEntries(wardrobe.map((w) => [w.id, w])), [wardrobe]);
  const wished = wishlist.map((id) => productsById[id]).filter(Boolean);

  if (!ready) return <LoadingFrame />;

  const startFromWishlist = () => {
    const items: LookItem[] = [];
    for (const p of wished) {
      if (items.some((i) => i.slotId === p.slotId)) continue;
      const mode = defaultMode(p);
      items.push({
        id: newId("li"),
        slotId: p.slotId,
        source: "CATALOGUE",
        productId: p.id,
        mode,
        size: fitSize(p, mode),
        snapshot: { name: p.name, designer: p.designer, vendorName: p.vendorName, image: p.image },
        addedAt: new Date().toISOString(),
      });
    }
    const { lookbookId, lookId } = createLookbook("From my wishlist", undefined, { name: "Wishlist look", items });
    showToast(`A look was started with ${items.length} wishlisted piece${items.length === 1 ? "" : "s"}.`);
    router.push(`/lookbook/${lookbookId}?look=${lookId}`);
  };

  return (
    <LookbookFrame
      title={
        <>
          My <span className="italic text-[#DEC292]">Lookbooks</span>
        </>
      }
      intro="Put an outfit, jewellery and accessories together, compare complete looks side by side, then add the one you love to your bag."
      actions={
        <button type="button" onClick={() => setCreating(true)} className={primaryBtn}>
          <Plus className="h-3.5 w-3.5" /> New lookbook
        </button>
      }
    >
      {!user && (
        <p className="mb-8 border-l-2 border-[#C6A36A] bg-[#161212] px-4 py-3 text-[0.78rem] text-[#CFC6B8]">
          You are styling as a guest, so your lookbooks are saved in this browser.{" "}
          <Link href="/login?next=/lookbook" className="text-[#C6A36A] underline-offset-4 hover:underline">
            Sign in
          </Link>{" "}
          to keep them with your account.
        </p>
      )}

      {lookbooks.length === 0 ? (
        <div className={cn(panelCls, "px-6 py-12 text-center md:px-12")}>
          <p className="eyebrow text-[#C6A36A] mb-3">Start styling</p>
          <h2 className="font-editorial text-3xl md:text-4xl font-light">Your first lookbook</h2>
          <p className="mx-auto mt-3 max-w-lg text-sm font-light text-[#BFB5A7]">
            Name it after your occasion, for example “My Wedding Week”, and build a look for each event.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" onClick={() => setCreating(true)} className={primaryBtn}>
              <Plus className="h-3.5 w-3.5" /> New lookbook
            </button>
            {wished.length > 0 && (
              <button type="button" onClick={startFromWishlist} className={secondaryBtn}>
                <Heart className="h-3.5 w-3.5" /> Start from my wishlist ({wished.length})
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {lookbooks.map((b) => {
              const first = b.looks[0];
              const used = b.looks.flatMap((l) => l.items.map((i) => i.slotId));
              const slots = visibleSlots(categories, products, used);
              const pieces = b.looks.reduce((s, l) => s + l.items.length, 0);
              const spends = b.looks.map((l) => lookTotals(l, productsById).estimatedSpend).filter((v) => v > 0);
              const dates = [...new Set(b.looks.map((l) => l.eventDate).filter((d): d is string => !!d))].sort();
              const productCount = b.looks.reduce((s, l) => s + l.items.filter((i) => i.source !== "WARDROBE").length, 0);
              const lo = spends.length ? Math.min(...spends) : 0;
              const hi = spends.length ? Math.max(...spends) : 0;
              return (
                <li key={b.id} className={cn(panelCls, "flex flex-col")} data-testid="lookbook-card">
                  <Link href={`/lookbook/${b.id}`} className="block p-4 pb-0" aria-label={`Open ${b.name}`}>
                    {first ? (
                      <LookBoard look={first} slots={slots} products={productsById} wardrobe={wardrobeById} compact />
                    ) : (
                      <div className="aspect-[4/3] bg-[#100D0D]" />
                    )}
                  </Link>
                  <div className="flex flex-1 flex-col gap-1 p-5">
                    {b.occasion && <p className="text-[0.58rem] uppercase tracking-[0.2em] text-[#C6A36A]">{b.occasion}</p>}
                    <Link href={`/lookbook/${b.id}`} className="font-editorial text-2xl leading-tight hover:text-[#DEC292]">
                      {b.name}
                    </Link>
                    <p className="flex items-center gap-1.5 text-[0.72rem] text-[#CFC6B8]" data-testid="lookbook-card-date">
                      <CalendarDays className="h-3.5 w-3.5 text-[#C6A36A]" aria-hidden />
                      {dates.length === 0 ? "No event date yet" : dates.length === 1 ? formatReadableDate(dates[0]) : `${formatReadableDate(dates[0])} – ${formatReadableDate(dates[dates.length - 1])}`}
                    </p>
                    <p className="text-[0.72rem] text-[#BFB5A7]">
                      {b.looks.length} look{b.looks.length === 1 ? "" : "s"} · {productCount} product{productCount === 1 ? "" : "s"}
                      {pieces > productCount && ` + ${pieces - productCount} owned`}
                    </p>
                    <p className="text-[0.72rem] text-[#BFB5A7]" data-testid="lookbook-card-total">
                      {spends.length === 0 ? (
                        "Estimated total appears once you add pieces"
                      ) : (
                        <>
                          Estimated total{" "}
                          <span className="font-numeral text-[#F6F0E8]">
                            {lo === hi ? formatINR(lo) : `${formatINR(lo)} – ${formatINR(hi)}`}
                          </span>
                          {b.looks.length > 1 && lo !== hi && " per look"}
                        </>
                      )}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <Link href={`/lookbook/${b.id}`} className="text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:text-[#DEC292]">
                        Open lookbook
                      </Link>
                      <span className="flex gap-1">
                        <button
                          type="button"
                          aria-label={`Duplicate ${b.name}`}
                          onClick={() => {
                            const id = duplicateLookbook(b.id);
                            if (id) showToast(`“${b.name}” duplicated.`);
                          }}
                          className="inline-flex h-9 w-9 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button type="button" aria-label={`Edit ${b.name}`} onClick={() => setRenaming(b)} className="inline-flex h-9 w-9 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button type="button" aria-label={`Delete ${b.name}`} onClick={() => setDeleting(b)} className="inline-flex h-9 w-9 items-center justify-center text-[#BFB5A7] hover:text-red-300 cursor-pointer">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {wished.length > 0 && (
            <button type="button" onClick={startFromWishlist} className={cn(secondaryBtn, "mt-8")}>
              <Heart className="h-3.5 w-3.5" /> Start a look from my wishlist ({wished.length})
            </button>
          )}
        </>
      )}

      <LookbookNameDialog
        open={creating}
        onClose={() => setCreating(false)}
        onCreated={({ lookbookId }) => {
          showToast("Lookbook created. Start with an outfit.");
          router.push(`/lookbook/${lookbookId}`);
        }}
      />
      <LookbookNameDialog open={!!renaming} onClose={() => setRenaming(null)} book={renaming ?? undefined} />
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Delete this lookbook?"
        body={deleting ? `“${deleting.name}” and its ${deleting.looks.length} look${deleting.looks.length === 1 ? "" : "s"} will be deleted from this browser. Pieces already in your bag and any styling requests stay.` : ""}
        confirm="Delete lookbook"
        onConfirm={() => {
          if (deleting) deleteLookbook(deleting.id);
          setDeleting(null);
          showToast("Lookbook deleted.");
        }}
      />
    </LookbookFrame>
  );
}
