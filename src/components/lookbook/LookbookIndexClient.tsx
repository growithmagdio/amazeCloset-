"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Copy, Heart, Pencil, Plus, Trash2 } from "lucide-react";
import { CategoryNode, LookItem, Lookbook } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { LookProduct, defaultMode, fitSize, lookTotals } from "@/lib/lookbook";
import { newId } from "@/lib/lookbook/store";
import { useApp } from "@/components/providers/AppProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { ConfirmDialog, LookbookNameDialog } from "./Dialogs";

export function LookbookIndexClient({ products }: { products: LookProduct[]; categories: CategoryNode[] }) {
  const router = useRouter();
  const { wishlist, showToast } = useApp();
  const { user } = useAuth();
  const { ready, lookbooks: books, createLookbook, deleteLookbook, duplicateLookbook } = useLookbooks();
  // Most recently changed first, so the lookbook just added to is the first card
  const lookbooks = useMemo(() => [...books].sort((x, y) => y.updatedAt.localeCompare(x.updatedAt)), [books]);
  const [addedId, setAddedId] = useState<string | null>(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("added");
    if (!id) return;
    const t = setTimeout(() => setAddedId(id), 0);
    const clear = setTimeout(() => {
      setAddedId(null);
      window.history.replaceState(null, "", "/lookbook");
    }, 6000);
    return () => {
      clearTimeout(t);
      clearTimeout(clear);
    };
  }, []);
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState<Lookbook | null>(null);
  const [deleting, setDeleting] = useState<Lookbook | null>(null);

  const productsById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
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
      eyebrow="Saved for the occasion"
      title={
        <>
          My <span className="italic text-[#DEC292]">Lookbooks</span>
        </>
      }
      intro="Save pieces for each celebration, build complete looks, compare them side by side, then book the one you love."
      actions={
        <button type="button" onClick={() => setCreating(true)} className={secondaryBtn}>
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
          <ul className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
            {lookbooks.map((b) => {
              const spends = b.looks.map((l) => lookTotals(l, productsById).estimatedSpend).filter((v) => v > 0);
              const dates = [...new Set(b.looks.map((l) => l.eventDate).filter((d): d is string => !!d))].sort();
              const productCount = b.looks.reduce((s, l) => s + l.items.filter((i) => i.source !== "WARDROBE").length, 0);
              const ideas = b.looks.filter((l) => l.items.length > 0).length;
              const lo = spends.length ? Math.min(...spends) : 0;
              const hi = spends.length ? Math.max(...spends) : 0;
              const cover = coverFor(b, productsById);
              const fresh = b.looks.every((l) => l.items.length === 0);
              const latest = [...b.looks].sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))[0];
              const href = `/lookbook/${b.id}${latest ? `?look=${latest.id}` : ""}`;
              return (
                <li key={b.id} className="group flex flex-col" data-testid="lookbook-card" data-added={addedId === b.id ? "true" : undefined}>
                  <Link
                    href={href}
                    className={cn("relative block aspect-[4/3] overflow-hidden bg-[#1C1818] transition-shadow duration-700", addedId === b.id && "ring-2 ring-[#C6A36A] ring-offset-4 ring-offset-[#100D0D]")}
                    aria-label={`Open ${b.name}`}
                  >
                    {addedId === b.id && (
                      <span className="absolute left-4 top-4 z-10 bg-[#C6A36A] px-3 py-1.5 text-[0.58rem] uppercase tracking-[0.2em] text-[#100D0D]" data-testid="just-added">
                        Just added · open to style it
                      </span>
                    )}
                    <Image src={cover} alt="" fill sizes="(max-width: 640px) 100vw, 33vw" className="object-cover object-[50%_25%] transition-transform duration-700 group-hover:scale-[1.03]" />
                    <span className="absolute bottom-4 left-4 bg-[#F6F0E8]/92 px-3 py-1.5 text-[0.62rem] text-[#100D0D]" data-testid="lookbook-card-ideas">
                      {ideas === 0 ? "Start your edit" : `${ideas} outfit idea${ideas === 1 ? "" : "s"}`}
                    </span>
                  </Link>
                  <div className="flex items-start justify-between gap-4 border-b border-[#F6F0E8]/12 pb-4 pt-4">
                    <div className="min-w-0">
                      <Link href={href} className="block truncate font-editorial text-2xl leading-tight hover:text-[#DEC292]">
                        {b.name}
                      </Link>
                      <p className="mt-1 text-[0.75rem] text-[#BFB5A7]" data-testid="lookbook-card-date">
                        {[b.occasion, dates.length === 0 ? (fresh ? "Just created" : "No event date yet") : dates.length === 1 ? formatReadableDate(dates[0]) : `${formatReadableDate(dates[0])} – ${formatReadableDate(dates[dates.length - 1])}`]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <div className="shrink-0 text-right" data-testid="lookbook-card-total">
                      <p className="text-[0.55rem] uppercase tracking-[0.22em] text-[#C6A36A]">Est. budget</p>
                      <p className={cn("mt-1 font-numeral", spends.length ? "text-lg text-[#F6F0E8]" : "text-sm text-[#CFC6B8]")}>
                        {spends.length === 0 ? "To be planned" : lo === hi ? formatINR(lo) : `${formatINR(lo)} – ${formatINR(hi)}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <p className="text-[0.66rem] text-[#BFB5A7]">
                      {b.looks.length} look{b.looks.length === 1 ? "" : "s"} · {productCount} product{productCount === 1 ? "" : "s"}
                    </p>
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

/** Default cover for a lookbook with no outfit yet, by occasion */
const OCCASION_COVER: [RegExp, string][] = [
  [/groom/i, "/images/groom-ivory-sherwani.jpg"],
  [/reception|cocktail|party/i, "/images/gown-champagne-reception.jpg"],
  [/sangeet|mehendi|haldi|festive/i, "/images/anarkali-emerald-velvet.jpg"],
  [/guest|everyday/i, "/images/saree-banarasi-gold.jpg"],
];
function coverFor(b: Lookbook, products: Record<string, LookProduct>): string {
  for (const l of [...b.looks].sort((x, y) => y.updatedAt.localeCompare(x.updatedAt))) {
    const outfit = l.items.find((i) => i.slotId === "outfit" && i.source === "CATALOGUE");
    const src = outfit ? (outfit.productId ? products[outfit.productId]?.image : undefined) ?? outfit.snapshot.image : undefined;
    if (src) return src;
  }
  for (const l of b.looks) {
    const any = l.items.find((i) => i.source === "CATALOGUE" && (i.snapshot.image || (i.productId && products[i.productId])));
    if (any) return (any.productId && products[any.productId]?.image) || any.snapshot.image!;
  }
  const hit = OCCASION_COVER.find(([re]) => re.test(`${b.occasion ?? ""} ${b.name}`));
  return hit ? hit[1] : "/images/bridal-burgundy-lehenga.jpg";
}
