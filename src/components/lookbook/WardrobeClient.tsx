"use client";

import React, { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { CategoryNode, WardrobeItem } from "@/lib/types";
import { cn } from "@/lib/format";
import { wardrobeSlots } from "@/lib/lookbook";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { panelCls, primaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { PieceImage } from "./LookBoard";
import { WardrobeForm } from "./WardrobeForm";
import { ConfirmDialog } from "./Dialogs";
import { Modal } from "./Modal";

export function WardrobeClient({ categories }: { categories: CategoryNode[] }) {
  const { showToast } = useApp();
  const { ready, wardrobe, lookbooks, deleteWardrobeItem } = useLookbooks();
  const slots = useMemo(() => wardrobeSlots(categories), [categories]);
  const [editing, setEditing] = useState<WardrobeItem | "new" | null>(null);
  const [deleting, setDeleting] = useState<WardrobeItem | null>(null);

  if (!ready) return <LoadingFrame />;
  const label = (id: string) => slots.find((s) => s.id === id)?.label ?? "Piece";
  const usage = (id: string) => lookbooks.reduce((n, b) => n + b.looks.filter((l) => l.items.some((i) => i.wardrobeItemId === id)).length, 0);

  return (
    <LookbookFrame
      title={
        <>
          My <span className="italic text-[#DEC292]">Wardrobe</span>
        </>
      }
      intro="Add pieces you already own, such as family jewellery or a saree you love, and style them with pieces from the marketplace. Your own pieces show as ₹0 and are never added to the bag or charged."
      actions={
        <button type="button" onClick={() => setEditing("new")} className={primaryBtn}>
          <Plus className="h-3.5 w-3.5" /> Add a piece I own
        </button>
      }
    >
      {wardrobe.length === 0 ? (
        <div className={cn(panelCls, "px-6 py-12 text-center")}>
          <p className="text-sm font-light text-[#BFB5A7]">Nothing here yet. Add a piece with a name and, if you like, a photo.</p>
          <button type="button" onClick={() => setEditing("new")} className={cn(primaryBtn, "mt-6")}>
            <Plus className="h-3.5 w-3.5" /> Add a piece I own
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {wardrobe.map((w) => {
            const n = usage(w.id);
            return (
              <li key={w.id} className={cn(panelCls, "flex flex-col")} data-testid="wardrobe-item">
                <div className="relative aspect-[4/5] bg-[#1C1818]">
                  <PieceImage src={w.photo} alt={w.name} sizes="(max-width: 640px) 45vw, 220px" />
                  <span className="absolute left-2 top-2 bg-[#100D0D]/85 px-2 py-0.5 text-[0.52rem] uppercase tracking-[0.16em] text-[#DEC292]">Owned · ₹0</span>
                </div>
                <div className="flex flex-1 flex-col p-3">
                  <p className="text-[0.56rem] uppercase tracking-[0.2em] text-[#C6A36A]">{label(w.slotId)}</p>
                  <p className="font-editorial text-lg leading-tight">{w.name}</p>
                  {w.notes && <p className="mt-1 text-[0.7rem] text-[#BFB5A7]">{w.notes}</p>}
                  <p className="mt-1 text-[0.66rem] text-[#BFB5A7]">{n ? `In ${n} look${n === 1 ? "" : "s"}` : "Not in a look yet"}</p>
                  <div className="mt-auto flex justify-end gap-1 pt-2">
                    <button type="button" aria-label={`Edit ${w.name}`} onClick={() => setEditing(w)} className="inline-flex h-9 w-9 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label={`Delete ${w.name}`} onClick={() => setDeleting(w)} className="inline-flex h-9 w-9 items-center justify-center text-[#BFB5A7] hover:text-red-300 cursor-pointer">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-8 text-[0.7rem] text-[#BFB5A7]">Demo: your pieces and photos are kept only in this browser. They are not uploaded or shared.</p>

      {editing && (
        <Modal open onClose={() => setEditing(null)} eyebrow="My wardrobe" title={editing === "new" ? "Add a piece I own" : "Edit piece"}>
          <WardrobeForm
            slots={slots}
            initial={editing === "new" ? undefined : editing}
            onCancel={() => setEditing(null)}
            onDone={(w) => {
              setEditing(null);
              showToast(editing === "new" ? `${w.name} added to your wardrobe.` : "Piece saved.");
            }}
          />
        </Modal>
      )}
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title="Remove this piece?"
        body={deleting ? `“${deleting.name}” will be removed from your wardrobe${usage(deleting.id) ? ` and from the ${usage(deleting.id)} look${usage(deleting.id) === 1 ? "" : "s"} it is in` : ""}.` : ""}
        confirm="Remove piece"
        onConfirm={() => {
          if (deleting) deleteWardrobeItem(deleting.id);
          setDeleting(null);
          showToast("Piece removed.");
        }}
      />
    </LookbookFrame>
  );
}
