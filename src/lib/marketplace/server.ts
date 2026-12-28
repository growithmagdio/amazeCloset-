import { readDb } from "../db/store";
import { departmentOf, publicProducts, subcategoryOf } from "./index";

/** Everything a marketplace page needs, already limited to approved partners */
export function getMarketplaceData() {
  const db = readDb();
  const products = publicProducts(db);
  const vendors = db.vendors.filter((v) => v.status === "APPROVED");
  const categories = [...db.categories].sort((a, b) => a.order - b.order);
  return { db, products, vendors, categories };
}

/** Product counts per sub-category within a department */
export function subcategoryCounts(products: ReturnType<typeof getMarketplaceData>["products"], department: string) {
  const counts: Record<string, number> = {};
  for (const p of products) {
    if (departmentOf(p) !== department) continue;
    const sub = subcategoryOf(p);
    if (sub) counts[sub] = (counts[sub] ?? 0) + 1;
  }
  return counts;
}
