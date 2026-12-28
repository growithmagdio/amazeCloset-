import { BookingStatus, PurchaseStatus } from "./types";

/** Customer-facing wording for every status */
export const STATUS_LABELS: Record<BookingStatus | PurchaseStatus, string> = {
  PENDING_PAYMENT: "Payment Pending",
  CONFIRMED: "Confirmed",
  ALTERATION_IN_PROGRESS: "Fitting & Alterations",
  DISPATCHED: "Dispatched",
  WITH_CUSTOMER: "With You",
  RETURN_SCHEDULED: "Return Scheduled",
  RETURNED_INSPECTION: "Return Inspection",
  COMPLETED: "Completed",
  PROCESSING: "Processing",
  READY_FOR_DISPATCH: "Ready for Dispatch",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const RENTAL_FLOW: BookingStatus[] = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "ALTERATION_IN_PROGRESS",
  "DISPATCHED",
  "WITH_CUSTOMER",
  "RETURN_SCHEDULED",
  "RETURNED_INSPECTION",
  "COMPLETED",
];

export const PURCHASE_FLOW: PurchaseStatus[] = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "READY_FOR_DISPATCH",
  "SHIPPED",
  "DELIVERED",
];

/** Gold for progress, burgundy for cancelled, muted for waiting */
export function statusTone(status: BookingStatus | PurchaseStatus): "pending" | "active" | "done" | "cancelled" {
  if (status === "CANCELLED") return "cancelled";
  if (status === "PENDING_PAYMENT") return "pending";
  if (status === "COMPLETED" || status === "DELIVERED") return "done";
  return "active";
}

export const PAYMENT_METHOD_LABELS: Record<string, string> = {
  RAZORPAY_DEMO: "Razorpay (not connected)",
  UPI_DEMO: "UPI (not connected)",
  CARD_DEMO: "Credit / Debit Card (not connected)",
  PAY_AT_SHOWROOM: "Pay at showroom",
};
