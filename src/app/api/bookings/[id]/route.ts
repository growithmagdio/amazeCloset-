import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db/store";
import { updateBookingSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const booking = db.bookings.find((b) => b.id === id || b.bookingRef === id);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  return NextResponse.json({ booking });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = readDb();
    const idx = db.bookings.findIndex((b) => b.id === id || b.bookingRef === id);
    if (idx === -1) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const existing = db.bookings[idx];
    const updated = {
      ...existing,
      bookingStatus: parsed.data.bookingStatus ?? existing.bookingStatus,
      paymentStatus: parsed.data.paymentStatus ?? existing.paymentStatus,
      cancellationNote: parsed.data.cancellationNote ?? existing.cancellationNote,
      inspection: parsed.data.inspection
        ? {
            id: existing.inspection?.id ?? `insp-${Date.now()}`,
            ...parsed.data.inspection,
            inspectedAt: new Date().toISOString(),
          }
        : existing.inspection,
      updatedAt: new Date().toISOString(),
    };

    db.bookings[idx] = updated;
    writeDb(db);
    return NextResponse.json({ booking: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const next = db.bookings.filter((b) => b.id !== id && b.bookingRef !== id);
  if (next.length === db.bookings.length) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }
  db.bookings = next;
  writeDb(db);
  return NextResponse.json({ deleted: true });
}
