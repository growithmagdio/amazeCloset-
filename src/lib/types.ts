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

export interface ProductSizeInventory {
  size: string;
  stockQty: number;
  chest?: string;
  waist?: string;
  hip?: string;
  length?: string;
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
}

export interface DatabaseSchema {
  products: Product[];
  bookings: Booking[];
  availabilityBlocks: AvailabilityBlock[];
  b2bEnquiries: B2BEnquiry[];
  newsletter: NewsletterSubscriber[];
  contacts: ContactMessage[];
}
