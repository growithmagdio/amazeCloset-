"use client";

import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { RentalDuration } from "@/lib/types";
import { cn, computeRentalWindow, datesOverlap, toIsoDate } from "@/lib/format";

export interface UnavailableRange {
  size: string;
  startDate: string;
  endDate: string;
  reason?: string;
  type: "booking" | "block";
}

interface AvailabilityCalendarProps {
  ranges: UnavailableRange[];
  size: string;
  stockQty: number;
  duration: RentalDuration;
  minDate: string;
  selected: string;
  onSelect: (isoDate: string) => void;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

/**
 * Month view of event dates. A date is unavailable when its rental window
 * overlaps an admin block, or overlaps (with the 2-day care buffer) as many
 * active bookings as there are units in this size — the same rule the
 * server applies in checkProductAvailability.
 */
export function AvailabilityCalendar({
  ranges,
  size,
  stockQty,
  duration,
  minDate,
  selected,
  onSelect,
}: AvailabilityCalendarProps) {
  const start = selected || minDate;
  const [cursor, setCursor] = useState(() => ({
    y: Number(start.slice(0, 4)),
    m: Number(start.slice(5, 7)) - 1,
  }));

  const sizeRanges = useMemo(
    () =>
      ranges.filter(
        (r) => r.size.toLowerCase() === size.toLowerCase() || r.size.toUpperCase() === "ALL"
      ),
    [ranges, size]
  );

  const isOpen = (iso: string) => {
    if (stockQty <= 0) return false;
    const w = computeRentalWindow(iso, duration);
    const blocked = sizeRanges.some(
      (r) => r.type === "block" && datesOverlap(w.rentalStartDate, w.rentalEndDate, r.startDate, r.endDate, 0)
    );
    if (blocked) return false;
    const overlapping = sizeRanges.filter(
      (r) => r.type === "booking" && datesOverlap(w.rentalStartDate, w.rentalEndDate, r.startDate, r.endDate, 2)
    ).length;
    return overlapping < stockQty;
  };

  const rentWindow = selected ? computeRentalWindow(selected, duration) : null;

  const days = useMemo(() => {
    const first = new Date(Date.UTC(cursor.y, cursor.m, 1));
    const offset = (first.getUTCDay() + 6) % 7; // Monday first
    const count = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
    const cells: (string | null)[] = Array.from({ length: offset }, () => null);
    for (let d = 1; d <= count; d++) cells.push(toIsoDate(new Date(Date.UTC(cursor.y, cursor.m, d))));
    return cells;
  }, [cursor]);

  const monthLabel = new Date(Date.UTC(cursor.y, cursor.m, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const minMonth = Number(minDate.slice(0, 4)) * 12 + Number(minDate.slice(5, 7)) - 1;
  const canGoBack = cursor.y * 12 + cursor.m > minMonth;
  const shift = (n: number) =>
    setCursor((c) => {
      const t = c.y * 12 + c.m + n;
      return { y: Math.floor(t / 12), m: t % 12 };
    });

  return (
    <div className="pt-3">
      <div className="flex items-center justify-between pb-3">
        <button
          type="button"
          onClick={() => shift(-1)}
          disabled={!canGoBack}
          aria-label="Previous month"
          className="flex h-8 w-8 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="font-editorial text-lg text-[#F6F0E8]">{monthLabel}</p>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Next month"
          className="flex h-8 w-8 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label={`Availability for size ${size}`}>
        {WEEKDAYS.map((d) => (
          <span key={d} className="pb-1 text-[0.58rem] uppercase tracking-[0.16em] text-[#BFB5A7]/70">
            {d}
          </span>
        ))}
        {days.map((iso, i) => {
          if (!iso) return <span key={`e${i}`} />;
          const tooEarly = iso < minDate;
          const open = !tooEarly && isOpen(iso);
          const isSelected = iso === selected;
          const inWindow = rentWindow && iso >= rentWindow.rentalStartDate && iso <= rentWindow.rentalEndDate;
          return (
            <button
              key={iso}
              type="button"
              disabled={!open}
              onClick={() => onSelect(iso)}
              aria-pressed={isSelected}
              aria-label={`${iso}${open ? "" : " unavailable"}`}
              className={cn(
                "font-numeral relative h-9 text-xs transition-colors",
                isSelected
                  ? "bg-[#C6A36A] text-[#100D0D] font-medium"
                  : inWindow
                  ? "bg-[#C6A36A]/20 text-[#F6F0E8]"
                  : open
                  ? "text-[#F6F0E8] hover:bg-[#F6F0E8]/10 cursor-pointer"
                  : tooEarly
                  ? "text-[#BFB5A7]/25 cursor-not-allowed"
                  : "bg-[#431A28]/45 text-[#BFB5A7]/50 line-through cursor-not-allowed"
              )}
            >
              {Number(iso.slice(8))}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.62rem] text-[#BFB5A7]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-[#C6A36A]" /> Event date
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-[#C6A36A]/20" /> Rental window
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 bg-[#431A28]/60" /> Reserved
        </span>
      </div>
    </div>
  );
}
