/** Rent or Buy view on the collection pages (shared by server pages and the client grid) */
export type CatalogMode = "ALL" | "RENT" | "BUY";

export const parseCatalogMode = (v?: string | null): CatalogMode =>
  v?.toUpperCase() === "RENT" ? "RENT" : v?.toUpperCase() === "BUY" ? "BUY" : "ALL";
