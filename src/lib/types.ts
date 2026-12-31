export type Gender = "WOMEN" | "MEN" | "UNISEX";

export type RentalDuration = 3 | 5 | 7;

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "ALTERATION_IN_PROGRESS"
  | "DISPATCHED"
  | "WITH_CUSTOMER"
  | "RETURN_SCHEDULED"
  | "RETURNED_INSPECTION"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus = "PENDING" | "PAID" | "PARTIAL" | "REFUNDED" | "FAILED";

export type EnquiryStatus = "NEW" | "IN_REVIEW" | "PROPOSAL_SENT" | "APPROVED" | "DECLINED";

/* ---------------------------------------------------------------
 * Marketplace (multi-vendor, Rent / Buy)
 * ------------------------------------------------------------- */

/** How a product can be taken home. Never assume both. */
export type ListingMode = "RENT" | "BUY";

/** Who the piece is for (used by filters and personalised discovery) */
export type Audience = "BRIDE" | "GROOM" | "GUEST";

export type VendorStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export interface Vendor {
  id: string;
  slug: string;
  name: string;
  /** e.g. Bridal Boutique, Jewellery Shop, Designer Label */
  businessType: string;
  city: string;
  description: string;
  establishedYear?: number;
  status: VendorStatus;
  /** Working days the vendor needs to dispatch a purchase */
  dispatchDays: number;
  /** Short return / exchange note shown on purchase items */
  returnPolicy: string;
  createdAt: string;
}

export interface CategoryNode {
  slug: string;
  name: string;
  description: string;
  image?: string;
  order: number;
  subcategories: { slug: string; name: string }[];
}

export interface ProductSizeInventory {
  size: string;
  stockQty: number;
  chest?: string;
  waist?: string;
  hip?: string;
  length?: string;
  /** Units available to buy in this size (purchase stock, separate from rental units) */
  saleQty?: number;
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  designer: string;
  gender: Gender;
  category: string;
  collectionTag: "The Bride" | "The Groom" | "The Wedding Guest" | "The Celebration Edit";
  occasions: string[];
  description: string;
  craftNotes: string;
  fabric: string;
  careInstructions: string;
  color: string;
  colorHex: string;
  rentalPrice3Day: number;
  rentalPrice5Day: number;
  rentalPrice7Day: number;
  retailValue: number;
  securityDeposit: number;
  featured: boolean;
  signature: boolean;
  isNewArrival: boolean;
  images: string[];
  deliveryLeadDays: number;
  includes: string[];
  sizes: ProductSizeInventory[];
  rating: number;
  reviewsCount: number;
  createdAt: string;

  /* Marketplace fields (optional so older records still load) */
  vendorId?: string;
  /** Category tree slug, e.g. "women", "jewellery" */
  department?: string;
  /** Sub-category slug within the department, e.g. "necklaces" */
  subcategory?: string;
  /** Defaults to ["RENT"] when missing */
  modes?: ListingMode[];
  /** Selling price when BUY is enabled */
  purchasePrice?: number;
  /** Original price (MRP) shown struck through when there is a discount */
  mrp?: number;
  audience?: Audience[];
  specifications?: { label: string; value: string }[];
}

export interface Measurements {
  bustOrChest?: string;
  waist?: string;
  hip?: string;
  shoulder?: string;
  sleeveLength?: string;
  garmentLength?: string;
  heelHeight?: string;
  notes?: string;
}

/** Customer's own measurements, chosen with the "Custom" size option.
 *  baseSize is the stocked size the atelier alters from (used for availability). */
export interface CustomFit extends Measurements {
  baseSize: string;
}

export interface DamageInspection {
  id: string;
  inspectedBy: string;
  condition: "EXCELLENT" | "MINOR_WEAR" | "NEEDS_REPAIR" | "DAMAGED";
  depositRefunded: number;
  deductionAmount: number;
  notes?: string;
  inspectedAt: string;
}

export interface Booking {
  id: string;
  bookingRef: string;
  productId: string;
  productName: string;
  productImage: string;
  productSlug: string;
  designer: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  size: string;
  eventDate: string; // YYYY-MM-DD
  rentalStartDate: string; // YYYY-MM-DD
  rentalEndDate: string; // YYYY-MM-DD
  durationDays: RentalDuration;
  measurements?: Measurements;
  deliveryMethod: "DOORSTEP" | "SHOWROOM_PICKUP";
  deliveryAddress?: string;
  city: string;
  occasion?: string;
  rentalAmount: number;
  securityDeposit: number;
  totalAmount: number;
  paymentMethod: "RAZORPAY_DEMO" | "UPI_DEMO" | "CARD_DEMO" | "PAY_AT_SHOWROOM";
  paymentStatus: PaymentStatus;
  paymentRef?: string;
  bookingStatus: BookingStatus;
  cancellationNote?: string;
  notes?: string;
  inspection?: DamageInspection;
  createdAt: string;
  updatedAt: string;
}

export interface AvailabilityBlock {
  id: string;
  productId: string;
  productName: string;
  size: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  createdAt: string;
}

export interface B2BEnquiry {
  id: string;
  enquiryRef: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  businessType: string;
  location: string;
  expectedVolume: string;
  eventDates?: string;
  requestedSkus?: string[];
  message: string;
  status: EnquiryStatus;
  createdAt: string;
}

export interface CustomerAccount {
  name: string;
  email: string;
  phone: string;
  city: string;
  measurements: Measurements;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface CartItem {
  /** RENT when missing (older bags) */
  mode?: ListingMode;
  productId: string;
  slug: string;
  name: string;
  designer: string;
  image: string;
  category: string;
  size: string;
  eventDate: string;
  durationDays: RentalDuration;
  rentalPrice: number;
  securityDeposit: number;
  occasion?: string;
  /** BUY items */
  quantity?: number;
  /** Purchase stock for this size when it was added */
  maxQuantity?: number;
  purchasePrice?: number;
  vendorName?: string;
  /** Set when the customer chose "Custom" and gave their own measurements */
  fit?: CustomFit;
}

export interface DatabaseSchema {
  products: Product[];
  bookings: Booking[];
  availabilityBlocks: AvailabilityBlock[];
  b2bEnquiries: B2BEnquiry[];
  newsletter: NewsletterSubscriber[];
  contacts: ContactMessage[];
  vendors: Vendor[];
  categories: CategoryNode[];
  /** Set once the demo marketplace catalogue has been added */
  marketplaceSeeded?: boolean;
}

/* ---------------------------------------------------------------
 * Customer accounts, addresses and orders (Phase 3)
 * DEMO: stored in the browser by src/lib/demo-store until the
 * backend provides real authentication and an orders API.
 * ------------------------------------------------------------- */

export interface Address {
  id: string;
  label: string; // Home, Work, Venue...
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  measurements: Measurements;
  addresses: Address[];
  createdAt: string;
  /** True for the one-click demo account */
  isDemo?: boolean;
  /** Personalisation chosen when the account was created (all optional) */
  preferences?: CustomerPreferences;
  /** When the customer accepted the Terms and Privacy Policy */
  consentAt?: string;
}

export type ShoppingFor = "MYSELF" | "WEDDING" | "FAMILY";
export type PreferredCategory = "women" | "men" | "jewellery" | "accessories";

export interface CustomerPreferences {
  shoppingFor?: ShoppingFor;
  role?: Audience;
  occasions: string[];
  categories: PreferredCategory[];
  city?: string;
  updatedAt: string;
}

export type PurchaseStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "PROCESSING"
  | "READY_FOR_DISPATCH"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export interface OrderRentalLine {
  bookingRef: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  category: string;
  vendorName?: string;
  size: string;
  eventDate: string;
  rentalStartDate: string;
  rentalEndDate: string;
  durationDays: RentalDuration;
  rentalPrice: number;
  securityDeposit: number;
  fulfilment: "DOORSTEP" | "SHOWROOM_PICKUP";
  status: BookingStatus;
  fit?: CustomFit;
}

export interface OrderPurchaseLine {
  productId: string;
  slug: string;
  name: string;
  image: string;
  category: string;
  vendorId?: string;
  vendorName?: string;
  size: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  fit?: CustomFit;
}

/** One shipment per partner for purchased pieces */
export interface VendorShipment {
  shipmentRef: string;
  vendorId?: string;
  vendorName: string;
  items: OrderPurchaseLine[];
  subtotal: number;
  status: PurchaseStatus;
}

export type DemoPayMethod = "UPI" | "CREDIT_CARD" | "DEBIT_CARD" | "NET_BANKING";
export type DemoPayOutcome = "SUCCESS" | "FAILED" | "PENDING";
export interface DemoPayment {
  method?: DemoPayMethod;
  /** Last answer from the simulated bank */
  lastOutcome?: DemoPayOutcome;
  attempts: number;
  /** Pieces are held until this time (ISO) while the customer pays */
  holdUntil?: string;
  /** Simulated transaction reference, set when the payment succeeds */
  txnRef?: string;
  paidAt?: string;
  /** Invoice generated automatically when the payment succeeds */
  invoiceNo?: string;
}

export interface CustomerOrder {
  id: string;
  orderRef: string;
  userId: string;
  customer: { name: string; email: string; phone: string };
  address: Address;
  paymentMethod: Booking["paymentMethod"];
  /** PENDING until the (simulated, demo) payment step succeeds */
  paymentStatus: PaymentStatus;
  /** DEMO: simulated payment. No card, UPI or bank details are ever collected. */
  payment?: DemoPayment;
  rentals: OrderRentalLine[];
  shipments: VendorShipment[];
  totals: {
    rentalSubtotal: number;
    deposits: number;
    purchaseSubtotal: number;
    /** Delivery is confirmed by the partner later; not charged in the demo */
    delivery: number | null;
    total: number;
  };
  notes?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

/* ---------------------------------------------------------------
 * Lookbook (Phase 4)
 * DEMO: kept in the browser by src/lib/lookbook/store.ts until the
 * backend provides the lookbook API (see docs/MARKETPLACE.md).
 * ------------------------------------------------------------- */

/** One piece placed in a look: a catalogue product or a piece the customer owns */
export interface LookItem {
  id: string;
  /** Slot id from buildLookSlots, e.g. "outfit", "necklace", "bag" */
  slotId: string;
  source: "CATALOGUE" | "WARDROBE";
  /* CATALOGUE */
  productId?: string;
  /** Only a mode the product supports; checked again before the bag */
  mode?: ListingMode;
  /** Empty until the customer chooses one */
  size?: string;
  /** Own measurements when the customer chose "Custom" (size holds the base size) */
  fit?: CustomFit;
  /* WARDROBE */
  wardrobeItemId?: string;
  /** Display copy kept in case the piece is later unlisted. Prices are never taken from here. */
  snapshot: { name: string; designer?: string; vendorName?: string; image?: string };
  addedAt: string;
}

export interface Look {
  id: string;
  name: string;
  /** YYYY-MM-DD. Rental pieces are priced and checked for this date. */
  eventDate?: string;
  durationDays: RentalDuration;
  items: LookItem[];
  notes?: string;
  /** When the customer pressed "Save look". Saved looks appear in Compare. */
  savedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Lookbook {
  id: string;
  name: string;
  occasion?: string;
  /** Optional notes from the customer (venue, theme, colours) */
  notes?: string;
  looks: Look[];
  /** Optional budget used by Compare (₹, estimated spend, deposits excluded) */
  budgetTarget?: number | null;
  /** null while the customer is a guest; set to the customer id when they sign in */
  ownerUserId: string | null;
  createdAt: string;
  updatedAt: string;
}

/** A piece the customer already owns. Always ₹0 and never sent to checkout. */
export interface WardrobeItem {
  id: string;
  name: string;
  slotId: string;
  /** Small JPEG data URL, resized in the browser. Never uploaded in the demo. */
  photo?: string;
  notes?: string;
  ownerUserId: string | null;
  createdAt: string;
}

export type LookRequestStatus = "REQUESTED" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

/** Optional styling appointment for a look. Not a reservation. */
export interface LookRequest {
  id: string;
  requestRef: string;
  lookbookId: string;
  lookId: string;
  lookName: string;
  lookbookName: string;
  format: "STUDIO_VISIT" | "VIDEO_CALL";
  preferredDate: string;
  preferredWindow: string;
  city: string;
  contact: { name: string; phone: string; email: string };
  notes?: string;
  pieces: { name: string; mode?: ListingMode; owned: boolean }[];
  status: LookRequestStatus;
  ownerUserId: string | null;
  createdAt: string;
  updatedAt: string;
}
