import { NextResponse } from "next/server";
import { readDb } from "@/lib/db/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = readDb();
  const activeBookings = db.bookings.filter(
    (b) => b.bookingStatus !== "CANCELLED"
  );

  const rentalRevenue = activeBookings
    .filter((b) => b.paymentStatus === "PAID" || b.paymentStatus === "REFUNDED")
    .reduce((sum, b) => sum + b.rentalAmount, 0);

  const depositsHeld = activeBookings
    .filter((b) => b.paymentStatus === "PAID" && b.bookingStatus !== "COMPLETED")
    .reduce((sum, b) => sum + b.securityDeposit, 0);

  const totalUnits = db.products.reduce(
    (sum, p) => sum + p.sizes.reduce((s, sz) => s + sz.stockQty, 0),
    0
  );

  const uniqueCustomers = new Set(
    db.bookings.map((b) => b.customerEmail.toLowerCase())
  ).size;

  const categoryBreakdown: Record<string, number> = {};
  for (const b of activeBookings) {
    const product = db.products.find((p) => p.id === b.productId);
    const key = product?.category ?? "Other";
    categoryBreakdown[key] = (categoryBreakdown[key] ?? 0) + b.rentalAmount;
  }

  return NextResponse.json({
    metrics: {
      totalOutfits: db.products.length,
      totalUnits,
      activeBookingsCount: activeBookings.filter((b) => b.bookingStatus !== "COMPLETED").length,
      totalBookingsCount: db.bookings.length,
      rentalRevenue,
      depositsHeld,
      b2bEnquiriesCount: db.b2bEnquiries.length,
      openBlocksCount: db.availabilityBlocks.length,
      uniqueCustomers,
      newsletterCount: db.newsletter.length,
    },
    categoryBreakdown: Object.entries(categoryBreakdown).map(([category, revenue]) => ({
      category,
      revenue,
    })),
    recentBookings: db.bookings.slice(0, 6),
    recentEnquiries: db.b2bEnquiries.slice(0, 5),
    blocks: db.availabilityBlocks,
    customers: Array.from(
      db.bookings.reduce((map, b) => {
        const key = b.customerEmail.toLowerCase();
        const existing = map.get(key);
        if (existing) {
          existing.bookingsCount += 1;
          existing.totalSpent += b.rentalAmount;
        } else {
          map.set(key, {
            name: b.customerName,
            email: b.customerEmail,
            phone: b.customerPhone,
            city: b.city,
            bookingsCount: 1,
            totalSpent: b.rentalAmount,
          });
        }
        return map;
      }, new Map<string, { name: string; email: string; phone: string; city: string; bookingsCount: number; totalSpent: number }>())
    ).map(([, v]) => v),
  });
}
