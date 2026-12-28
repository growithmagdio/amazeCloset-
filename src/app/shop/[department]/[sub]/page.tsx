import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketplaceClient, SubcategoryLinks } from "@/components/marketplace/MarketplaceClient";
import { filtersFromParams } from "@/lib/marketplace";
import { getMarketplaceData, subcategoryCounts } from "@/lib/marketplace/server";

export const dynamic = "force-dynamic";

type Params = Promise<{ department: string; sub: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { department, sub } = await params;
  const { categories } = getMarketplaceData();
  const dept = categories.find((c) => c.slug === department);
  const s = dept?.subcategories.find((x) => x.slug === sub);
  return dept && s ? { title: `${s.name} · ${dept.name}`, description: dept.description } : { title: "Not Found" };
}

export default async function SubcategoryPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { department, sub } = await params;
  const sp = await searchParams;
  const { products, vendors, categories } = getMarketplaceData();
  const dept = categories.find((c) => c.slug === department);
  const s = dept?.subcategories.find((x) => x.slug === sub);
  if (!dept || !s) notFound();

  return (
    <MarketplaceClient
      key={JSON.stringify(sp)}
      products={products}
      vendors={vendors}
      categories={categories}
      base={{ department: dept.slug, subcategory: s.slug }}
      initial={filtersFromParams(sp)}
      eyebrow={dept.name}
      title={s.name}
      description={dept.description}
      headerExtra={<SubcategoryLinks department={dept} active={s.slug} counts={subcategoryCounts(products, dept.slug)} />}
    />
  );
}
