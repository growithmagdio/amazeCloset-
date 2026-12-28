import React from "react";
import { cn } from "@/lib/format";

/** Shared form styling — matches the existing account and booking forms */
export const inputCls =
  "w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] placeholder:text-[#BFB5A7]/50 focus:border-[#C6A36A] focus:outline-none";
export const labelCls = "text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]";
export const primaryBtn =
  "inline-flex items-center justify-center gap-2 bg-[#C6A36A] px-7 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292] transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer";
export const secondaryBtn =
  "inline-flex items-center justify-center gap-2 border border-[#F6F0E8]/25 px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors disabled:opacity-45 cursor-pointer";
export const panelCls = "border border-[#F6F0E8]/12 bg-[#161212]";

export function Field({
  label,
  htmlFor,
  error,
  className,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className={labelCls}>
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="text-[0.7rem] text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}
