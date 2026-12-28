"use client";

import React, { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/format";

/** Dark dialog used across the lookbook (closes on Escape and backdrop) */
export function Modal({
  open,
  onClose,
  title,
  eyebrow,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  const id = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;
  // Portalled so a transformed parent (e.g. the quick view) cannot trap it
  return createPortal(
    <div className="fixed inset-0 z-[125] flex items-end justify-center sm:items-center sm:p-6">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/70 backdrop-blur-sm cursor-default" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className={cn(
          "relative flex max-h-[92vh] w-full flex-col border border-[#C6A36A]/25 bg-[#161212] text-[#F6F0E8] shadow-2xl",
          wide ? "sm:max-w-2xl" : "sm:max-w-lg"
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#F6F0E8]/10 px-6 py-5">
          <div>
            {eyebrow && <p className="eyebrow text-[#C6A36A] mb-1">{eyebrow}</p>}
            <h2 id={id} className="font-editorial text-2xl md:text-3xl font-light">
              {title}
            </h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 inline-flex h-10 w-10 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>
        {footer && <div className="border-t border-[#F6F0E8]/10 px-6 py-4">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
