"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, CheckCircle2, Layers, PackageCheck, Send, Users } from "lucide-react";
import { B2BEnquiry, Product } from "@/lib/types";
import { formatINR, statusLabel } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";

const BUSINESS_TYPES = [
  "Wedding Planner",
  "Event Management Company",
  "Boutique / Multi-Designer Store",
  "Fashion Studio",
  "Photography / Production Studio",
  "Corporate Event Organiser",
];

const VOLUMES = [
  "5–10 outfits / event",
  "10–25 outfits / quarter",
  "25–50 outfits / season",
  "50+ outfits / recurring partnership",
];

export function B2BClient({
  products,
  initialEnquiries,
}: {
  products: Product[];
  initialEnquiries: B2BEnquiry[];
}) {
  const { showToast } = useApp();
  const [enquiries, setEnquiries] = useState<B2BEnquiry[]>(initialEnquiries);
  const [tab, setTab] = useState<"register" | "dashboard">("register");
  const [dashSection, setDashSection] = useState<
    "profile" | "catalogue" | "enquiries" | "account"
  >("profile");

  const [form, setForm] = useState({
    companyName: "",
    contactPerson: "",
    email: "",
    phone: "",
    businessType: BUSINESS_TYPES[0],
    location: "",
    expectedVolume: VOLUMES[1],
    eventDates: "",
    message: "",
  });
  const [selectedSkus, setSelectedSkus] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [error, setError] = useState("");

  const toggleSku = (sku: string) => {
    setSelectedSkus((prev) =>
      prev.includes(sku) ? prev.filter((s) => s !== sku) : [...prev, sku]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/b2b/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, requestedSkus: selectedSkus }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Please verify all required business fields.");
        return;
      }
      setEnquiries((prev) => [data.enquiry, ...prev]);
      setSubmittedRef(data.enquiry.enquiryRef);
      setForm({
        companyName: "",
        contactPerson: "",
        email: "",
        phone: "",
        businessType: BUSINESS_TYPES[0],
        location: "",
        expectedVolume: VOLUMES[1],
        eventDates: "",
        message: "",
      });
      setSelectedSkus([]);
      showToast(`Partnership enquiry ${data.enquiry.enquiryRef} received.`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8]">
      {/* Hero Banner */}
      <section className="relative pt-36 pb-20 border-b border-[#C6A36A]/20 overflow-hidden bg-[#2C1019]">
        <img
          src="/images/b2b-couture-showroom.jpg"
          alt="AmazeCloset B2B couture partner salon"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#100D0D] via-[#2C1019]/75 to-[#100D0D]/80" />
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
          <p className="eyebrow text-[#C6A36A] mb-3">AmazeCloset For Business</p>
          <h1 className="font-editorial text-[clamp(2.8rem,6vw,5.4rem)] font-light leading-[1.03] max-w-4xl">
            Luxury Wardrobes.
            <span className="block italic text-[#DEC292]">Business Possibilities.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm md:text-base font-light leading-relaxed text-[#F6F0E8]/85">
            A dedicated wardrobe partnership desk for wedding planners, boutiques,
            event management companies, fashion studios, photographers, and corporate
            event organisers.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setTab("register")}
              className={`px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.22em] transition-colors cursor-pointer ${
                tab === "register"
                  ? "bg-[#C6A36A] text-[#100D0D] font-medium"
                  : "border border-[#F6F0E8]/35 text-[#F6F0E8] hover:border-[#C6A36A]"
              }`}
            >
              Partner Registration &amp; Bulk Enquiry
            </button>
            <button
              type="button"
              onClick={() => setTab("dashboard")}
              className={`px-7 py-3.5 text-[0.68rem] uppercase tracking-[0.22em] transition-colors cursor-pointer ${
                tab === "dashboard"
                  ? "bg-[#C6A36A] text-[#100D0D] font-medium"
                  : "border border-[#F6F0E8]/35 text-[#F6F0E8] hover:border-[#C6A36A]"
              }`}
            >
              B2B Partner Dashboard Preview
            </button>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14 py-14 border-b border-[#F6F0E8]/10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: Layers, title: "Curated Capsules", desc: "Coordinated bridal party, groom entourage, and editorial lookbooks." },
            { icon: PackageCheck, title: "Priority Date Blocks", desc: "Hold outfits ahead of client approvals with dedicated logistics support." },
            { icon: Users, title: "Dedicated Desk", desc: "Single point of contact for sizing lists, fittings, and bulk dispatch." },
            { icon: Building2, title: "Partner Terms", desc: "Structured B2B rental schedules and consolidated invoice billing." },
          ].map((item) => (
            <div key={item.title} className="space-y-2.5 border-l border-[#C6A36A]/35 pl-5">
              <item.icon className="h-5 w-5 text-[#C6A36A]" />
              <h3 className="font-editorial text-2xl">{item.title}</h3>
              <p className="text-xs font-light text-[#BFB5A7] leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Main Workspace */}
      <section id="dashboard" className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14 py-16">
        {tab === "register" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-7">
              <h2 className="font-editorial text-3xl md:text-4xl mb-2">
                Partnership &amp; Bulk Rental Enquiry
              </h2>
              <p className="text-xs text-[#BFB5A7] font-light mb-8">
                Share your company details and upcoming schedule. Enquiries are saved
                directly to our partner desk for review.
              </p>

              {submittedRef ? (
                <div className="border border-[#C6A36A]/45 bg-[#181414] p-10 space-y-4">
                  <CheckCircle2 className="h-9 w-9 text-[#C6A36A]" />
                  <h3 className="font-editorial text-3xl">Enquiry Registered</h3>
                  <p className="text-sm text-[#BFB5A7] font-light">
                    Reference ID: <span className="text-[#C6A36A] font-medium">{submittedRef}</span>.
                    Our B2B partnerships team can review it inside the Partner Dashboard and Admin Console.
                  </p>
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="border border-[#C6A36A] px-6 py-2.5 text-[0.65rem] uppercase tracking-[0.2em] text-[#C6A36A] cursor-pointer"
                    >
                      Submit Another
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTab("dashboard");
                        setDashSection("enquiries");
                      }}
                      className="bg-[#C6A36A] px-6 py-2.5 text-[0.65rem] font-medium uppercase tracking-[0.2em] text-[#100D0D] cursor-pointer"
                    >
                      Track Enquiry Status
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      required
                      type="text"
                      placeholder="Company / Studio Name *"
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                    />
                    <input
                      required
                      type="text"
                      placeholder="Contact Person *"
                      value={form.contactPerson}
                      onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                    />
                    <input
                      required
                      type="email"
                      placeholder="Business Email *"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                    />
                    <input
                      required
                      type="tel"
                      placeholder="Phone / WhatsApp *"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                    />
                    <select
                      value={form.businessType}
                      onChange={(e) => setForm({ ...form, businessType: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                    >
                      {BUSINESS_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      type="text"
                      placeholder="Operating City / Location *"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                    />
                    <select
                      value={form.expectedVolume}
                      onChange={(e) => setForm({ ...form, expectedVolume: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                    >
                      {VOLUMES.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Event / Shoot Dates (Optional)"
                      value={form.eventDates}
                      onChange={(e) => setForm({ ...form, eventDates: e.target.value })}
                      className="border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                    />
                  </div>

                  <textarea
                    required
                    rows={4}
                    placeholder="Describe your colour palette, sizing mix, bulk rental volume, or editorial requirements *"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="w-full border border-[#F6F0E8]/20 bg-[#181414] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                  />

                  {selectedSkus.length > 0 && (
                    <p className="text-xs text-[#C6A36A]">
                      Shortlisted SKUs ({selectedSkus.length}): {selectedSkus.join(", ")}
                    </p>
                  )}

                  {error && <p className="text-xs text-red-300">{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 bg-[#C6A36A] px-9 py-4 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292] disabled:opacity-50 cursor-pointer"
                  >
                    {submitting ? "Submitting..." : "Submit Partnership Request"}
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>

            {/* Right: Select Outfits for Bulk Request */}
            <aside className="lg:col-span-5 space-y-5">
              <div className="border border-[#C6A36A]/25 bg-[#161212] p-6">
                <p className="eyebrow text-[#C6A36A] mb-1">Optional Lookbook Shortlist</p>
                <p className="text-xs text-[#BFB5A7] font-light mb-5">
                  Tap outfits below to attach SKUs directly to your bulk rental enquiry.
                </p>
                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-2">
                  {products.slice(0, 8).map((p) => {
                    const checked = selectedSkus.includes(p.sku);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => toggleSku(p.sku)}
                        className={`flex w-full items-center gap-3 border p-2.5 text-left transition-colors cursor-pointer ${
                          checked
                            ? "border-[#C6A36A] bg-[#C6A36A]/12"
                            : "border-[#F6F0E8]/10 hover:border-[#C6A36A]/45"
                        }`}
                      >
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="h-16 w-12 object-cover object-top"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-editorial text-lg leading-none truncate">
                            {p.name}
                          </p>
                          <p className="text-[0.62rem] text-[#C6A36A] mt-1">{p.sku}</p>
                        </div>
                        <span className="text-[0.6rem] uppercase tracking-[0.18em] text-[#BFB5A7]">
                          {checked ? "Added" : "+ Add"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>
          </div>
        ) : (
          /* B2B Partner Dashboard Concept */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <aside className="lg:col-span-3 space-y-2 border-r border-[#F6F0E8]/10 pr-4">
              <p className="eyebrow text-[#C6A36A] mb-4">Partner Workspace</p>
              {(
                [
                  { id: "profile", label: "Business Profile" },
                  { id: "catalogue", label: "Partner Catalogue" },
                  { id: "enquiries", label: `Enquiry Status (${enquiries.length})` },
                  { id: "account", label: "Account & Billing" },
                ] as const
              ).map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => setDashSection(nav.id)}
                  className={`block w-full text-left px-4 py-3 text-xs uppercase tracking-[0.2em] border-l-2 transition-colors cursor-pointer ${
                    dashSection === nav.id
                      ? "border-[#C6A36A] bg-[#1A1515] text-[#C6A36A]"
                      : "border-transparent text-[#BFB5A7] hover:text-[#F6F0E8]"
                  }`}
                >
                  {nav.label}
                </button>
              ))}
            </aside>

            <div className="lg:col-span-9 border border-[#F6F0E8]/12 bg-[#161212] p-6 md:p-8">
              {dashSection === "profile" && (
                <div className="space-y-5">
                  <p className="eyebrow text-[#C6A36A]">Sample Partner Account</p>
                  <h3 className="font-editorial text-3xl">Veda Weddings &amp; Hospitality</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                    <div className="border border-[#F6F0E8]/10 p-4">
                      <p className="text-[#BFB5A7] uppercase tracking-[0.18em]">Partner Tier</p>
                      <p className="text-[#C6A36A] text-base font-editorial mt-1">Signature Partner</p>
                    </div>
                    <div className="border border-[#F6F0E8]/10 p-4">
                      <p className="text-[#BFB5A7] uppercase tracking-[0.18em]">Business Type</p>
                      <p className="text-[#F6F0E8] text-base font-editorial mt-1">Wedding Planner</p>
                    </div>
                    <div className="border border-[#F6F0E8]/10 p-4">
                      <p className="text-[#BFB5A7] uppercase tracking-[0.18em]">Active Requests</p>
                      <p className="text-[#F6F0E8] text-base font-editorial mt-1">{enquiries.length}</p>
                    </div>
                  </div>
                </div>
              )}

              {dashSection === "catalogue" && (
                <div className="space-y-5">
                  <h3 className="font-editorial text-3xl">Bulk Rental Catalogue</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {products.slice(0, 6).map((p) => (
                      <div key={p.id} className="border border-[#F6F0E8]/10 bg-[#100D0D] p-3">
                        <img src={p.images[0]} alt={p.name} className="aspect-[3/4] w-full object-cover object-top" />
                        <p className="text-[0.6rem] text-[#C6A36A] mt-2">{p.sku}</p>
                        <p className="font-editorial text-lg leading-snug">{p.name}</p>
                        <p className="text-xs text-[#BFB5A7] mt-1">Base {formatINR(p.rentalPrice3Day)} (Volume tier via enquiry)</p>
                        <Link href={`/products/${p.slug}`} className="mt-2 inline-block text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                          Inspect Look →
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {dashSection === "enquiries" && (
                <div className="space-y-4">
                  <h3 className="font-editorial text-3xl">Enquiry &amp; Bulk Booking Tracker</h3>
                  {enquiries.map((eq) => (
                    <div key={eq.id} className="border border-[#F6F0E8]/12 bg-[#100D0D] p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-editorial text-2xl text-[#F6F0E8]">
                          {eq.companyName}
                        </p>
                        <span className="border border-[#C6A36A]/45 px-2.5 py-1 text-[0.58rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                          {statusLabel(eq.status)}
                        </span>
                      </div>
                      <p className="text-xs text-[#BFB5A7]">
                        Ref: {eq.enquiryRef} · {eq.businessType} · {eq.location} · {eq.expectedVolume}
                      </p>
                      <p className="text-xs text-[#CFC6B8] font-light">{eq.message}</p>
                    </div>
                  ))}
                </div>
              )}

              {dashSection === "account" && (
                <div className="space-y-4 text-sm font-light text-[#BFB5A7]">
                  <h3 className="font-editorial text-3xl text-[#F6F0E8]">Account Management</h3>
                  <p>
                    Configure verified GST details, partner invoicing address, and authorized
                    stylist seats once PostgreSQL + NextAuth credentials are connected in production.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
