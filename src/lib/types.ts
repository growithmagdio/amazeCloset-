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
