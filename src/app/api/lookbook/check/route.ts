import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkProductAvailability, readDb } from "@/lib/db/store";
import { canBuy, canRent, publicProducts } from "@/lib/marketplace";
import { getMinSelectableEventDate, getRentalPrice } from "@/lib/format";
import { MIN_EVENT_LEAD_DAYS, PieceCheck } from "@/lib/lookbook";

export const dynamic = "force-dynamic";

const schema = z.object({
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional(),
  durationDays: z.union([z.literal(3), z.literal(5), z.literal(7)]),
  items: z
    .array(
      z.object({
        key: z.string().min(1).max(80),
        productId: z.string().min(1).max(120),
        mode: z.enum(["RENT", "BUY"]),
        size: z.string().max(40).nullable().optional(),
      })
    )
    .max(30),
});

/**
 * Checks every catalogue piece of a look against the current catalogue:
 * listing status, Rent / Buy support, size, purchase stock and rental
 * availability for the look's dates. Returns the current prices.
 * Nothing is reserved.
 */
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid lookbook check request." }, { status: 400 });
  }
  const { eventDate, durationDays, items } = parsed.data;
  const db = readDb();
  const listed = new Map(publicProducts(db).map((p) => [p.id, p]));
  const minDate = getMinSelectableEventDate(MIN_EVENT_LEAD_DAYS);

  const results: PieceCheck[] = items.map(({ key, productId, mode, size }) => {
    const p = listed.get(productId);
    if (!p) return { key, status: "NOT_LISTED", message: "This piece is no longer listed." };

    if (mode === "BUY") {
      if (!canBuy(p)) return { key, status: "UNAVAILABLE", message: "This piece is no longer offered to buy." };
      const base = { purchasePrice: p.purchasePrice };
      if (!size) return { key, status: "NEEDS_DETAILS", message: "Choose a size.", ...base };
      const saleQty = p.sizes.find((s) => s.size === size)?.saleQty ?? 0;
      if (saleQty <= 0) return { key, status: "UNAVAILABLE", message: "Sold out in this size.", saleQty: 0, ...base };
      return { key, status: "AVAILABLE", saleQty, ...base };
    }

    if (!canRent(p)) return { key, status: "UNAVAILABLE", message: "This piece is no longer offered to rent." };
    const base = { rentalPrice: getRentalPrice(p, durationDays), securityDeposit: p.securityDeposit };
    if (!size) return { key, status: "NEEDS_DETAILS", message: "Choose a size.", ...base };
    if (!eventDate) return { key, status: "NEEDS_DETAILS", message: "Add an event date.", ...base };
    if (eventDate < minDate) {
      return { key, status: "UNAVAILABLE", message: "This event date is too soon for rental delivery.", ...base };
    }
    const a = checkProductAvailability(p.id, size, eventDate, durationDays);
    return a.available
      ? { key, status: "AVAILABLE", remainingUnits: a.remainingUnits, ...base }
      : { key, status: "UNAVAILABLE", message: a.conflictReason ?? "Not available for these dates.", ...base };
  });

  return NextResponse.json({ checkedAt: new Date().toISOString(), eventDate: eventDate ?? null, durationDays, results });
}
