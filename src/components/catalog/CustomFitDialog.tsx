"use client";

import React, { useState } from "react";
import { Ruler } from "lucide-react";
import { CustomFit, Measurements } from "@/lib/types";
import { FIT_FIELDS, WithSizes, baseSizeFor, fitProblem, fitSummary, makeFit } from "@/lib/custom-fit";
import { cn } from "@/lib/format";
import { inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { useApp } from "@/components/providers/AppProvider";
import { Modal } from "@/components/lookbook/Modal";

/** The "Custom" size button, styled to sit in a row of size buttons */
export function CustomSizeButton({
  active,
  onClick,
  className,
  compact,
  light,
}: {
  active: boolean;
  onClick: () => void;
  className?: string;
  compact?: boolean;
  /** For the ivory quick-view panel */
  light?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-testid="size-custom"
      className={cn(
        "inline-flex items-center justify-center gap-1.5 border transition-colors cursor-pointer",
        compact ? "min-w-[64px] px-3 py-2 text-[0.68rem]" : "min-w-[88px] px-4 py-3 text-xs",
        light
          ? active
            ? "border-[#100D0D] bg-[#100D0D] text-[#F6F0E8]"
            : "border-[#100D0D]/20 text-[#100D0D] hover:border-[#431A28]"
          : active
          ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]"
          : "border-[#F6F0E8]/20 text-[#F6F0E8] hover:border-[#C6A36A]",
        className
      )}
    >
      <Ruler className="h-3.5 w-3.5" /> Custom
    </button>
  );
}

/** One line under the size row once custom measurements are saved */
export function CustomFitNote({ fit, onEdit, light }: { fit: CustomFit; onEdit: () => void; light?: boolean }) {
  return (
    <p className={cn("mt-2 text-[0.72rem] leading-relaxed", light ? "text-[#4A403A]" : "text-[#BFB5A7]")} data-testid="custom-fit-note">
      <span className={light ? "text-[#431A28]" : "text-[#DEC292]"}>Your measurements:</span> {fitSummary(fit)}. Tailored from size{" "}
      {fit.baseSize}.{" "}
      <button type="button" onClick={onEdit} className="underline underline-offset-4 hover:text-[#C6A36A] cursor-pointer">
        Edit
      </button>
    </p>
  );
}

/**
 * Lets the customer enter their own measurements instead of a standard size.
 * The atelier alters the closest stocked size, which is also the size whose
 * availability is checked.
 */
export function CustomFitDialog({
  open,
  product,
  initial,
  onClose,
  onSave,
}: {
  open: boolean;
  product: WithSizes & { name: string };
  initial?: Measurements;
  onClose: () => void;
  onSave: (fit: CustomFit) => void;
}) {
  const { account } = useApp();
  const start = (initial ?? account.measurements ?? {}) as Measurements;
  const [m, setM] = useState<Measurements>(() => ({ ...start }));
  const [error, setError] = useState("");
  const base = baseSizeFor(product, m);
  const hasAny = FIT_FIELDS.some((f) => String(m[f.key] ?? "").trim());

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const problem = fitProblem(m);
    if (problem) return setError(problem);
    onSave(makeFit(product, m));
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Made to your measurements"
      title="Custom size"
      footer={
        <>
          <button type="button" onClick={onClose} className={secondaryBtn}>
            Cancel
          </button>
          <button type="submit" form="custom-fit-form" className={primaryBtn} data-testid="custom-fit-save">
            Use my measurements
          </button>
        </>
      }
    >
      <form id="custom-fit-form" onSubmit={save} className="space-y-5" data-testid="custom-fit-dialog" noValidate>
        <p className="text-xs leading-relaxed text-[#BFB5A7]">
          Enter your measurements in inches for {product.name}. Our atelier tailors the closest size to fit you, and every
          alteration is temporary and safe for the fabric.
        </p>
        <div className="grid grid-cols-2 gap-4">
          {FIT_FIELDS.map((f) => (
            <label key={f.key} className="block space-y-1.5">
              <span className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                {f.label} {f.required ? "" : <span className="normal-case tracking-normal text-[#BFB5A7]">(optional)</span>}
              </span>
              <span className="relative block">
                <input
                  inputMode="decimal"
                  aria-label={`${f.label} in inches`}
                  value={m[f.key] ?? ""}
                  onChange={(e) => {
                    setError("");
                    setM((p) => ({ ...p, [f.key]: e.target.value.replace(/[^0-9.]/g, "").slice(0, 5) }));
                  }}
                  placeholder="e.g. 34"
                  className={cn(inputCls, "pr-10")}
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#BFB5A7]">in</span>
              </span>
            </label>
          ))}
        </div>
        <label className="block space-y-1.5">
          <span className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
            Fitting notes <span className="normal-case tracking-normal text-[#BFB5A7]">(optional)</span>
          </span>
          <textarea
            rows={2}
            maxLength={300}
            value={m.notes ?? ""}
            onChange={(e) => setM((p) => ({ ...p, notes: e.target.value }))}
            placeholder="Neckline, sleeve or draping preferences"
            className={inputCls}
            aria-label="Fitting notes"
          />
        </label>
        {hasAny && (
          <p className="border border-[#C6A36A]/30 bg-[#100D0D] px-4 py-3 text-xs text-[#CFC6B8]" data-testid="custom-fit-base">
            We will tailor this from size <span className="text-[#DEC292]">{base}</span>, the closest size to your measurements.
          </p>
        )}
        {error && (
          <p role="alert" className="text-xs text-red-300">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
