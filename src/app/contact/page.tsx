"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export default function ContactPage() {
  const { showToast } = useApp();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "Styling & Rental Enquiry",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not send message.");
        return;
      }
      setSent(true);
      showToast("Your message has reached our concierge desk.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <header className="pb-12 border-b border-[#C6A36A]/20 mb-14">
          <p className="eyebrow text-[#C6A36A] mb-2">Private Concierge</p>
          <h1 className="font-editorial text-4xl md:text-6xl font-light">
            Contact <span className="italic text-[#DEC292]">AmazeCloset</span>
          </h1>
          <p className="mt-3 max-w-xl text-sm text-[#BFB5A7] font-light">
            Reach our styling specialists for bridal appointments, sizing guidance,
            custom event dates, or B2B partnership enquiries.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#C6A36A]/25 bg-[#161212] p-7 space-y-6">
              <div className="flex items-start gap-4">
                <MapPin className="h-5 w-5 text-[#C6A36A] shrink-0 mt-0.5" />
                <div>
                  <p className="eyebrow text-[#C6A36A]">Atelier Showroom</p>
                  <p className="text-sm text-[#CFC6B8] mt-1 font-light">
                    Placeholder Address — Update with verified flagship showroom location prior to launch.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Phone className="h-5 w-5 text-[#C6A36A] shrink-0 mt-0.5" />
                <div>
                  <p className="eyebrow text-[#C6A36A]">Telephone / WhatsApp</p>
                  <p className="text-sm text-[#CFC6B8] mt-1 font-light">+91 00000 00000 (Placeholder)</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Mail className="h-5 w-5 text-[#C6A36A] shrink-0 mt-0.5" />
                <div>
                  <p className="eyebrow text-[#C6A36A]">Concierge Desk</p>
                  <p className="text-sm text-[#CFC6B8] mt-1 font-light">concierge@amazecloset.in</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {sent ? (
              <div className="border border-[#C6A36A]/45 bg-[#161212] p-12 text-center space-y-4">
                <CheckCircle2 className="mx-auto h-10 w-10 text-[#C6A36A]" />
                <h2 className="font-editorial text-3xl">Message Received</h2>
                <p className="text-sm text-[#BFB5A7] font-light">
                  Thank you for writing to AmazeCloset. Our concierge desk responds within one business day.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    placeholder="Full Name *"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="border border-[#F6F0E8]/20 bg-[#161212] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email Address *"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="border border-[#F6F0E8]/20 bg-[#161212] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="tel"
                    placeholder="Phone (Optional)"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="border border-[#F6F0E8]/20 bg-[#161212] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Subject *"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    className="border border-[#F6F0E8]/20 bg-[#161212] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                  />
                </div>
                <textarea
                  required
                  rows={5}
                  placeholder="How can our stylists or partnerships team assist you? *"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full border border-[#F6F0E8]/20 bg-[#161212] px-4 py-3 text-sm focus:border-[#C6A36A] focus:outline-none"
                />
                {error && <p className="text-xs text-red-300">{error}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center gap-2 bg-[#C6A36A] px-9 py-4 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292] cursor-pointer"
                >
                  {loading ? "Sending..." : "Send Enquiry"}
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
