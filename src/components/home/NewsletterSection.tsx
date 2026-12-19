"use client";

import React, { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useApp } from "@/components/providers/AppProvider";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState("");
  const { showToast } = useApp();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Please enter a valid email address.");
      } else {
        setSubscribed(true);
        setEmail("");
        showToast("Welcome to the AmazeCloset private journal.");
      }
    } catch {
      setError("Could not subscribe right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative bg-[#1B1616] text-[#F6F0E8] py-20 md:py-24 border-t border-[#C6A36A]/20">
      <div className="mx-auto max-w-3xl px-6 text-center space-y-6">
        <p className="eyebrow text-[#C6A36A]">Private Journal &amp; Enquiries</p>
        <h2 className="font-editorial text-3xl md:text-5xl font-light">
          Receive Seasonal <span className="italic text-[#DEC292]">Lookbooks</span>
        </h2>
        <p className="mx-auto max-w-md text-sm font-light leading-relaxed text-[#BFB5A7]">
          Early access to newly archived bridal lehengas, groom capsules, and
          private partner previews.
        </p>

        {subscribed ? (
          <div className="inline-flex items-center gap-2.5 border border-[#C6A36A]/45 bg-[#100D0D] px-6 py-4 text-xs uppercase tracking-[0.22em] text-[#C6A36A]">
            <Check className="h-4 w-4" />
            You are on the private list
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="mx-auto flex max-w-lg flex-col sm:flex-row gap-3 pt-2"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 min-h-[48px] border border-[#F6F0E8]/20 bg-[#100D0D] px-5 py-3.5 text-sm text-[#F6F0E8] placeholder:text-[#BFB5A7]/60 focus:border-[#C6A36A] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#C6A36A] px-7 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Joining..." : "Subscribe"}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </form>
        )}

        {error && <p className="text-xs text-red-300">{error}</p>}
      </div>
    </section>
  );
}
