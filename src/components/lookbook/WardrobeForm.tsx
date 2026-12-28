"use client";

import React, { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { WardrobeItem } from "@/lib/types";
import { LookSlot } from "@/lib/lookbook";
import { resizePhoto } from "@/lib/lookbook/store";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { Field, inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";

/** Add or edit a piece the customer already owns. It is always ₹0. */
export function WardrobeForm({
  slots,
  initial,
  fixedSlotId,
  onDone,
  onCancel,
}: {
  slots: LookSlot[];
  initial?: WardrobeItem;
  fixedSlotId?: string;
  onDone: (item: WardrobeItem) => void;
  onCancel?: () => void;
}) {
  const { addWardrobeItem, updateWardrobeItem } = useLookbooks();
  const [name, setName] = useState(initial?.name ?? "");
  const [slotId, setSlotId] = useState(initial?.slotId ?? fixedSlotId ?? slots[0]?.id ?? "outfit");
  const [photo, setPhoto] = useState<string | undefined>(initial?.photo);
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const pickPhoto = async (file?: File) => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      setPhoto(await resizePhoto(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "This photo could not be read.");
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Give the piece a name, for example \"Mother's gold jhumkas\".");
      return;
    }
    const data = { name: name.trim().slice(0, 80), slotId, photo, notes: notes.trim().slice(0, 200) || undefined };
    if (initial) {
      updateWardrobeItem(initial.id, data);
      onDone({ ...initial, ...data });
    } else {
      onDone(addWardrobeItem(data));
    }
  };

  const fid = initial?.id ?? "new";
  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Name" htmlFor={`wd-name-${fid}`}>
        <input id={`wd-name-${fid}`} value={name} onChange={(e) => setName(e.target.value)} maxLength={80} className={inputCls} placeholder="e.g. My red Kanjivaram saree" />
      </Field>
      {!fixedSlotId && (
        <Field label="Type" htmlFor={`wd-type-${fid}`}>
          <select id={`wd-type-${fid}`} value={slotId} onChange={(e) => setSlotId(e.target.value)} className={inputCls}>
            {slots.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </Field>
      )}
      <div className="space-y-1.5">
        <span className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">Photo (optional)</span>
        <div className="flex items-center gap-4">
          {photo ? (
            <span className="relative h-20 w-16 shrink-0 overflow-hidden bg-[#242020]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt="Your photo of this piece" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setPhoto(undefined)} aria-label="Remove photo" className="absolute right-0.5 top-0.5 bg-[#100D0D]/85 p-0.5 text-[#F6F0E8] cursor-pointer">
                <X className="h-3 w-3" />
              </button>
            </span>
          ) : null}
          <label className="inline-flex cursor-pointer items-center gap-2 border border-[#F6F0E8]/20 px-4 py-2.5 text-[0.62rem] uppercase tracking-[0.2em] text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A]">
            <ImagePlus className="h-3.5 w-3.5" /> {busy ? "Reading…" : photo ? "Change photo" : "Add photo"}
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => pickPhoto(e.target.files?.[0])} />
          </label>
        </div>
        <p className="text-[0.68rem] text-[#BFB5A7]">Kept only in this browser and resized to save space. It is not uploaded in this demo.</p>
      </div>
      <Field label="Notes (optional)" htmlFor={`wd-notes-${fid}`}>
        <input id={`wd-notes-${fid}`} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={200} className={inputCls} placeholder="Colour, fit or where it is kept" />
      </Field>
      {error && (
        <p role="alert" className="text-[0.72rem] text-red-300">
          {error}
        </p>
      )}
      <p className="text-[0.68rem] text-[#BFB5A7]">Your own pieces are valued at ₹0 and are never added to the bag or charged.</p>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={primaryBtn} disabled={busy}>
          {initial ? "Save piece" : "Add to my wardrobe"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondaryBtn}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
