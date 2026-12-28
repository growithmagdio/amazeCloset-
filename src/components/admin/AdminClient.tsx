"use client";

import React, { useEffect, useState } from "react";
import {
  BarChart3,
  Briefcase,
  CalendarX2,
  ClipboardCheck,
  LayoutDashboard,
  Package,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import {
  AvailabilityBlock,
  B2BEnquiry,
  Booking,
  BookingStatus,
  EnquiryStatus,
  Product,
} from "@/lib/types";
import { formatINR, formatReadableDate, statusLabel } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";
import { ALL_CATEGORIES, OCCASIONS } from "@/lib/constants";

type AdminTab =
  | "overview"
  | "products"
  | "bookings"
  | "calendar"
  | "b2b"
  | "customers";

interface OverviewData {
  metrics: {
    totalOutfits: number;
    totalUnits: number;
    activeBookingsCount: number;
    totalBookingsCount: number;
    rentalRevenue: number;
    depositsHeld: number;
    b2bEnquiriesCount: number;
    openBlocksCount: number;
    uniqueCustomers: number;
    newsletterCount: number;
  };
  categoryBreakdown: Array<{ category: string; revenue: number }>;
  customers: Array<{
    name: string;
    email: string;
    phone: string;
    city: string;
    bookingsCount: number;
    totalSpent: number;
  }>;
}

const BOOKING_STATUS_OPTIONS: BookingStatus[] = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "ALTERATION_IN_PROGRESS",
  "DISPATCHED",
  "WITH_CUSTOMER",
  "RETURN_SCHEDULED",
  "RETURNED_INSPECTION",
  "COMPLETED",
  "CANCELLED",
];

const ENQUIRY_STATUS_OPTIONS: EnquiryStatus[] = [
  "NEW",
  "IN_REVIEW",
  "PROPOSAL_SENT",
  "APPROVED",
  "DECLINED",
];

export function AdminClient() {
  const { showToast } = useApp();
  const [tab, setTab] = useState<AdminTab>("overview");
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blocks, setBlocks] = useState<AvailabilityBlock[]>([]);
  const [enquiries, setEnquiries] = useState<B2BEnquiry[]>([]);
  const [loading, setLoading] = useState(true);

  const [newProductOpen, setNewProductOpen] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    designer: "AmazeCloset Couture Atelier",
    gender: "WOMEN" as "WOMEN" | "MEN",
    category: ALL_CATEGORIES[0] as string,
    color: "Champagne Gold",
    fabric: "Pure Silk & Hand Zardozi",
    rentalPrice3Day: 14500,
    retailValue: 135000,
    securityDeposit: 9000,
    description: "Curated luxury Indian celebration ensemble ready for bespoke rental.",
    image: "/images/bridal-burgundy-lehenga.jpg",
  });

  const [blockForm, setBlockForm] = useState({
    productId: "",
    size: "M",
    startDate: "2027-02-01",
    endDate: "2027-02-04",
    reason: "Atelier Inspection & Maintenance",
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ov, pr, bk, bl, eq] = await Promise.all([
        fetch("/api/admin/overview").then((r) => r.json()),
        fetch("/api/products").then((r) => r.json()),
        fetch("/api/bookings").then((r) => r.json()),
        fetch("/api/admin/blocks").then((r) => r.json()),
        fetch("/api/b2b/enquiries").then((r) => r.json()),
      ]);
      setOverview(ov);
      setProducts(pr.products ?? []);
      setBookings(bk.bookings ?? []);
      setBlocks(bl.blocks ?? []);
      setEnquiries(eq.enquiries ?? []);
      if (!blockForm.productId && pr.products?.[0]?.id) {
        setBlockForm((f) => ({ ...f, productId: pr.products[0].id }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBookingStatus = async (id: string, bookingStatus: BookingStatus) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingStatus,
        // A deposit can only be refunded if a payment gateway actually collected it
        paymentStatus:
          bookingStatus === "COMPLETED" && bookings.find((x) => x.id === id)?.paymentStatus === "PAID" ? "REFUNDED" : undefined,
      }),
    });
    if (res.ok) {
      showToast(`Booking updated to ${statusLabel(bookingStatus)}.`);
      loadAll();
    }
  };

  const handleQuickInspect = async (b: Booking) => {
    const paid = b.paymentStatus === "PAID";
    const res = await fetch(`/api/bookings/${b.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingStatus: "COMPLETED",
        // Only a deposit that was really collected can be released
        paymentStatus: paid ? "REFUNDED" : undefined,
        inspection: {
          inspectedBy: "Atelier QC Admin",
          condition: "EXCELLENT",
          depositRefunded: paid ? b.securityDeposit : 0,
          deductionAmount: 0,
          notes: paid
            ? "Passed post-event inspection. Full deposit released."
            : "Passed post-event inspection. No deposit was collected (payment pending), so nothing was released.",
        },
      }),
    });
    if (res.ok) {
      showToast(
        paid
          ? `Inspection completed & ${formatINR(b.securityDeposit)} deposit released.`
          : "Inspection recorded. No deposit was collected, so nothing was released."
      );
      loadAll();
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newProduct,
        collectionTag: newProduct.gender === "WOMEN" ? "The Bride" : "The Groom",
        occasions: [OCCASIONS[0], OCCASIONS[1]],
        images: [newProduct.image],
        sizes: [
          { size: "S", stockQty: 1 },
          { size: "M", stockQty: 2 },
          { size: "L", stockQty: 1 },
        ],
      }),
    });
    if (res.ok) {
      showToast("New couture outfit added to catalogue.");
      setNewProductOpen(false);
      loadAll();
    } else {
      showToast("Could not create outfit. Check required fields.", "error");
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Outfit removed from archive.");
      loadAll();
    }
  };

  const handleCreateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/blocks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(blockForm),
    });
    if (res.ok) {
      showToast("Dates blocked on live availability calendar.");
      loadAll();
    } else {
      showToast("Could not create date block.", "error");
    }
  };

  const handleDeleteBlock = async (id: string) => {
    const res = await fetch(`/api/admin/blocks?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      showToast("Date block removed.");
      loadAll();
    }
  };

  const handleEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    const res = await fetch(`/api/b2b/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`B2B enquiry marked ${statusLabel(status)}.`);
      loadAll();
    }
  };

  const maxCatRev = Math.max(
    1,
    ...(overview?.categoryBreakdown.map((c) => c.revenue) ?? [1])
  );

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-24 pb-20">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#C6A36A]/20 mb-8">
          <div>
            <p className="eyebrow text-[#C6A36A] mb-2">Atelier Operations Console</p>
            <h1 className="font-editorial text-4xl md:text-5xl font-light">
              Admin <span className="italic text-[#DEC292]">Dashboard</span>
            </h1>
            <p className="text-xs text-[#BFB5A7] mt-1 font-light">
              Manage outfits, inventory sizes, calendar blocks, bookings, inspections, and B2B partners.
            </p>
            <p className="mt-3 inline-flex border border-[#C6A36A]/40 px-3 py-1.5 text-[0.6rem] uppercase tracking-[0.18em] text-[#DEC292]">
              Demo console · sample data · no payments are collected
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "overview", label: "Overview", icon: LayoutDashboard },
                { id: "products", label: "Products", icon: Package },
                { id: "bookings", label: "Bookings", icon: ClipboardCheck },
                { id: "calendar", label: "Date Blocks", icon: CalendarX2 },
                { id: "b2b", label: "B2B Partners", icon: Briefcase },
                { id: "customers", label: "Customers", icon: Users },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 border px-4 py-2.5 text-[0.62rem] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                  tab === t.id
                    ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D] font-medium"
                    : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]"
                }`}
              >
                <t.icon className="h-3.5 w-3.5" />
                {t.label}
              </button>
            ))}
          </div>
        </header>

        {loading && !overview ? (
          <div className="h-64 bg-[#161212] animate-pulse" />
        ) : (
          <>
            {/* OVERVIEW */}
            {tab === "overview" && overview && (
              <div className="space-y-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                  {[
                    { label: "Confirmed Payments", value: formatINR(overview.metrics.rentalRevenue) },
                    { label: "Deposits Held (paid)", value: formatINR(overview.metrics.depositsHeld) },
                    { label: "Active Bookings", value: String(overview.metrics.activeBookingsCount) },
                    { label: "Archive Outfits", value: `${overview.metrics.totalOutfits} (${overview.metrics.totalUnits} units)` },
                    { label: "B2B Enquiries", value: String(overview.metrics.b2bEnquiriesCount) },
                    { label: "Blocked Ranges", value: String(overview.metrics.openBlocksCount) },
                    { label: "Unique Clients", value: String(overview.metrics.uniqueCustomers) },
                    { label: "Journal Subscribers", value: String(overview.metrics.newsletterCount) },
                  ].map((kpi) => (
                    <div key={kpi.label} className="border border-[#C6A36A]/20 bg-[#161212] p-6">
                      <p className="text-[0.6rem] uppercase tracking-[0.22em] text-[#BFB5A7]">
                        {kpi.label}
                      </p>
                      <p className="font-numeral text-3xl text-[#DEC292] mt-2">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Category Revenue Chart */}
                <div className="border border-[#F6F0E8]/12 bg-[#161212] p-7 space-y-5">
                  <div className="flex items-center gap-2 text-[#C6A36A]">
                    <BarChart3 className="h-4 w-4" />
                    <h2 className="eyebrow">Requested Rental Value by Category (payment pending)</h2>
                  </div>
                  {overview.categoryBreakdown.length === 0 ? (
                    <p className="text-xs text-[#BFB5A7]">No rental requests yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {overview.categoryBreakdown.map((row) => (
                        <div key={row.category} className="space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-[#F6F0E8]">{row.category}</span>
                            <span className="text-[#C6A36A]">{formatINR(row.revenue)}</span>
                          </div>
                          <div className="h-2 w-full bg-[#242020]">
                            <div
                              className="h-full bg-[#C6A36A]"
                              style={{
                                width: `${Math.max(8, (row.revenue / maxCatRev) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PRODUCTS */}
            {tab === "products" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="font-editorial text-3xl">Catalogue &amp; Inventory ({products.length})</h2>
                  <button
                    type="button"
                    onClick={() => setNewProductOpen(!newProductOpen)}
                    className="inline-flex items-center gap-2 bg-[#C6A36A] px-5 py-2.5 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Outfit
                  </button>
                </div>

                {newProductOpen && (
                  <form
                    onSubmit={handleCreateProduct}
                    className="border border-[#C6A36A]/40 bg-[#181414] p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
                  >
                    <input
                      required
                      placeholder="Outfit Name"
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                    />
                    <select
                      value={newProduct.gender}
                      onChange={(e) =>
                        setNewProduct({
                          ...newProduct,
                          gender: e.target.value as "WOMEN" | "MEN",
                        })
                      }
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                    >
                      <option value="WOMEN">WOMEN</option>
                      <option value="MEN">MEN</option>
                    </select>
                    <select
                      value={newProduct.category}
                      onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                    >
                      {ALL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="3-Day Rental (INR)"
                      value={newProduct.rentalPrice3Day}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, rentalPrice3Day: Number(e.target.value) })
                      }
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Security Deposit (INR)"
                      value={newProduct.securityDeposit}
                      onChange={(e) =>
                        setNewProduct({ ...newProduct, securityDeposit: Number(e.target.value) })
                      }
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                    />
                    <select
                      value={newProduct.image}
                      onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                    >
                      <option value="/images/bridal-burgundy-lehenga.jpg">Burgundy Bridal Image</option>
                      <option value="/images/groom-ivory-sherwani.jpg">Ivory Sherwani Image</option>
                      <option value="/images/saree-banarasi-gold.jpg">Banarasi Saree Image</option>
                      <option value="/images/gown-champagne-reception.jpg">Champagne Gown Image</option>
                      <option value="/images/anarkali-emerald-velvet.jpg">Emerald Anarkali Image</option>
                      <option value="/images/tuxedo-midnight-bandhgala.jpg">Midnight Tuxedo Image</option>
                    </select>
                    <div className="md:col-span-3 flex gap-3">
                      <button
                        type="submit"
                        className="bg-[#C6A36A] px-6 py-2.5 text-xs uppercase tracking-[0.2em] text-[#100D0D] font-medium cursor-pointer"
                      >
                        Save Outfit
                      </button>
                      <button
                        type="button"
                        onClick={() => setNewProductOpen(false)}
                        className="border border-[#F6F0E8]/20 px-6 py-2.5 text-xs uppercase tracking-[0.2em] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto border border-[#F6F0E8]/12 bg-[#161212]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#F6F0E8]/12 text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                      <tr>
                        <th className="p-4">Outfit</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">3-Day Rental</th>
                        <th className="p-4">Deposit</th>
                        <th className="p-4">Sizes / Stock</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F6F0E8]/8">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-[#1C1717]">
                          <td className="p-4 flex items-center gap-3">
                            <img src={p.images[0]} alt={p.name} className="h-12 w-9 object-cover object-top" />
                            <div>
                              <p className="text-[#F6F0E8] font-medium">{p.name}</p>
                              <p className="text-[#BFB5A7] text-[0.65rem]">{p.sku}</p>
                            </div>
                          </td>
                          <td className="p-4 text-[#BFB5A7]">{p.category}</td>
                          <td className="p-4 text-[#F6F0E8]">{formatINR(p.rentalPrice3Day)}</td>
                          <td className="p-4 text-[#BFB5A7]">{formatINR(p.securityDeposit)}</td>
                          <td className="p-4 text-[#BFB5A7]">
                            {p.sizes.map((s) => `${s.size}(${s.stockQty})`).join(", ")}
                          </td>
                          <td className="p-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id)}
                              className="text-red-300/80 hover:text-red-300 cursor-pointer"
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BOOKINGS & INSPECTIONS */}
            {tab === "bookings" && (
              <div className="space-y-4">
                <h2 className="font-editorial text-3xl">Bookings, Returns &amp; Deposit Tracking</h2>
                {bookings.map((b) => (
                  <div key={b.id} className="border border-[#F6F0E8]/12 bg-[#161212] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                    <div className="space-y-1">
                      <p className="text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                        {b.bookingRef} · {b.paymentStatus === "PENDING" ? "Payment pending – gateway not connected" : statusLabel(b.paymentStatus)} ({formatINR(b.totalAmount)})
                      </p>
                      <p className="font-editorial text-2xl">{b.productName}</p>
                      <p className="text-xs text-[#BFB5A7]">
                        {b.customerName} ({b.customerEmail}) · Size {b.size} · {formatReadableDate(b.rentalStartDate)} → {formatReadableDate(b.rentalEndDate)}
                      </p>
                      {b.inspection && (
                        <p className="text-xs text-emerald-300">
                          QC: {b.inspection.condition} ·{" "}
                          {b.inspection.depositRefunded > 0 ? `Deposit released ${formatINR(b.inspection.depositRefunded)}` : "No deposit collected"}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <select
                        value={b.bookingStatus}
                        onChange={(e) => handleBookingStatus(b.id, e.target.value as BookingStatus)}
                        className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2 text-xs"
                      >
                        {BOOKING_STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>{statusLabel(st)}</option>
                        ))}
                      </select>
                      {b.bookingStatus !== "COMPLETED" && b.bookingStatus !== "CANCELLED" && (
                        <button
                          type="button"
                          onClick={() => handleQuickInspect(b)}
                          className="border border-[#C6A36A]/50 px-3.5 py-2 text-[0.6rem] uppercase tracking-[0.18em] text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] cursor-pointer"
                        >
                          {b.paymentStatus === "PAID" ? "Pass QC & Refund Deposit" : "Record QC (no deposit held)"}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* AVAILABILITY BLOCKS */}
            {tab === "calendar" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <form
                  onSubmit={handleCreateBlock}
                  className="lg:col-span-5 border border-[#C6A36A]/25 bg-[#161212] p-6 space-y-4 h-fit"
                >
                  <h2 className="font-editorial text-2xl">Block Dates on Calendar</h2>
                  <select
                    value={blockForm.productId}
                    onChange={(e) => setBlockForm({ ...blockForm, productId: e.target.value })}
                    className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                  <select
                    value={blockForm.size}
                    onChange={(e) => setBlockForm({ ...blockForm, size: e.target.value })}
                    className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                  >
                    <option value="ALL">All Sizes</option>
                    <option value="XS">XS</option>
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="date"
                      value={blockForm.startDate}
                      onChange={(e) => setBlockForm({ ...blockForm, startDate: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs [color-scheme:dark]"
                    />
                    <input
                      type="date"
                      value={blockForm.endDate}
                      onChange={(e) => setBlockForm({ ...blockForm, endDate: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs [color-scheme:dark]"
                    />
                  </div>
                  <input
                    required
                    placeholder="Reason (e.g. Campaign Shoot, Dry Cleaning)"
                    value={blockForm.reason}
                    onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                    className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full bg-[#C6A36A] py-3 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] cursor-pointer"
                  >
                    Create Availability Block
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-4">
                  <h2 className="font-editorial text-2xl">Active Calendar Blocks ({blocks.length})</h2>
                  {blocks.map((blk) => (
                    <div key={blk.id} className="border border-[#F6F0E8]/12 bg-[#161212] p-5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-editorial text-xl">{blk.productName}</p>
                        <p className="text-xs text-[#C6A36A] mt-0.5">
                          Size {blk.size} · {formatReadableDate(blk.startDate)} → {formatReadableDate(blk.endDate)}
                        </p>
                        <p className="text-xs text-[#BFB5A7] mt-1">{blk.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBlock(blk.id)}
                        className="text-red-300/80 hover:text-red-300 cursor-pointer"
                        aria-label="Remove block"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* B2B PARTNERS */}
            {tab === "b2b" && (
              <div className="space-y-4">
                <h2 className="font-editorial text-3xl">B2B Partnership Enquiries ({enquiries.length})</h2>
                {enquiries.map((eq) => (
                  <div key={eq.id} className="border border-[#F6F0E8]/12 bg-[#161212] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                        {eq.enquiryRef} · {eq.businessType} · {eq.expectedVolume}
                      </p>
                      <p className="font-editorial text-2xl">{eq.companyName}</p>
                      <p className="text-xs text-[#BFB5A7]">
                        {eq.contactPerson} · {eq.email} · {eq.phone} · {eq.location}
                      </p>
                      <p className="text-xs text-[#CFC6B8] pt-1">{eq.message}</p>
                    </div>
                    <select
                      value={eq.status}
                      onChange={(e) => handleEnquiryStatus(eq.id, e.target.value as EnquiryStatus)}
                      className="border border-[#F6F0E8]/20 bg-[#100D0D] px-3 py-2 text-xs h-fit"
                    >
                      {ENQUIRY_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>{statusLabel(st)}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            {/* CUSTOMERS */}
            {tab === "customers" && overview && (
              <div className="overflow-x-auto border border-[#F6F0E8]/12 bg-[#161212]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#F6F0E8]/12 text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                    <tr>
                      <th className="p-4">Client</th>
                      <th className="p-4">Email</th>
                      <th className="p-4">Phone</th>
                      <th className="p-4">City</th>
                      <th className="p-4">Bookings</th>
                      <th className="p-4 text-right">Rental Spend</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F6F0E8]/8">
                    {overview.customers.map((c) => (
                      <tr key={c.email}>
                        <td className="p-4 text-[#F6F0E8]">{c.name}</td>
                        <td className="p-4 text-[#BFB5A7]">{c.email}</td>
                        <td className="p-4 text-[#BFB5A7]">{c.phone}</td>
                        <td className="p-4 text-[#BFB5A7]">{c.city}</td>
                        <td className="p-4 text-[#F6F0E8]">{c.bookingsCount}</td>
                        <td className="p-4 text-right text-[#C6A36A]">{formatINR(c.totalSpent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
