import { getMarketplaceData } from "../marketplace/server";
import { vendorMap } from "../marketplace";
import { toLookProduct } from "./index";

/** Listed pieces from approved partners, slimmed for the lookbook pages */
export function getLookbookCatalogue() {
  const { products, vendors, categories } = getMarketplaceData();
  const byId = vendorMap(vendors);
  return { products: products.map((p) => toLookProduct(p, byId)), categories };
}
