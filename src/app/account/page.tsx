"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Ruler, User } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";
import { CITIES } from "@/lib/constants";

export default function AccountPage() {
  const { account, updateAccount } = useApp();
  const [form, setForm] = useState(account);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateAccount(form);
  };

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-4xl px-6 md:px-10">
        <header className="pb-10 border-b border-[#C6A36A]/20 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-[#C6A36A] mb-2">Private Profile</p>
            <h1 className="font-editorial text-4xl md:text-6xl font-light">
              Customer <span className="italic text-[#DEC292]">Account</span>
            </h1>
          </div>
          <Link
            href="/bookings"
            className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.24em] text-[#C6A36A] hover:underline"
          >
            View My Bookings <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </header>

        <form onSubmit={handleSave} className="space-y-10">
          <section className="border border-[#F6F0E8]/12 bg-[#161212] p-7 md:p-9 space-y-5">
            <h2 className="flex items-center gap-2 font-editorial text-2xl text-[#F6F0E8]">
              <User className="h-5 w-5 text-[#C6A36A]" />
              Contact Details
            </h2>
            <p className="text-xs text-[#BFB5A7] font-light">
              Saved locally in your browser to pre-fill reservation forms. Production
              authentication activates once NextAuth credentials are configured.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                  Email
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                  Phone
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
                  Preferred City
                </label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          <section className="border border-[#F6F0E8]/12 bg-[#161212] p-7 md:p-9 space-y-5">
            <h2 className="flex items-center gap-2 font-editorial text-2xl text-[#F6F0E8]">
              <Ruler className="h-5 w-5 text-[#C6A36A]" />
              Saved Atelier Measurements
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(
                [
                  { key: "bustOrChest", label: "Bust / Chest" },
                  { key: "waist", label: "Waist" },
                  { key: "hip", label: "Hip" },
                  { key: "shoulder", label: "Shoulder" },
                  { key: "sleeveLength", label: "Sleeve Length" },
                  { key: "garmentLength", label: "Preferred Length" },
                ] as const
              ).map((field) => (
                <div key={field.key} className="space-y-1.5">
                  <label className="text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7]">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={form.measurements[field.key] ?? ""}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        measurements: {
                          ...form.measurements,
                          [field.key]: e.target.value,
                        },
                      })
                    }
                    placeholder="inches"
                    className="w-full border border-[#F6F0E8]/20 bg-[#100D0D] px-4 py-3 text-sm text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </section>

          <button
            type="submit"
            className="bg-[#C6A36A] px-9 py-4 text-[0.7rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292] transition-colors cursor-pointer"
          >
            Save Profile
          </button>
        </form>
      </div>
    </div>
  );
}
