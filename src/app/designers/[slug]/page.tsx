import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MarketplaceClient } from "@/components/marketplace/MarketplaceClient";
import { filtersFromParams, monogram } from "@/lib/marketplace";
import { getMarketplaceData } from "@/lib/marketplace/server";

export const dynamic = "force-dynamic";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const v = getMarketplaceData().vendors.find((x) => x.slug === slug);
  return v ? { title: v.name, description: v.description } : { title: "Not Found" };
}

export default async function DesignerPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const { products, vendors, categories } = getMarketplaceData();
  const vendor = vendors.find((v) => v.slug === slug);
  if (!vendor) notFound();

  return (
    <MarketplaceClient
      key={JSON.stringify(sp)}
      products={products}
      vendors={vendors}
      categories={categories}
      base={{ vendor: vendor.slug }}
      initial={filtersFromParams(sp)}
      eyebrow={`${vendor.businessType} · ${vendor.city}`}
      title={vendor.name}
      description={vendor.description}
      headerExtra={
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#C6A36A]/60 font-editorial text-xl text-[#DEC292]">
            {monogram(vendor.name)}
          </span>
          <p className="max-w-md text-xs font-light leading-relaxed text-[#BFB5A7]">
            {vendor.returnPolicy} Purchases dispatch within{" "}
            <span className="font-numeral text-[#F6F0E8]">{vendor.dispatchDays}</span> working days.
          </p>
          <Link
            href="/designers"
            className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:text-[#DEC292]"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All designers
          </Link>
        </div>
      }
    />
  );
}
