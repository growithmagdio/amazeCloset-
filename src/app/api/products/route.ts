import { NextRequest, NextResponse } from "next/server";
import { isProductAvailableOnDate, readDb, writeDb } from "@/lib/db/store";
import { createProductSchema } from "@/lib/validators";
import { Product } from "@/lib/types";
import {
  apparelOnly,
  canBuy,
  canRent,
  departmentOf,
  popularityScore,
  publicProducts,
  subcategoryOf,
  vendorMap,
} from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const db = readDb();

  // Only products from approved partners are listed publicly
  let items = publicProducts(db);
  const vendorsById = vendorMap(db.vendors);

  /* Marketplace filters */
  const department = searchParams.get("department");
  const subcategory = searchParams.get("subcategory");
  const mode = searchParams.get("mode")?.toUpperCase();
  const vendorSlug = searchParams.get("vendor");
  const city = searchParams.get("city");
  const audience = searchParams.get("for")?.toUpperCase();
  const maxBuy = searchParams.get("maxBuy");

  if (department === "apparel") items = apparelOnly(items);
  else if (department && department !== "ALL") items = items.filter((p) => departmentOf(p) === department);
  if (subcategory && subcategory !== "ALL") items = items.filter((p) => subcategoryOf(p) === subcategory);
  if (mode === "RENT") items = items.filter(canRent);
  if (mode === "BUY") items = items.filter(canBuy);
  if (vendorSlug && vendorSlug !== "ALL")
    items = items.filter((p) => p.vendorId && vendorsById[p.vendorId]?.slug === vendorSlug);
  if (city && city !== "ALL")
    items = items.filter((p) => p.vendorId && vendorsById[p.vendorId]?.city === city);
  if (audience === "BRIDE" || audience === "GROOM" || audience === "GUEST")
    items = items.filter((p) => (p.audience ?? []).includes(audience));
  if (maxBuy) {
    const max = Number(maxBuy);
    if (!Number.isNaN(max)) items = items.filter((p) => canBuy(p) && (p.purchasePrice ?? 0) <= max);
  }

  const gender = searchParams.get("gender");
  const category = searchParams.get("category");
  const occasion = searchParams.get("occasion");
  const collection = searchParams.get("collection");
  const size = searchParams.get("size");
  const color = searchParams.get("color");
  const minPrice = searchParams.get("minPrice");
  const maxPrice = searchParams.get("maxPrice");
  const q = searchParams.get("q");
  const eventDate = searchParams.get("eventDate");
  const featured = searchParams.get("featured");
  const signature = searchParams.get("signature");
  const sort = searchParams.get("sort") ?? "featured";

  if (gender && gender !== "ALL") {
    items = items.filter((p) => p.gender === gender.toUpperCase());
  }
  if (category && category !== "ALL") {
    items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
  }
  if (occasion && occasion !== "ALL") {
    items = items.filter((p) =>
      p.occasions.some((o) => o.toLowerCase() === occasion.toLowerCase())
    );
  }
  if (collection && collection !== "ALL") {
    items = items.filter(
      (p) => p.collectionTag.toLowerCase() === collection.toLowerCase()
    );
  }
  if (size && size !== "ALL") {
    items = items.filter((p) =>
      p.sizes.some((s) => s.size.toLowerCase() === size.toLowerCase() && s.stockQty > 0)
    );
  }
  if (color && color !== "ALL") {
    items = items.filter((p) => p.color.toLowerCase().includes(color.toLowerCase()));
  }
  if (minPrice) {
    const min = Number(minPrice);
    if (!Number.isNaN(min)) items = items.filter((p) => p.rentalPrice3Day >= min);
  }
  if (maxPrice) {
    const max = Number(maxPrice);
    if (!Number.isNaN(max)) items = items.filter((p) => p.rentalPrice3Day <= max);
  }
  if (featured === "true") items = items.filter((p) => p.featured);
  if (signature === "true") items = items.filter((p) => p.signature);

  if (q && q.trim().length > 0) {
    const query = q.trim().toLowerCase();
    items = items.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.designer.toLowerCase().includes(query) ||
        p.color.toLowerCase().includes(query) ||
        p.occasions.some((o) => o.toLowerCase().includes(query))
    );
  }

  if (eventDate && /^\d{4}-\d{2}-\d{2}$/.test(eventDate)) {
    items = items.filter((p) => isProductAvailableOnDate(p, eventDate));
  }

  // In the Buy view, price sorting follows the purchase price
  const priceOf = (p: (typeof items)[number]) => (mode === "BUY" ? p.purchasePrice ?? 0 : p.rentalPrice3Day);
  if (sort === "price_asc") {
    items.sort((a, b) => priceOf(a) - priceOf(b));
  } else if (sort === "price_desc") {
    items.sort((a, b) => priceOf(b) - priceOf(a));
  } else if (sort === "popular") {
    items.sort((a, b) => popularityScore(b) - popularityScore(a));
  } else if (sort === "newest") {
    items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } else {
    items.sort((a, b) => Number(b.featured) - Number(a.featured) || Number(b.signature) - Number(a.signature));
  }

  return NextResponse.json({ products: items, total: items.length });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid product details.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const db = readDb();
    const data = parsed.data;
    const baseSlug = data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const uniqueSlug = db.products.some((p) => p.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const product: Product = {
      id: `prod-${Date.now()}`,
      slug: uniqueSlug,
      sku: `AC-${data.gender[0]}-${Math.floor(100 + Math.random() * 899)}`,
      name: data.name,
      designer: data.designer,
      gender: data.gender,
      category: data.category,
      collectionTag: data.collectionTag,
      occasions: data.occasions,
      description: data.description,
      craftNotes: data.craftNotes,
      fabric: data.fabric,
      careInstructions: data.careInstructions,
      color: data.color,
      colorHex: data.colorHex,
      rentalPrice3Day: data.rentalPrice3Day,
      rentalPrice5Day: data.rentalPrice5Day ?? Math.round(data.rentalPrice3Day * 1.3),
      rentalPrice7Day: data.rentalPrice7Day ?? Math.round(data.rentalPrice3Day * 1.6),
      retailValue: data.retailValue,
      securityDeposit: data.securityDeposit,
      featured: data.featured ?? false,
      signature: data.signature ?? false,
      isNewArrival: data.isNewArrival ?? true,
      images: data.images,
      deliveryLeadDays: 3,
      includes: data.includes,
      sizes: data.sizes,
      rating: 5.0,
      reviewsCount: 0,
      createdAt: new Date().toISOString(),
    };

    db.products.unshift(product);
    writeDb(db);
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create outfit." }, { status: 500 });
  }
}
