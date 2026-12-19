import { NextRequest, NextResponse } from "next/server";
import { checkProductAvailability } from "@/lib/db/store";
import { RentalDuration } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get("productId") ?? "";
  const size = searchParams.get("size") ?? "";
  const eventDate = searchParams.get("eventDate") ?? "";
  const durationRaw = Number(searchParams.get("durationDays") ?? "3");
  const durationDays: RentalDuration =
    durationRaw === 5 ? 5 : durationRaw === 7 ? 7 : 3;

  if (!productId || !size || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    return NextResponse.json(
      { error: "productId, size, and YYYY-MM-DD eventDate are required." },
      { status: 400 }
    );
  }

  const result = checkProductAvailability(productId, size, eventDate, durationDays);
  return NextResponse.json(result);
}
