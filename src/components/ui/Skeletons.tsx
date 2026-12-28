import React from "react";

const block = "bg-[#1C1818] animate-pulse";

/** Grid of product placeholders shown while a marketplace page loads */
export function GridSkeleton({ label = "Loading the marketplace…" }: { label?: string }) {
  return (
    <div className="min-h-screen bg-[#100D0D] pt-32 pb-24" role="status" aria-label={label}>
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className={`${block} h-3 w-40 mb-4`} />
        <div className={`${block} h-12 w-72 md:w-[28rem] mb-10`} />
        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className={`${block} aspect-[3/4]`} />
              <div className={`${block} h-3 w-1/2`} />
              <div className={`${block} h-4 w-3/4`} />
            </div>
          ))}
        </div>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}

/** Product page placeholder: gallery and details column */
export function ProductSkeleton() {
  return (
    <div className="min-h-screen bg-[#100D0D] pt-32 pb-24" role="status" aria-label="Loading this piece…">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 md:px-10 lg:grid-cols-12">
        <div className={`${block} aspect-[3/4] lg:col-span-7`} />
        <div className="space-y-4 lg:col-span-5">
          <div className={`${block} h-3 w-32`} />
          <div className={`${block} h-12 w-4/5`} />
          <div className={`${block} h-6 w-40`} />
          <div className={`${block} h-24 w-full`} />
          <div className={`${block} h-14 w-full`} />
          <div className={`${block} h-14 w-full`} />
        </div>
      </div>
      <span className="sr-only">Loading this piece…</span>
    </div>
  );
}

/** Two-column page placeholder (lookbook, account) */
export function PanelSkeleton({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="min-h-screen bg-[#100D0D] pt-28 pb-24" role="status" aria-label={label}>
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <div className={`${block} h-3 w-40 mb-10`} />
        <div className={`${block} h-3 w-28 mb-3`} />
        <div className={`${block} h-12 w-72 md:w-96 mb-12`} />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className={`${block} h-[420px] lg:col-span-7`} />
          <div className={`${block} h-[420px] lg:col-span-5`} />
        </div>
        <span className="sr-only">{label}</span>
      </div>
    </div>
  );
}
