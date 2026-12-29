import React from "react";
import Image from "next/image";
import Link from "next/link";
import { CategoryNode, Product } from "@/lib/types";
import { departmentOf } from "@/lib/marketplace";

/** Quick category circles: the most-asked-for pieces, one tap away */
const CIRCLES = [
  { label: "Lehengas", href: "/shop/women/bridal-lehengas", image: "/images/bridal-burgundy-lehenga.jpg" },
  { label: "Sarees", href: "/shop/women/sarees", image: "/images/saree-banarasi-gold.jpg" },
  { label: "Gowns", href: "/shop/women/gowns", image: "/images/gown-champagne-reception.jpg" },
  { label: "Anarkalis", href: "/shop/women/anarkalis", image: "/images/anarkali-emerald-velvet.jpg" },
  { label: "Sherwanis", href: "/shop/men/sherwanis", image: "/images/groom-ivory-sherwani.jpg" },
  { label: "Necklaces", href: "/shop/jewellery/necklaces", image: "/images/jewellery-kundan-choker.jpg" },
  { label: "Earrings", href: "/shop/jewellery/earrings", image: "/images/jewellery-temple-jhumkas.jpg" },
  { label: "Clutches", href: "/shop/accessories/clutches", image: "/images/accessory-zardozi-box-clutch.jpg" },
];

export function CategoryCircles() {
  return (
    <nav aria-label="Popular categories" className="-mx-6 mt-8 overflow-x-auto px-6 no-scrollbar md:mx-0 md:px-0" data-testid="category-circles">
      <ul className="flex gap-5 md:gap-7">
        {CIRCLES.map((c) => (
          <li key={c.href} className="shrink-0">
            <Link href={c.href} className="group flex w-[68px] flex-col items-center gap-2 md:w-[84px]">
              <span className="relative block h-[68px] w-[68px] overflow-hidden rounded-full border border-[#C6A36A]/40 transition-colors group-hover:border-[#C6A36A] md:h-[84px] md:w-[84px]">
                <Image src={c.image} alt="" fill sizes="84px" className="object-cover object-[50%_20%]" />
              </span>
              <span className="text-center text-[0.62rem] uppercase tracking-[0.14em] text-[#CFC6B8] group-hover:text-[#DEC292]">{c.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Four editorial tiles under the Shop All heading */
export function ShopDepartmentTiles({ categories, products }: { categories: CategoryNode[]; products: Product[] }) {
  const count = (slug: string) => products.filter((p) => departmentOf(p) === slug).length;
  return (
    <>
    <CategoryCircles />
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
    </>
  );
}
