import fs from "fs";
import os from "os";
import path from "path";
import { computeRentalWindow, datesOverlap, getRentalPrice } from "../format";
import { INITIAL_DATABASE } from "../seed-data";
import { migrateDatabase } from "../marketplace";
import {
  AvailabilityBlock,
  B2BEnquiry,
  Booking,
  DatabaseSchema,
  Product,
  RentalDuration,
} from "../types";

const DB_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "amazecloset-db.json");

/**
 * DEMO fallback: hosts such as Vercel can't write to the deployed files, so
 * changes go to the server's temporary folder instead. That copy is lost
 * whenever the host restarts the server — fine for a demo, never for real
 * data. The backend team replaces this whole file with the real database.
 */
const FALLBACK_PATH = path.join(os.tmpdir(), "amazecloset-db.json");

function readFallback(): DatabaseSchema | null {
  try {
    if (!fs.existsSync(FALLBACK_PATH)) return null;
    const parsed = JSON.parse(fs.readFileSync(FALLBACK_PATH, "utf-8")) as DatabaseSchema;
    return parsed.products?.length ? parsed : null;
  } catch {
    return null;
  }
}

function ensureDatabaseFile(): DatabaseSchema {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(DB_PATH)) {
      const seeded = migrateDatabase(structuredClone(INITIAL_DATABASE));
      fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), "utf-8");
      return seeded;
    }
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!parsed.products || parsed.products.length === 0) {
      const seeded = migrateDatabase(structuredClone(INITIAL_DATABASE));
      fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), "utf-8");
      return seeded;
    }
    // Older demo files gain vendors, categories and Rent/Buy fields in memory
    return parsed.marketplaceSeeded ? parsed : migrateDatabase(parsed);
  } catch {
    return migrateDatabase(structuredClone(INITIAL_DATABASE));
  }
}

export function readDb(): DatabaseSchema {
  const fallback = readFallback();
  if (fallback) return fallback.marketplaceSeeded ? fallback : migrateDatabase(fallback);
  return ensureDatabaseFile();
}

export function writeDb(data: DatabaseSchema): void {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }
    const tmpPath = `${DB_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
    fs.renameSync(tmpPath, DB_PATH);
  } catch {
    // Read-only host (e.g. Vercel): keep the demo working from the temp folder
    fs.writeFileSync(FALLBACK_PATH, JSON.stringify(data), "utf-8");
  }
}

/**
 * Real inventory & date-overlap conflict verification.
 * Considers:
 * - Active (non-cancelled, non-completed) bookings for the same product & size with a 2-day cleaning buffer
 * - Manual admin availability blocks (e.g. shoots, maintenance, repairs)
 * - Total stockQty configured for that specific size
 */
export function checkProductAvailability(
  productId: string,
  size: string,
  eventDate: string,
  durationDays: RentalDuration = 3
): {
  available: boolean;
  remainingUnits: number;
  stockQty: number;
  rentalStartDate: string;
  rentalEndDate: string;
  conflictReason?: string;
} {
  const db = readDb();
  const product = db.products.find((p) => p.id === productId);
  const { rentalStartDate, rentalEndDate } = computeRentalWindow(eventDate, durationDays);

  if (!product) {
    return {
      available: false,
      remainingUnits: 0,
      stockQty: 0,
      rentalStartDate,
      rentalEndDate,
      conflictReason: "Outfit not found.",
    };
  }

  const sizeEntry = product.sizes.find((s) => s.size.toLowerCase() === size.toLowerCase());
  const stockQty = sizeEntry ? sizeEntry.stockQty : 0;

  if (stockQty <= 0) {
    return {
      available: false,
      remainingUnits: 0,
      stockQty: 0,
      rentalStartDate,
      rentalEndDate,
      conflictReason: `Size ${size} is currently unavailable in inventory.`,
    };
  }

  const overlappingBookings = db.bookings.filter((b) => {
    if (b.productId !== productId) return false;
    if (b.size.toLowerCase() !== size.toLowerCase()) return false;
    if (b.bookingStatus === "CANCELLED" || b.bookingStatus === "COMPLETED") return false;
    return datesOverlap(rentalStartDate, rentalEndDate, b.rentalStartDate, b.rentalEndDate, 2);
  });

  const overlappingBlocks = db.availabilityBlocks.filter((blk) => {
    if (blk.productId !== productId) return false;
    if (blk.size.toLowerCase() !== "all" && blk.size.toLowerCase() !== size.toLowerCase()) {
      return false;
    }
    return datesOverlap(rentalStartDate, rentalEndDate, blk.startDate, blk.endDate, 0);
  });

  if (overlappingBlocks.length > 0) {
    return {
      available: false,
      remainingUnits: 0,
      stockQty,
      rentalStartDate,
      rentalEndDate,
      conflictReason: `Reserved internally for "${overlappingBlocks[0].reason}" during these dates.`,
    };
  }

  const remainingUnits = Math.max(0, stockQty - overlappingBookings.length);
  if (remainingUnits <= 0) {
    return {
      available: false,
      remainingUnits: 0,
      stockQty,
      rentalStartDate,
      rentalEndDate,
      conflictReason: `Size ${size} is already reserved for overlapping dates (including our 2-day atelier care buffer).`,
    };
  }

  return {
    available: true,
    remainingUnits,
    stockQty,
    rentalStartDate,
    rentalEndDate,
  };
}

export function isProductAvailableOnDate(product: Product, eventDate: string): boolean {
  return product.sizes.some(
    (s) => checkProductAvailability(product.id, s.size, eventDate, 3).available
  );
}

export function createBookingRecord(input: {
  productId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  size: string;
  eventDate: string;
  durationDays: RentalDuration;
  deliveryMethod: "DOORSTEP" | "SHOWROOM_PICKUP";
  deliveryAddress?: string;
  city: string;
  occasion?: string;
  paymentMethod: "RAZORPAY_DEMO" | "UPI_DEMO" | "CARD_DEMO" | "PAY_AT_SHOWROOM";
  measurements?: Booking["measurements"];
  notes?: string;
}): { booking?: Booking; error?: string; status?: number } {
  const db = readDb();
  const product = db.products.find((p) => p.id === input.productId);
  if (!product) {
    return { error: "Selected outfit was not found.", status: 404 };
  }

  const availability = checkProductAvailability(
    product.id,
    input.size,
    input.eventDate,
    input.durationDays
  );

  if (!availability.available) {
    return {
      error: availability.conflictReason ?? "This size is unavailable for the selected event date.",
      status: 409,
    };
  }

  const rentalAmount = getRentalPrice(product, input.durationDays);
  const securityDeposit = product.securityDeposit;
  const totalAmount = rentalAmount + securityDeposit;
  const now = new Date().toISOString();
  const refSuffix = String(Math.floor(1000 + Math.random() * 9000));

  const newBooking: Booking = {
    id: `bk-${Date.now()}-${refSuffix}`,
    bookingRef: `AC-${new Date().getFullYear()}-${refSuffix}`,
    productId: product.id,
    productName: product.name,
    productImage: product.images[0],
    productSlug: product.slug,
    designer: product.designer,
    customerName: input.customerName,
    customerEmail: input.customerEmail,
    customerPhone: input.customerPhone,
    size: input.size,
    eventDate: input.eventDate,
    rentalStartDate: availability.rentalStartDate,
    rentalEndDate: availability.rentalEndDate,
    durationDays: input.durationDays,
    measurements: input.measurements,
    deliveryMethod: input.deliveryMethod,
    deliveryAddress: input.deliveryAddress,
    city: input.city,
    occasion: input.occasion,
    rentalAmount,
    securityDeposit,
    totalAmount,
    paymentMethod: input.paymentMethod,
    // No payment gateway is connected: never record a payment as taken.
    // The backend sets PAID / CONFIRMED only after the gateway verifies payment.
    paymentStatus: "PENDING",
    paymentRef: undefined,
    bookingStatus: "PENDING_PAYMENT",
    notes: input.notes,
    createdAt: now,
    updatedAt: now,
  };

  db.bookings.unshift(newBooking);
  writeDb(db);
  return { booking: newBooking };
}

export function createB2BEnquiryRecord(
  input: Omit<B2BEnquiry, "id" | "enquiryRef" | "status" | "createdAt">
): B2BEnquiry {
  const db = readDb();
  const num = 100 + db.b2bEnquiries.length + Math.floor(Math.random() * 90);
  const record: B2BEnquiry = {
    id: `b2b-${Date.now()}`,
    enquiryRef: `AC-B2B-${num}`,
    ...input,
    status: "NEW",
    createdAt: new Date().toISOString(),
  };
  db.b2bEnquiries.unshift(record);
  writeDb(db);
  return record;
}

export function createAvailabilityBlockRecord(input: {
  productId: string;
  size: string;
  startDate: string;
  endDate: string;
  reason: string;
}): { block?: AvailabilityBlock; error?: string } {
  const db = readDb();
  const product = db.products.find((p) => p.id === input.productId);
  if (!product) return { error: "Product not found." };

  const block: AvailabilityBlock = {
    id: `blk-${Date.now()}`,
    productId: product.id,
    productName: product.name,
    size: input.size,
    startDate: input.startDate,
    endDate: input.endDate,
    reason: input.reason,
    createdAt: new Date().toISOString(),
  };
  db.availabilityBlocks.unshift(block);
  writeDb(db);
  return { block };
}
