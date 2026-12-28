/**
 * Marketplace demo data: category tree, partner vendors and the
 * jewellery / accessories demo catalogue.
 *
 * DEMO ONLY. Vendors, prices and stock here exist to show the UI.
 * The backend team replaces this with real partner records.
 * Do not reference these ids from production logic.
 */
import { Audience, CategoryNode, ListingMode, Product, Vendor } from "../types";

const CREATED = "2026-12-28T09:00:00.000Z";

/* ------------------------------------------------------------------ */
/* Category tree — the single source for menus, shop pages and filters */
/* ------------------------------------------------------------------ */
export const DEFAULT_CATEGORIES: CategoryNode[] = [
  {
    slug: "women",
    name: "Womenswear",
    description:
      "Bridal lehengas, heirloom sarees, couture gowns and celebration Anarkalis from India's finest ateliers.",
    image: "/images/bridal-burgundy-lehenga.jpg",
    order: 1,
    subcategories: [
      { slug: "bridal-lehengas", name: "Bridal Lehengas" },
      { slug: "sarees", name: "Sarees" },
      { slug: "gowns", name: "Gowns" },
      { slug: "anarkalis", name: "Anarkalis" },
      { slug: "party-wear", name: "Party Wear" },
      { slug: "ethnic-wear", name: "Ethnic Wear" },
    ],
  },
  {
    slug: "men",
    name: "Menswear",
    description:
      "Raw silk sherwanis, royal Jodhpuris, velvet bandhgalas and kurta sets tailored for every ceremony.",
    image: "/images/groom-ivory-sherwani.jpg",
    order: 2,
    subcategories: [
      { slug: "sherwanis", name: "Sherwanis" },
      { slug: "indo-western", name: "Indo-Western" },
      { slug: "kurta-sets", name: "Kurta Sets" },
      { slug: "wedding-wear", name: "Wedding Wear" },
      { slug: "formal-ethnic-wear", name: "Formal Ethnic Wear" },
    ],
  },
  {
    slug: "jewellery",
    name: "Jewellery",
    description:
      "Kundan, polki and South Indian temple jewellery to rent for the day or keep for a lifetime.",
    image: "/images/jewellery-kundan-choker.jpg",
    order: 3,
    subcategories: [
      { slug: "necklaces", name: "Necklaces" },
      { slug: "earrings", name: "Earrings" },
      { slug: "bangles", name: "Bangles" },
      { slug: "rings", name: "Rings" },
      { slug: "maang-tikka", name: "Maang Tikka" },
      { slug: "nathichutti", name: "Nathichutti" },
      { slug: "bridal-sets", name: "Bridal Jewellery Sets" },
    ],
  },
  {
    slug: "accessories",
    name: "Accessories",
    description:
      "Zardozi clutches, velvet potlis and finishing pieces that complete the look.",
    image: "/images/accessory-zardozi-box-clutch.jpg",
    order: 4,
    subcategories: [
      { slug: "handbags", name: "Handbags" },
      { slug: "clutches", name: "Clutches" },
      { slug: "fashion-accessories", name: "Fashion Accessories" },
      { slug: "occasion-accessories", name: "Other Occasion Accessories" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Partner vendors (demo)                                              */
/* ------------------------------------------------------------------ */
const vendor = (v: Omit<Vendor, "createdAt" | "status"> & { status?: Vendor["status"] }): Vendor => ({
  status: "APPROVED",
  createdAt: CREATED,
  ...v,
});

export const DEMO_VENDORS: Vendor[] = [
  vendor({
    id: "v-amazecloset-atelier",
    slug: "amazecloset-couture-atelier",
    name: "AmazeCloset Couture Atelier",
    businessType: "House Atelier",
    city: "Chennai",
    description:
      "AmazeCloset's own couture archive: bridal lehengas and celebration wear, inspected and finished in-house.",
    dispatchDays: 2,
    returnPolicy: "Rentals are collected after your event. Purchases can be exchanged within 7 days if unworn.",
  }),
  vendor({
    id: "v-house-of-mewar",
    slug: "house-of-mewar-heritage",
    name: "House of Mewar Heritage",
    businessType: "Menswear Label",
    city: "Udaipur",
    description: "Raw silk sherwanis, Jodhpuris and kurta sets cut in the Rajputana tradition.",
    dispatchDays: 3,
    returnPolicy: "Purchases can be exchanged within 7 days if unworn with tags attached.",
  }),
  vendor({
    id: "v-varanasi-loom",
    slug: "varanasi-loom-collective",
    name: "Varanasi Loom Collective",
    businessType: "Handloom Collective",
    city: "Varanasi",
    description: "Handwoven Banarasi silk sarees from master weavers on the ghats of Varanasi.",
    dispatchDays: 4,
    returnPolicy: "Handwoven pieces can be exchanged within 7 days if unworn.",
  }),
  vendor({
    id: "v-maison-deva",
    slug: "maison-deva-studio",
    name: "Maison Deva Studio",
    businessType: "Designer Studio",
    city: "New Delhi",
    description: "Sculpted couture gowns and contemporary Indo-Western drapes for receptions and sangeets.",
    dispatchDays: 3,
    returnPolicy: "Purchases can be exchanged within 7 days if unworn.",
  }),
  vendor({
    id: "v-sartorial-noir",
    slug: "sartorial-noir-mumbai",
    name: "Sartorial Noir Mumbai",
    businessType: "Menswear Label",
    city: "Mumbai",
    description: "Velvet tuxedos and midnight bandhgalas for black-tie receptions.",
    dispatchDays: 3,
    returnPolicy: "Purchases can be exchanged within 7 days if unworn.",
  }),
  vendor({
    id: "v-kundan-co",
    slug: "kundan-and-co-jewels",
    name: "Kundan & Co. Jewels",
    businessType: "Jewellery House",
    city: "Jaipur",
    description: "Kundan, polki and meenakari pieces handset by karigars in Jaipur's Johari Bazaar.",
    dispatchDays: 3,
    returnPolicy: "Jewellery purchases can be returned within 7 days in original packaging.",
  }),
  vendor({
    id: "v-thanjavur-temple",
    slug: "thanjavur-temple-jewels",
    name: "Thanjavur Temple Jewels",
    businessType: "Temple Jewellery Atelier",
    city: "Chennai",
    description: "South Indian temple jewellery for brides: harams, nethi chuttis and complete bridal sets.",
    dispatchDays: 2,
    returnPolicy: "Jewellery purchases can be returned within 7 days in original packaging.",
  }),
  vendor({
    id: "v-zari-lane",
    slug: "zari-lane-accessories",
    name: "Zari Lane Accessories",
    businessType: "Accessories Label",
    city: "Hyderabad",
    description: "Zardozi clutches and velvet potlis embroidered in the workshops of old Hyderabad.",
    dispatchDays: 2,
    returnPolicy: "Accessories can be returned within 7 days if unused.",
  }),
  vendor({
    id: "v-kanchi-silk",
    slug: "kanchi-silk-house",
    name: "Kanchi Silk House",
    businessType: "Saree Boutique",
    city: "Kanchipuram",
    description: "Applied to list Kanchipuram silk sarees. Awaiting approval.",
    dispatchDays: 4,
    returnPolicy: "To be confirmed on approval.",
    status: "PENDING",
  }),
];

/** Existing outfits: designer label → listing vendor */
export const DESIGNER_TO_VENDOR: Record<string, string> = {
  "AmazeCloset Couture Atelier": "v-amazecloset-atelier",
  "House of Mewar Heritage": "v-house-of-mewar",
  "Varanasi Loom Collective": "v-varanasi-loom",
  "Maison Deva Studio": "v-maison-deva",
  "Sartorial Noir Mumbai": "v-sartorial-noir",
};

/** Old flat categories → marketplace department / sub-category */
export const LEGACY_CATEGORY_MAP: Record<string, { department: string; subcategory: string }> = {
  "Bridal Lehengas": { department: "women", subcategory: "bridal-lehengas" },
  "Designer Sarees": { department: "women", subcategory: "sarees" },
  "Wedding Gowns": { department: "women", subcategory: "gowns" },
  "Reception Dresses": { department: "women", subcategory: "party-wear" },
  "Anarkali Suits": { department: "women", subcategory: "anarkalis" },
  "Indo-Western Wear": { department: "women", subcategory: "ethnic-wear" },
  "Designer Sherwanis": { department: "men", subcategory: "sherwanis" },
  "Wedding Suits": { department: "men", subcategory: "wedding-wear" },
  Tuxedos: { department: "men", subcategory: "wedding-wear" },
  "Jodhpuri Sets": { department: "men", subcategory: "formal-ethnic-wear" },
  "Kurta Sets": { department: "men", subcategory: "kurta-sets" },
  "Indo-Western Outfits": { department: "men", subcategory: "indo-western" },
};

type Overrides = Partial<
  Pick<Product, "department" | "subcategory" | "modes" | "purchasePrice" | "mrp" | "audience">
> & { saleQty?: Record<string, number> };

/** Marketplace fields for the 12 original outfits (four also offered to buy, as demos) */
export const EXISTING_PRODUCT_OVERRIDES: Record<string, Overrides> = {
  "prod-zohra-lehenga": { subcategory: "bridal-lehengas", audience: ["BRIDE"] },
  "prod-raghav-sherwani": { audience: ["GROOM"] },
  "prod-banarasi-saree": {
    audience: ["GUEST", "BRIDE"],
    modes: ["RENT", "BUY"],
    purchasePrice: 52000,
    mrp: 74000,
    saleQty: { S: 1, M: 1 },
  },
  "prod-aria-gown": { audience: ["BRIDE"] },
  "prod-emerald-anarkali": {
    audience: ["GUEST"],
    modes: ["RENT", "BUY"],
    purchasePrice: 68000,
    mrp: 96000,
    saleQty: { S: 1, M: 2, L: 1 },
  },
  "prod-midnight-tuxedo": { audience: ["GROOM", "GUEST"] },
  "prod-burgundy-jodhpuri": { audience: ["GROOM"] },
  "prod-ivory-twilight-lehenga": { audience: ["BRIDE"] },
  "prod-royal-velvet-reception-dress": {
    audience: ["GUEST"],
    modes: ["RENT", "BUY"],
    purchasePrice: 54000,
    mrp: 78000,
    saleQty: { XS: 1, S: 1, M: 1 },
  },
  "prod-obsidian-couple-sherwani": { audience: ["GROOM"] },
  "prod-heritage-bridal-colonnade": { subcategory: "bridal-lehengas", audience: ["BRIDE"] },
  "prod-festive-kurta-ensemble": {
    audience: ["GUEST"],
    modes: ["RENT", "BUY"],
    purchasePrice: 44000,
    mrp: 64000,
    saleQty: { M: 2, L: 2 },
  },
};

/* ------------------------------------------------------------------ */
/* Jewellery & accessories demo catalogue                              */
/* ------------------------------------------------------------------ */
interface DemoItem {
  id: string;
  slug: string;
  name: string;
  vendorId: string;
  department: "jewellery" | "accessories";
  subcategory: string;
  category: string;
  modes: ListingMode[];
  rent?: [number, number, number];
  deposit?: number;
  purchasePrice?: number;
  mrp?: number;
  retailValue: number;
  audience: Audience[];
  occasions: string[];
  collectionTag: Product["collectionTag"];
  color: string;
  colorHex: string;
  image: string;
  description: string;
  craftNotes: string;
  material: string;
  includes: string[];
  sizes: { size: string; rent: number; sale: number }[];
  specifications: { label: string; value: string }[];
  rating: number;
  reviewsCount: number;
  isNewArrival?: boolean;
}

const JEWELLERY_CARE =
  "Store flat in the velvet case provided. Keep away from perfume, water and humidity; wipe gently with a dry cloth.";

const DEMO_ITEMS: DemoItem[] = [
  {
    id: "prod-rani-kundan-choker",
    slug: "rani-kundan-polki-choker",
    name: "Rani Kundan Polki Choker",
    vendorId: "v-kundan-co",
    department: "jewellery",
    subcategory: "necklaces",
    category: "Necklaces",
    modes: ["RENT", "BUY"],
    rent: [4500, 5800, 7200],
    deposit: 15000,
    purchasePrice: 38000,
    mrp: 42000,
    retailValue: 42000,
    audience: ["BRIDE"],
    occasions: ["Wedding", "Reception", "Engagement"],
    collectionTag: "The Bride",
    color: "Antique Gold",
    colorHex: "#B8924A",
    image: "/images/jewellery-kundan-choker.jpg",
    description:
      "A bridal choker of uncut polki set in kundan, finished with emerald drops and three cascading strands of pearls.",
    craftNotes: "Each stone is handset in gold foil by Jaipur karigars over several weeks.",
    material: "Gold-plated brass, kundan polki, emerald-tone drops, shell pearls",
    includes: ["Choker with pearl strands", "Velvet presentation case"],
    sizes: [{ size: "Free Size", rent: 2, sale: 2 }],
    specifications: [
      { label: "Metal", value: "Gold-plated brass" },
      { label: "Stones", value: "Kundan polki, emerald-tone drops" },
      { label: "Closure", value: "Adjustable silk dori" },
      { label: "Weight", value: "Approx. 210 g" },
    ],
    rating: 4.9,
    reviewsCount: 21,
    isNewArrival: true,
  },
  {
    id: "prod-meenakshi-jhumkas",
    slug: "meenakshi-temple-jhumkas",
    name: "Meenakshi Temple Jhumkas",
    vendorId: "v-thanjavur-temple",
    department: "jewellery",
    subcategory: "earrings",
    category: "Earrings",
    modes: ["BUY"],
    purchasePrice: 6800,
    mrp: 7500,
    retailValue: 7500,
    audience: ["BRIDE", "GUEST"],
    occasions: ["Wedding", "Mehendi", "Sangeet", "Engagement"],
    collectionTag: "The Wedding Guest",
    color: "Antique Gold",
    colorHex: "#B8924A",
    image: "/images/jewellery-temple-jhumkas.jpg",
    description: "Bell-shaped temple jhumkas with ruby-tone stones and swinging pearl drops.",
    craftNotes: "Cast and hand-finished in antique gold by Chennai temple jewellery artisans.",
    material: "Gold-plated silver alloy, ruby-tone stones, shell pearls",
    includes: ["Pair of jhumkas", "Jewellery pouch"],
    sizes: [{ size: "Free Size", rent: 0, sale: 6 }],
    specifications: [
      { label: "Metal", value: "Gold-plated silver alloy" },
      { label: "Stones", value: "Ruby-tone stones, pearls" },
      { label: "Closure", value: "Push-back" },
      { label: "Length", value: "6.5 cm" },
    ],
    rating: 4.8,
    reviewsCount: 46,
  },
  {
    id: "prod-gulnaar-bangles",
    slug: "gulnaar-meenakari-bangle-stack",
    name: "Gulnaar Meenakari Bangle Stack",
    vendorId: "v-kundan-co",
    department: "jewellery",
    subcategory: "bangles",
    category: "Bangles",
    modes: ["RENT", "BUY"],
    rent: [2200, 2900, 3500],
    deposit: 6000,
    purchasePrice: 14500,
    mrp: 16000,
    retailValue: 16000,
    audience: ["BRIDE", "GUEST"],
    occasions: ["Wedding", "Mehendi", "Sangeet", "Haldi"],
    collectionTag: "The Bride",
    color: "Antique Gold",
    colorHex: "#B8924A",
    image: "/images/jewellery-meenakari-bangles.jpg",
    description: "A stack of six kundan bangles with red meenakari enamel and pearl borders.",
    craftNotes: "Enamel is hand-painted and kiln-fired before the kundan is set.",
    material: "Gold-plated brass, meenakari enamel, kundan, shell pearls",
    includes: ["Set of 6 bangles", "Bangle box"],
    sizes: [
      { size: "2.4", rent: 1, sale: 2 },
      { size: "2.6", rent: 2, sale: 3 },
      { size: "2.8", rent: 1, sale: 2 },
    ],
    specifications: [
      { label: "Metal", value: "Gold-plated brass" },
      { label: "Finish", value: "Red meenakari enamel" },
      { label: "Pieces", value: "6 bangles" },
      { label: "Sizes", value: "2.4, 2.6, 2.8" },
    ],
    rating: 4.8,
    reviewsCount: 33,
  },
  {
    id: "prod-noor-maang-tikka",
    slug: "noor-polki-maang-tikka",
    name: "Noor Polki Maang Tikka",
    vendorId: "v-kundan-co",
    department: "jewellery",
    subcategory: "maang-tikka",
    category: "Maang Tikka",
    modes: ["RENT", "BUY"],
    rent: [1500, 1900, 2400],
    deposit: 4000,
    purchasePrice: 8900,
    mrp: 9900,
    retailValue: 9900,
    audience: ["BRIDE"],
    occasions: ["Wedding", "Engagement", "Nikah"],
    collectionTag: "The Bride",
    color: "Antique Gold",
    colorHex: "#B8924A",
    image: "/images/jewellery-polki-maang-tikka.jpg",
    description: "A round polki maang tikka with a single emerald drop on a fine pearl chain.",
    craftNotes: "Lightweight by design so it sits comfortably through a long ceremony.",
    material: "Gold-plated brass, polki, emerald-tone drop, shell pearls",
    includes: ["Maang tikka", "Velvet pouch"],
    sizes: [{ size: "Free Size", rent: 2, sale: 3 }],
    specifications: [
      { label: "Metal", value: "Gold-plated brass" },
      { label: "Stones", value: "Polki, emerald-tone drop" },
      { label: "Chain", value: "Pearl, 18 cm with hook" },
    ],
    rating: 4.9,
    reviewsCount: 18,
    isNewArrival: true,
  },
  {
    id: "prod-mayil-pendant-necklace",
    slug: "mayil-temple-pendant-necklace",
    name: "Mayil Temple Pendant Necklace",
    vendorId: "v-thanjavur-temple",
    department: "jewellery",
    subcategory: "necklaces",
    category: "Necklaces",
    modes: ["RENT", "BUY"],
    rent: [2800, 3600, 4400],
    deposit: 9000,
    purchasePrice: 21500,
    mrp: 24000,
    retailValue: 24000,
    audience: ["BRIDE", "GUEST"],
    occasions: ["Wedding", "Reception", "Engagement"],
    collectionTag: "The Wedding Guest",
    color: "Antique Gold",
    colorHex: "#B8924A",
    image: "/images/jewellery-mayil-pendant-necklace.jpg",
    description:
      "A temple choker with a peacock (mayil) pendant in ruby and green stones, framed by long pearl strands.",
    craftNotes: "The peacock motif is cast in the Nagas style and finished by hand.",
    material: "Gold-plated silver alloy, ruby- and emerald-tone stones, shell pearls",
    includes: ["Choker with peacock pendant", "Long pearl strands", "Velvet case"],
    sizes: [{ size: "Free Size", rent: 2, sale: 2 }],
    specifications: [
      { label: "Metal", value: "Gold-plated silver alloy" },
      { label: "Stones", value: "Ruby- and emerald-tone" },
      { label: "Closure", value: "Adjustable silk dori" },
    ],
    rating: 4.9,
    reviewsCount: 27,
  },
  {
    id: "prod-thilaka-nethi-chutti",
    slug: "thilaka-nethi-chutti",
    name: "Thilaka Nethi Chutti",
    vendorId: "v-thanjavur-temple",
    department: "jewellery",
    subcategory: "nathichutti",
    category: "Nathichutti",
    modes: ["RENT"],
    rent: [1800, 2300, 2900],
    deposit: 5000,
    retailValue: 18000,
    audience: ["BRIDE"],
    occasions: ["Wedding", "Engagement"],
    collectionTag: "The Bride",
    color: "Antique Gold",
    colorHex: "#B8924A",
    image: "/images/jewellery-nethi-chutti.jpg",
    description:
      "A South Indian bridal nethi chutti with a ruby centre pendant and pearl side chains, with matching sun and moon ornaments.",
    craftNotes: "Rented as a set so the sun, moon and centre chain match exactly.",
    material: "Gold-plated silver alloy, ruby-tone stones, shell pearls",
    includes: ["Nethi chutti", "Surya and chandra side ornaments", "Velvet case"],
    sizes: [{ size: "Free Size", rent: 3, sale: 0 }],
    specifications: [
      { label: "Metal", value: "Gold-plated silver alloy" },
      { label: "Pieces", value: "3 (chutti, sun, moon)" },
      { label: "Fastening", value: "Hair hooks" },
    ],
    rating: 5,
    reviewsCount: 12,
    isNewArrival: true,
  },
  {
    id: "prod-kalyani-bridal-set",
    slug: "kalyani-temple-bridal-set",
    name: "Kalyani Temple Bridal Set",
    vendorId: "v-thanjavur-temple",
    department: "jewellery",
    subcategory: "bridal-sets",
    category: "Bridal Jewellery Sets",
    modes: ["RENT"],
    rent: [9500, 12400, 15200],
    deposit: 35000,
    retailValue: 98000,
    audience: ["BRIDE"],
    occasions: ["Wedding", "Reception"],
    collectionTag: "The Bride",
    color: "Antique Gold",
    colorHex: "#B8924A",
    image: "/images/jewellery-temple-bridal-set.jpg",
    description:
      "The complete South Indian bridal set: long haram, choker, jhumkas and vanki armlet in ruby and emerald.",
    craftNotes: "Every piece is checked and polished between brides by the atelier.",
    material: "Gold-plated silver alloy, ruby- and emerald-tone stones",
    includes: ["Long haram", "Choker", "Jhumkas", "Vanki armlet", "Carved wooden case"],
    sizes: [{ size: "Free Size", rent: 2, sale: 0 }],
    specifications: [
      { label: "Metal", value: "Gold-plated silver alloy" },
      { label: "Pieces", value: "4" },
      { label: "Haram length", value: "Approx. 76 cm" },
    ],
    rating: 5,
    reviewsCount: 9,
  },
  {
    id: "prod-zehra-box-clutch",
    slug: "zehra-zardozi-box-clutch",
    name: "Zehra Zardozi Box Clutch",
    vendorId: "v-zari-lane",
    department: "accessories",
    subcategory: "clutches",
    category: "Clutches",
    modes: ["BUY"],
    purchasePrice: 5400,
    mrp: 6200,
    retailValue: 6200,
    audience: ["GUEST", "BRIDE"],
    occasions: ["Reception", "Sangeet", "Wedding", "Special Celebrations"],
    collectionTag: "The Wedding Guest",
    color: "Champagne Gold",
    colorHex: "#D8BF8F",
    image: "/images/accessory-zardozi-box-clutch.jpg",
    description: "A structured box clutch in champagne silk, dense zardozi on one side and burgundy velvet on the other.",
    craftNotes: "Hand-embroidered with gold zari and sequins over two weeks.",
    material: "Silk, velvet, zardozi embroidery, metal frame",
    includes: ["Clutch", "Detachable chain strap", "Dust bag"],
    sizes: [{ size: "One Size", rent: 0, sale: 8 }],
    specifications: [
      { label: "Material", value: "Silk and velvet" },
      { label: "Size", value: "20 × 12 × 5 cm" },
      { label: "Strap", value: "Detachable chain" },
    ],
    rating: 4.7,
    reviewsCount: 38,
    isNewArrival: true,
  },
  {
    id: "prod-gulabo-potli",
    slug: "gulabo-velvet-potli",
    name: "Gulabo Velvet Potli",
    vendorId: "v-zari-lane",
    department: "accessories",
    subcategory: "handbags",
    category: "Handbags",
    modes: ["RENT", "BUY"],
    rent: [900, 1200, 1500],
    deposit: 2000,
    purchasePrice: 3900,
    mrp: 4500,
    retailValue: 4500,
    audience: ["BRIDE", "GUEST"],
    occasions: ["Wedding", "Mehendi", "Sangeet", "Haldi"],
    collectionTag: "The Celebration Edit",
    color: "Deep Burgundy",
    colorHex: "#5A1E2E",
    image: "/images/accessory-velvet-potli.jpg",
    description: "A burgundy velvet potli with gold zardozi flowers, tassel drawstrings and a pearl handle.",
    craftNotes: "Embroidered by hand in Hyderabad; the pearl handle is strung to order.",
    material: "Velvet, zardozi embroidery, shell pearls",
    includes: ["Potli bag", "Dust bag"],
    sizes: [{ size: "One Size", rent: 3, sale: 10 }],
    specifications: [
      { label: "Material", value: "Velvet" },
      { label: "Size", value: "22 × 18 cm" },
      { label: "Closure", value: "Drawstring" },
    ],
    rating: 4.8,
    reviewsCount: 52,
  },
  {
    id: "prod-taara-cocktail-ring",
    slug: "taara-polki-cocktail-ring",
    name: "Taara Polki Cocktail Ring",
    vendorId: "v-kundan-co",
    department: "jewellery",
    subcategory: "rings",
    category: "Rings",
    modes: ["BUY"],
    purchasePrice: 4200,
    mrp: 4800,
    retailValue: 4800,
    audience: ["GUEST"],
    occasions: ["Reception", "Sangeet", "Engagement", "Birthday"],
    collectionTag: "The Wedding Guest",
    color: "Antique Gold",
    colorHex: "#B8924A",
    image: "/images/jewellery-polki-cocktail-ring.jpg",
    description: "A statement cocktail ring with a polki cluster, a ruby accent and a halo of pearls.",
    craftNotes: "Open-backed setting lets the polki catch the light.",
    material: "Gold-plated brass, polki, ruby-tone stone, shell pearls",
    includes: ["Ring", "Ring box"],
    sizes: [
      { size: "12", rent: 0, sale: 3 },
      { size: "14", rent: 0, sale: 4 },
      { size: "16", rent: 0, sale: 2 },
    ],
    specifications: [
      { label: "Metal", value: "Gold-plated brass" },
      { label: "Stones", value: "Polki, ruby-tone accent" },
      { label: "Ring sizes", value: "12, 14, 16 (Indian)" },
    ],
    rating: 4.7,
    reviewsCount: 29,
  },
];

export const DEMO_MARKETPLACE_PRODUCTS: Product[] = DEMO_ITEMS.map((d, i) => {
  const rent = d.rent ?? [0, 0, 0];
  const vendorName = DEMO_VENDORS.find((v) => v.id === d.vendorId)?.name ?? "";
  return {
    id: d.id,
    slug: d.slug,
    sku: `AC-${d.department === "jewellery" ? "J" : "A"}-${String(501 + i)}`,
    name: d.name,
    designer: vendorName,
    gender: "WOMEN",
    category: d.category,
    collectionTag: d.collectionTag,
    occasions: d.occasions,
    description: d.description,
    craftNotes: d.craftNotes,
    fabric: d.material,
    careInstructions: JEWELLERY_CARE,
    color: d.color,
    colorHex: d.colorHex,
    rentalPrice3Day: rent[0],
    rentalPrice5Day: rent[1],
    rentalPrice7Day: rent[2],
    retailValue: d.retailValue,
    securityDeposit: d.deposit ?? 0,
    featured: false,
    signature: false,
    isNewArrival: d.isNewArrival ?? false,
    images: [d.image],
    deliveryLeadDays: 3,
    includes: d.includes,
    sizes: d.sizes.map((s) => ({ size: s.size, stockQty: s.rent, saleQty: s.sale })),
    rating: d.rating,
    reviewsCount: d.reviewsCount,
    createdAt: new Date(Date.UTC(2026, 11, 20 + (i % 8), 10)).toISOString(),
    vendorId: d.vendorId,
    department: d.department,
    subcategory: d.subcategory,
    modes: d.modes,
    purchasePrice: d.purchasePrice,
    mrp: d.mrp,
    audience: d.audience,
    specifications: d.specifications,
  };
});
