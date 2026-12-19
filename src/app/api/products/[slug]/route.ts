import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = readDb();
  const product = db.products.find((p) => p.slug === slug || p.id === slug);

  if (!product) {
    return NextResponse.json({ error: "Outfit not found." }, { status: 404 });
  }

  const similar = db.products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.gender === product.gender || p.category === product.category)
    )
    .slice(0, 4);

  const reservedDates = db.bookings
    .filter(
      (b) =>
        b.productId === product.id &&
        b.bookingStatus !== "CANCELLED" &&
        b.bookingStatus !== "COMPLETED"
    )
    .map((b) => ({
      size: b.size,
      startDate: b.rentalStartDate,
      endDate: b.rentalEndDate,
      type: "booking" as const,
    }));

  const blockedDates = db.availabilityBlocks
    .filter((blk) => blk.productId === product.id)
    .map((blk) => ({
      size: blk.size,
      startDate: blk.startDate,
      endDate: blk.endDate,
      reason: blk.reason,
      type: "block" as const,
    }));

  return NextResponse.json({
    product,
    similar,
    unavailableRanges: [...reservedDates, ...blockedDates],
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const body = await req.json();
    const db = readDb();
    const idx = db.products.findIndex((p) => p.slug === slug || p.id === slug);
    if (idx === -1) {
      return NextResponse.json({ error: "Outfit not found." }, { status: 404 });
    }

    const updated = {
      ...db.products[idx],
      ...body,
      id: db.products[idx].id,
      slug: db.products[idx].slug,
    };
    db.products[idx] = updated;
    writeDb(db);
    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update outfit." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const db = readDb();
  const next = db.products.filter((p) => p.slug !== slug && p.id !== slug);
  if (next.length === db.products.length) {
    return NextResponse.json({ error: "Outfit not found." }, { status: 404 });
  }
  db.products = next;
  writeDb(db);
  return NextResponse.json({ deleted: true });
}
