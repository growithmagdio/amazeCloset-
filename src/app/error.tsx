"use client";

import React, { useEffect } from "react";
import Link from "next/link";

/** Shown if a page fails to render. Offers a retry instead of a blank screen. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[80vh] bg-[#100D0D] text-[#F6F0E8] pt-36 pb-24">
      <div className="mx-auto max-w-3xl px-6 text-center md:px-10">
        <p className="eyebrow text-[#C6A36A] mb-4">Something went wrong</p>
        <h1 className="font-editorial text-5xl md:text-6xl font-light">
          This page could not <span className="italic text-[#DEC292]">load</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-sm font-light leading-relaxed text-[#BFB5A7]">
          Please try again. Your bag, wishlist and lookbooks are saved in this browser and have not been lost.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center bg-[#C6A36A] px-8 py-4 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#100D0D] hover:bg-[#DEC292] transition-colors cursor-pointer"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center border border-[#F6F0E8]/25 px-8 py-4 text-[0.68rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors"
          >
            Back to Home
          </Link>
        </div>
        {error.digest && <p className="mt-8 font-numeral text-[0.65rem] text-[#BFB5A7]/70">Reference {error.digest}</p>}
      </div>
    </div>
  );
}
