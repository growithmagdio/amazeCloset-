import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getMarketplaceData } from "@/lib/marketplace/server";
import { monogram } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Designer Collections",
  description: "The designers, boutiques and jewellers who list their collections on AmazeCloset.",
};

export default function DesignersPage() {
  const { products, vendors } = getMarketplaceData();
  const count = (id: string) => products.filter((p) => p.vendorId === id).length;
  const listed = vendors.filter((v) => count(v.id) > 0).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <header className="pb-12 border-b border-[#C6A36A]/20 mb-12">
          <p className="eyebrow text-[#C6A36A] mb-3">The Marketplace</p>
          <h1 className="font-editorial text-[clamp(2.6rem,5.5vw,4.8rem)] font-light leading-[1.03]">
            Designer <span className="italic text-[#DEC292]">Collections</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm md:text-base font-light leading-relaxed text-[#BFB5A7]">
            Ateliers, boutiques and jewellers from across India, each approved by AmazeCloset before their
            pieces go live.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-px bg-[#F6F0E8]/10 sm:grid-cols-2 xl:grid-cols-3">
          {listed.map((v) => (
            <Link
              key={v.id}
              href={`/designers/${v.slug}`}
              className="group flex flex-col justify-between gap-10 bg-[#100D0D] p-8 transition-colors hover:bg-[#171313] md:p-10"
            >
              <div className="space-y-5">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A36A]/60 font-editorial text-xl text-[#DEC292]">
                  {monogram(v.name)}
                </span>
                <div>
                  <p className="text-[0.6rem] uppercase tracking-[0.24em] text-[#C6A36A]">
                    {v.businessType} · {v.city}
                  </p>
                  <h2 className="mt-2 font-editorial text-3xl leading-tight transition-colors group-hover:text-[#DEC292]">
                    {v.name}
                  </h2>
                  <p className="mt-3 text-sm font-light leading-relaxed text-[#BFB5A7]">{v.description}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                <span className="font-numeral">{count(v.id)}</span> pieces
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
