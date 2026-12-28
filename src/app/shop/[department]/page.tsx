import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MarketplaceClient, SubcategoryLinks } from "@/components/marketplace/MarketplaceClient";
import { filtersFromParams } from "@/lib/marketplace";
import { getMarketplaceData, subcategoryCounts } from "@/lib/marketplace/server";

export const dynamic = "force-dynamic";

type Params = Promise<{ department: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { department } = await params;
  const { categories } = getMarketplaceData();
  const dept = categories.find((c) => c.slug === department);
  return dept ? { title: dept.name, description: dept.description } : { title: "Not Found" };
}

export default async function DepartmentPage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { department } = await params;
  const sp = await searchParams;
  const { products, vendors, categories } = getMarketplaceData();
  const dept = categories.find((c) => c.slug === department);
  if (!dept) notFound();

  return (
    <MarketplaceClient
      key={JSON.stringify(sp)}
      products={products}
      vendors={vendors}
      categories={categories}
      base={{ department: dept.slug }}
      initial={filtersFromParams(sp)}
      eyebrow="Shop"
      title={dept.name}
      description={dept.description}
      headerExtra={<SubcategoryLinks department={dept} counts={subcategoryCounts(products, dept.slug)} />}
    />
  );
}
