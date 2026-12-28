import React from "react";
import Image from "next/image";
import Link from "next/link";
import { CategoryNode, Product } from "@/lib/types";
import { departmentOf } from "@/lib/marketplace";

/** Four editorial tiles under the Shop All heading */
export function ShopDepartmentTiles({ categories, products }: { categories: CategoryNode[]; products: Product[] }) {
  const count = (slug: string) => products.filter((p) => departmentOf(p) === slug).length;
  return (
    <div className="mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
      {categories.map((c) => (
        <Link
          key={c.slug}
          href={`/shop/${c.slug}`}
          className="group relative block aspect-[4/5] overflow-hidden bg-[#1B1717] editorial-image-zoom"
        >
          {c.image && (
            <Image
              src={c.image}
              alt=""
              fill
              sizes="(max-width: 767px) 50vw, 25vw"
              className="object-cover object-[50%_25%]"
            />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-[#100D0D]/85 via-[#100D0D]/15 to-transparent" />
          <span className="absolute inset-x-4 bottom-4 md:inset-x-5 md:bottom-5">
            <span className="block font-editorial text-2xl leading-tight text-[#F6F0E8] md:text-3xl">{c.name}</span>
            <span className="mt-1 block text-[0.6rem] uppercase tracking-[0.22em] text-[#DEC292]">
              <span className="font-numeral">{count(c.slug)}</span> pieces
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
}
