"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Product } from "@/lib/types";
import { ProductCard } from "@/components/catalog/ProductCard";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { EditorialHeading } from "@/components/motion/Reveal";

export function SignatureCollection({ products }: { products: Product[] }) {
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);

  return (
    <section className="relative bg-[#100D0D] text-[#F6F0E8] py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-[#F6F0E8]/10">
          <div>
            <p className="eyebrow text-[#C6A36A] mb-3">Handpicked Icons</p>
            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.3rem)] font-light leading-none">
                Signature <span className="italic text-[#DEC292]">Collection</span>
              </h2>
            </EditorialHeading>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.26em] text-[#C6A36A] hover:text-[#F6F0E8] transition-colors"
          >
            Browse All Outfits
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {products.slice(0, 6).map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              tone="dark"
              index={idx}
              onQuickView={setQuickProduct}
            />
          ))}
        </div>
      </div>

      <QuickViewModal
        product={quickProduct}
        onClose={() => setQuickProduct(null)}
      />
    </section>
  );
}
