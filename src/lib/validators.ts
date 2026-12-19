import { z } from "zod";

export const createBookingSchema = z.object({
  productId: z.string().min(1),
  customerName: z.string().trim().min(2, "Please enter your full name."),
  customerEmail: z.string().trim().email("Please enter a valid email address."),
  customerPhone: z.string().trim().min(8, "Please enter a valid contact number."),
  size: z.string().min(1, "Please select a size."),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Please choose a valid event date."),
  durationDays: z.union([z.literal(3), z.literal(5), z.literal(7)]),
  deliveryMethod: z.enum(["DOORSTEP", "SHOWROOM_PICKUP"]).default("DOORSTEP"),
  deliveryAddress: z.string().optional(),
  city: z.string().trim().min(2, "Please specify your city."),
  occasion: z.string().optional(),
  paymentMethod: z
    .enum(["RAZORPAY_DEMO", "UPI_DEMO", "CARD_DEMO", "PAY_AT_SHOWROOM"])
    .default("RAZORPAY_DEMO"),
  measurements: z
    .object({
      bustOrChest: z.string().optional(),
      waist: z.string().optional(),
      hip: z.string().optional(),
      shoulder: z.string().optional(),
      sleeveLength: z.string().optional(),
      garmentLength: z.string().optional(),
      heelHeight: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
  notes: z.string().optional(),
});

export const updateBookingSchema = z.object({
  bookingStatus: z
    .enum([
      "PENDING_PAYMENT",
      "CONFIRMED",
      "ALTERATION_IN_PROGRESS",
      "DISPATCHED",
      "WITH_CUSTOMER",
      "RETURN_SCHEDULED",
      "RETURNED_INSPECTION",
      "COMPLETED",
      "CANCELLED",
    ])
    .optional(),
  paymentStatus: z.enum(["PENDING", "PAID", "PARTIAL", "REFUNDED", "FAILED"]).optional(),
  cancellationNote: z.string().optional(),
  inspection: z
    .object({
      inspectedBy: z.string().min(2),
      condition: z.enum(["EXCELLENT", "MINOR_WEAR", "NEEDS_REPAIR", "DAMAGED"]),
      depositRefunded: z.number().min(0),
      deductionAmount: z.number().min(0),
      notes: z.string().optional(),
    })
    .optional(),
});

export const createB2BEnquirySchema = z.object({
  companyName: z.string().trim().min(2, "Company name is required."),
  contactPerson: z.string().trim().min(2, "Contact person is required."),
  email: z.string().trim().email("Valid business email is required."),
  phone: z.string().trim().min(8, "Valid phone number is required."),
  businessType: z.string().min(2, "Select your business type."),
  location: z.string().trim().min(2, "City / location is required."),
  expectedVolume: z.string().min(1, "Select expected rental volume."),
  eventDates: z.string().optional(),
  requestedSkus: z.array(z.string()).optional(),
  message: z.string().trim().min(10, "Please share brief details about your requirement."),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(3),
  designer: z.string().trim().min(2),
  gender: z.enum(["WOMEN", "MEN", "UNISEX"]),
  category: z.string().min(2),
  collectionTag: z.enum([
    "The Bride",
    "The Groom",
    "The Wedding Guest",
    "The Celebration Edit",
  ]),
  occasions: z.array(z.string()).min(1),
  description: z.string().min(10),
  craftNotes: z.string().default("Curated heirloom craftsmanship inspected by AmazeCloset."),
  fabric: z.string().min(2),
  careInstructions: z.string().default("Specialist dry cleaning handled by AmazeCloset after return."),
  color: z.string().min(2),
  colorHex: z.string().default("#C6A36A"),
  rentalPrice3Day: z.number().positive(),
  rentalPrice5Day: z.number().positive().optional(),
  rentalPrice7Day: z.number().positive().optional(),
  retailValue: z.number().positive(),
  securityDeposit: z.number().min(0),
  images: z.array(z.string()).min(1),
  includes: z.array(z.string()).default(["Couture Ensemble", "Archival Garment Cover"]),
  sizes: z
    .array(
      z.object({
        size: z.string(),
        stockQty: z.number().int().min(0),
        chest: z.string().optional(),
        waist: z.string().optional(),
        hip: z.string().optional(),
        length: z.string().optional(),
      })
    )
    .min(1),
  featured: z.boolean().optional(),
  signature: z.boolean().optional(),
  isNewArrival: z.boolean().optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  email: z.string().trim().email("Please enter a valid email."),
  phone: z.string().optional(),
  subject: z.string().trim().min(2, "Please enter a subject."),
  message: z.string().trim().min(10, "Please share how our concierge can assist."),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export const availabilityBlockSchema = z.object({
  productId: z.string().min(1),
  size: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().min(3),
});
