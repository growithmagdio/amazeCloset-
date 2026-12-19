import { Product, RentalDuration } from "./types";

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getRentalPrice(product: Product, duration: RentalDuration): number {
  if (duration === 5) return product.rentalPrice5Day;
  if (duration === 7) return product.rentalPrice7Day;
  return product.rentalPrice3Day;
}

/**
 * Given an event date (YYYY-MM-DD) and duration (3, 5, or 7),
 * computes rentalStartDate (day before event) and rentalEndDate.
 */
export function computeRentalWindow(eventDateStr: string, durationDays: RentalDuration) {
  const [y, m, d] = eventDateStr.split("-").map(Number);
  const start = new Date(Date.UTC(y, m - 1, d));
  start.setUTCDate(start.getUTCDate() - 1);

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + (durationDays - 1));

  return {
    rentalStartDate: toIsoDate(start),
    rentalEndDate: toIsoDate(end),
  };
}

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  dt.setUTCDate(dt.getUTCDate() + days);
  return toIsoDate(dt);
}

/**
 * Checks whether two inclusive date ranges [aStart, aEnd] and [bStart, bEnd] overlap.
 * Optionally includes turnaround bufferDays for dry cleaning & atelier inspection.
 */
export function datesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
  bufferDays = 2
): boolean {
  const bufferedBStart = addDays(bStart, -bufferDays);
  const bufferedBEnd = addDays(bEnd, bufferDays);
  return aStart <= bufferedBEnd && aEnd >= bufferedBStart;
}

export function formatReadableDate(isoDate: string): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getMinSelectableEventDate(leadDays = 3): string {
  const now = new Date();
  now.setUTCDate(now.getUTCDate() + leadDays);
  return toIsoDate(now);
}

export function statusLabel(status: string): string {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
