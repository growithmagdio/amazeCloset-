import { NextRequest, NextResponse } from "next/server";
import { createBookingRecord, readDb } from "@/lib/db/store";
import { createBookingSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email");
  const status = searchParams.get("status");

  const db = readDb();
  let bookings = [...db.bookings];

  if (email) {
    bookings = bookings.filter(
      (b) => b.customerEmail.toLowerCase() === email.toLowerCase()
    );
  }
  if (status && status !== "ALL") {
    bookings = bookings.filter((b) => b.bookingStatus === status);
  }

  bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ bookings, total: bookings.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check your booking details.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = createBookingRecord(parsed.data);
    if (result.error || !result.booking) {
      return NextResponse.json(
        { error: result.error ?? "Booking could not be completed." },
        { status: result.status ?? 409 }
      );
    }

    return NextResponse.json({ booking: result.booking }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to process reservation." }, { status: 500 });
  }
}
