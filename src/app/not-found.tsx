import React from "react";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

/** Branded 404 shown inside the normal header and footer */
export default function NotFound() {
  return (
    <div className="min-h-[80vh] bg-[#100D0D] text-[#F6F0E8] pt-36 pb-24">
      <div className="mx-auto max-w-3xl px-6 text-center md:px-10">
        <p className="eyebrow text-[#C6A36A] mb-4">Error 404</p>
        <h1 className="font-editorial text-5xl md:text-7xl font-light">
          This page has <span className="italic text-[#DEC292]">left the atelier</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-sm font-light leading-relaxed text-[#BFB5A7]">
          The link may be out of date, or the piece may no longer be listed. Everything else is exactly where you left it.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/shop"
            className="inline-flex items-center justify-center bg-[#C6A36A] px-8 py-4 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292] transition-colors"
          >
            Shop the Marketplace
          </Link>
          <Link
            href="/collections"
            className="inline-flex items-center justify-center border border-[#F6F0E8]/25 px-8 py-4 text-[0.68rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors"
          >
            View Collections
          </Link>
        </div>
        <p className="mt-8 text-[0.68rem] uppercase tracking-[0.22em] text-[#BFB5A7]">
          <Link href="/" className="hover:text-[#C6A36A]">Home</Link>
          <span className="mx-3" aria-hidden>·</span>
          <Link href="/lookbook" className="hover:text-[#C6A36A]">My Lookbooks</Link>
          <span className="mx-3" aria-hidden>·</span>
          <Link href="/contact" className="hover:text-[#C6A36A]">Concierge</Link>
        </p>
      </div>
    </div>
  );
}
