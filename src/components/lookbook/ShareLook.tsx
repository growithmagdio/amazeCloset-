"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { Look, Lookbook } from "@/lib/types";
import { itemName } from "@/lib/lookbook";
import { encodeSharedLook } from "@/lib/lookbook/share";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { Modal } from "./Modal";

export function ShareLookDialog({ onClose, book, look }: { onClose: () => void; book: Lookbook; look: Look }) {
  const { showToast } = useApp();
  const { wardrobe } = useLookbooks();
  const [copied, setCopied] = useState(false);
  const wardrobeById = useMemo(() => Object.fromEntries(wardrobe.map((w) => [w.id, w])), [wardrobe]);
  const url = useMemo(() => {
    const d = encodeSharedLook(book, look, (i) => itemName(i, wardrobeById));
    return `${window.location.origin}/lookbook/shared?d=${d}`;
  }, [book, look, wardrobeById]);
  const owned = look.items.filter((i) => i.source === "WARDROBE").length;
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      showToast("Link copied.");
    } catch {
      showToast("Copy didn't work in this browser. Select the link and copy it.", "error");
    }
  };

  return (
    <Modal open onClose={onClose} eyebrow="Share" title={`Share “${look.name}”`}>
      <div className="space-y-5 text-sm font-light text-[#CFC6B8]">
        <p>Anyone with this link can view this look and save a copy. They can&apos;t change yours.</p>
        <label htmlFor="share-url" className="sr-only">
          Share link
        </label>
        <input id="share-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} className={`${inputCls} text-[0.72rem]`} data-testid="share-url" />
        {owned > 0 && <p className="text-[0.72rem] text-[#BFB5A7]">Your {owned} wardrobe piece{owned === 1 ? " is" : "s are"} shown by name only. Photos stay on this device.</p>}
        <p className="text-[0.7rem] text-[#BFB5A7]/80">Demo link: the look is carried inside the link, nothing is uploaded. Prices shown to the viewer are the current ones.</p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {canShare && (
            <button
              type="button"
              className={secondaryBtn}
              onClick={() => navigator.share({ title: `${look.name} · AmazeCloset`, url }).catch(() => undefined)}
            >
              <Share2 className="h-3.5 w-3.5" /> Share…
            </button>
          )}
          <button type="button" onClick={copy} className={primaryBtn}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
