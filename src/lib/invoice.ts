import { CustomerOrder } from "@/lib/types";
import { sizeLabel } from "@/lib/cart";
import { invoiceNumberFor } from "@/lib/demo-store";

/**
 * DEMO invoice, generated in the browser from the saved order the moment the
 * simulated payment succeeds. The seller details below are placeholders until
 * AmazeCloset supplies its registered business name, address and GSTIN.
 */
export const INVOICE_SELLER = {
  name: "AmazeCloset",
  line1: "Flagship Atelier (studio address to be configured)",
  email: "concierge@amazecloset.in",
  phone: "+91 00000 00000",
};

export interface InvoiceLine {
  description: string;
  detail: string;
  kind: "Rental" | "Purchase";
  amount: number;
}

export interface Invoice {
  number: string;
  orderRef: string;
  issuedAt: string;
  paidAt?: string;
  method?: string;
  txnRef?: string;
  billTo: { name: string; email: string; phone: string; address: string[] };
  lines: InvoiceLine[];
  rentalSubtotal: number;
  purchaseSubtotal: number;
  delivery: number | null;
  /** Charges, excluding the refundable deposit */
  chargesTotal: number;
  deposits: number;
  totalPaid: number;
}

const METHOD_NAMES: Record<string, string> = {
  UPI: "UPI",
  CREDIT_CARD: "Credit card",
  DEBIT_CARD: "Debit card",
  NET_BANKING: "Net banking",
};

const fmtDate = (iso: string) =>
  new Date(iso.length === 10 ? `${iso}T00:00:00` : iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export function buildInvoice(order: CustomerOrder): Invoice {
  const a = order.address;
  const address = [a.line1, a.line2, [a.city, a.state].filter(Boolean).join(", "), a.pincode].filter(Boolean) as string[];
  const lines: InvoiceLine[] = [
    ...order.rentals.map((r) => ({
      description: r.name,
      detail: `Rental · ${sizeLabel(r.size, r.fit)} · ${r.durationDays} days · event ${fmtDate(r.eventDate)} · ${r.bookingRef}`,
      kind: "Rental" as const,
      amount: r.rentalPrice,
    })),
    ...order.shipments.flatMap((s) =>
      s.items.map((i) => ({
        description: i.name,
        detail: `Purchase · ${sizeLabel(i.size, i.fit)}${i.quantity > 1 ? ` × ${i.quantity}` : ""} · ships from ${s.vendorName} · ${s.shipmentRef}`,
        kind: "Purchase" as const,
        amount: i.lineTotal,
      }))
    ),
  ];
  const t = order.totals;
  const charges = t.rentalSubtotal + t.purchaseSubtotal + (t.delivery ?? 0);
  return {
    number: order.payment?.invoiceNo ?? invoiceNumberFor(order.orderRef),
    orderRef: order.orderRef,
    issuedAt: order.payment?.paidAt ?? order.updatedAt,
    paidAt: order.payment?.paidAt,
    method: order.payment?.method ? METHOD_NAMES[order.payment.method] : undefined,
    txnRef: order.payment?.txnRef,
    billTo: { name: order.customer.name, email: order.customer.email, phone: order.customer.phone, address },
    lines,
    rentalSubtotal: t.rentalSubtotal,
    purchaseSubtotal: t.purchaseSubtotal,
    delivery: t.delivery,
    chargesTotal: charges,
    deposits: t.deposits,
    totalPaid: t.total,
  };
}

/** Plain-text amount for the PDF (the built-in PDF fonts have no ₹ sign) */
const inr = (n: number) => `INR ${Math.round(n).toLocaleString("en-IN")}`;

export async function downloadInvoicePdf(order: CustomerOrder) {
  const inv = buildInvoice(order);
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 48;
  let y = 0;

  // Header band
  doc.setFillColor(16, 13, 13);
  doc.rect(0, 0, W, 96, "F");
  doc.setTextColor(246, 240, 232);
  doc.setFont("times", "normal");
  doc.setFontSize(26);
  doc.text("AmazeCloset", M, 52);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(198, 163, 106);
  doc.text("COUTURE RENTALS & PURCHASES", M, 70);
  doc.setFontSize(18);
  doc.setTextColor(246, 240, 232);
  doc.text("INVOICE", W - M, 52, { align: "right" });
  doc.setFontSize(9);
  doc.setTextColor(198, 163, 106);
  doc.text(inv.number, W - M, 70, { align: "right" });

  // Meta
  y = 130;
  doc.setTextColor(67, 26, 40);
  doc.setFontSize(8);
  doc.text("BILLED TO", M, y);
  doc.text("FROM", W / 2 + 10, y);
  doc.setTextColor(16, 13, 13);
  doc.setFontSize(10);
  const billTo = [inv.billTo.name, ...inv.billTo.address, inv.billTo.phone, inv.billTo.email];
  billTo.forEach((l, i) => doc.text(l, M, y + 16 + i * 14));
  [INVOICE_SELLER.name, INVOICE_SELLER.line1, INVOICE_SELLER.phone, INVOICE_SELLER.email].forEach((l, i) =>
    doc.text(l, W / 2 + 10, y + 16 + i * 14)
  );
  y += 16 + Math.max(billTo.length, 4) * 14 + 18;

  const meta: [string, string][] = [
    ["Invoice date", fmtDate(inv.issuedAt)],
    ["Order", inv.orderRef],
    ["Payment", inv.method ? `${inv.method} (simulated)` : "Simulated"],
    ["Transaction", inv.txnRef ?? "-"],
  ];
  doc.setFillColor(246, 240, 232);
  doc.rect(M, y, W - 2 * M, 44, "F");
  const colW = (W - 2 * M) / 4;
  meta.forEach(([k, v], i) => {
    doc.setFontSize(7);
    doc.setTextColor(99, 91, 85);
    doc.text(k.toUpperCase(), M + 12 + i * colW, y + 17);
    doc.setFontSize(9.5);
    doc.setTextColor(16, 13, 13);
    doc.text(v, M + 12 + i * colW, y + 32);
  });
  y += 72;

  // Lines
  doc.setFontSize(7.5);
  doc.setTextColor(99, 91, 85);
  doc.text("ITEM", M, y);
  doc.text("AMOUNT", W - M, y, { align: "right" });
  y += 8;
  doc.setDrawColor(198, 163, 106);
  doc.setLineWidth(0.8);
  doc.line(M, y, W - M, y);
  y += 18;
  for (const l of inv.lines) {
    if (y > H - 200) {
      doc.addPage();
      y = 60;
    }
    doc.setFontSize(10.5);
    doc.setTextColor(16, 13, 13);
    doc.text(doc.splitTextToSize(l.description, W - 2 * M - 110), M, y);
    doc.text(inr(l.amount), W - M, y, { align: "right" });
    doc.setFontSize(8);
    doc.setTextColor(99, 91, 85);
    const det = doc.splitTextToSize(l.detail, W - 2 * M - 110);
    doc.text(det, M, y + 13);
    y += 13 + det.length * 10 + 12;
    doc.setDrawColor(230, 224, 216);
    doc.setLineWidth(0.5);
    doc.line(M, y - 8, W - M, y - 8);
  }

  // Totals
  y += 6;
  const rows: [string, string, boolean?][] = [];
  if (inv.rentalSubtotal) rows.push(["Rental charges", inr(inv.rentalSubtotal)]);
  if (inv.purchaseSubtotal) rows.push(["Purchases", inr(inv.purchaseSubtotal)]);
  rows.push(["Delivery", inv.delivery ? inr(inv.delivery) : "Included"]);
  rows.push(["Total charges", inr(inv.chargesTotal), true]);
  if (inv.deposits) rows.push(["Refundable security deposit", inr(inv.deposits)]);
  const tx = W - M - 220;
  for (const [k, v, bold] of rows) {
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(bold ? 16 : 66, bold ? 13 : 60, bold ? 13 : 56);
    doc.text(k, tx, y);
    doc.text(v, W - M, y, { align: "right" });
    y += 17;
  }
  doc.setFillColor(67, 26, 40);
  doc.rect(tx - 12, y - 4, W - M - tx + 12, 32, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(246, 240, 232);
  doc.text("Amount paid", tx, y + 16);
  doc.text(inr(inv.totalPaid), W - M - 8, y + 16, { align: "right" });
  doc.setFont("helvetica", "normal");
  y += 52;

  // Notes
  doc.setFontSize(8);
  doc.setTextColor(99, 91, 85);
  const notes = [
    "The refundable security deposit is returned within 2 to 4 business days after the rental is collected and inspected.",
    "DEMO INVOICE: payment was simulated and no money was taken. This is not a tax invoice; GST details will appear once AmazeCloset's billing is connected.",
  ];
  for (const n of notes) {
    const t = doc.splitTextToSize(n, W - 2 * M);
    doc.text(t, M, y);
    y += t.length * 11 + 4;
  }
  doc.setFontSize(7.5);
  doc.setTextColor(198, 163, 106);
  doc.text("Thank you for choosing AmazeCloset.", W / 2, H - 36, { align: "center" });

  doc.save(`${inv.number}.pdf`);
  return inv.number;
}
