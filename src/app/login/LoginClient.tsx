"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AuthForms } from "@/components/account/AuthForms";
import { useAuth } from "@/components/providers/AuthProvider";

/** Only same-site paths are allowed as a return destination */
export function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/account";
  return raw;
}

export function LoginClient() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { user, ready } = useAuth();

  // Already signed in: go straight on. Account creation has its own guided flow.
  const wantsRegister = params.get("mode") === "register";
  useEffect(() => {
    if (ready && user) router.replace(next);
    else if (ready && wantsRegister) router.replace(`/register${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`);
  }, [ready, user, next, router, wantsRegister, params]);

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-6 md:px-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <header className="pb-8 mb-8 border-b border-[#C6A36A]/20">
            <p className="eyebrow text-[#C6A36A] mb-2">Private Client</p>
            <h1 className="font-editorial text-4xl md:text-6xl font-light">
              {params.get("mode") === "register" ? "Create Your " : "Welcome "}
              <span className="italic text-[#DEC292]">{params.get("mode") === "register" ? "Account" : "Back"}</span>
            </h1>
            <p className="mt-4 text-sm font-light leading-relaxed text-[#BFB5A7]">
              Browse freely as a guest. Sign in when you are ready to reserve, buy, or keep your
              measurements, addresses and orders in one place.
            </p>
          </header>
          <AuthForms
            initialMode="signin"
            registerHref={`/register${params.get("next") ? `?next=${encodeURIComponent(next)}` : ""}`}
            onDone={() => router.replace(next)}
          />
          <p className="mt-8 text-xs text-[#BFB5A7]">
            Just browsing?{" "}
            <Link href="/shop" className="text-[#C6A36A] hover:underline">
              Continue to the marketplace
            </Link>
          </p>
        </div>

        <div className="relative hidden min-h-[640px] overflow-hidden lg:col-span-7 lg:block">
          <Image
            src="/images/hero-bride-colonnade.jpg"
            alt=""
            fill
            sizes="58vw"
            className="object-cover object-[50%_30%]"
            priority
          />
          <span className="absolute inset-0 bg-gradient-to-t from-[#100D0D]/85 via-[#100D0D]/15 to-transparent" />
          <div className="absolute inset-x-10 bottom-10">
            <p className="eyebrow text-[#DEC292]">Your Wardrobe, Remembered</p>
            <p className="mt-3 max-w-md font-editorial text-3xl leading-tight">
              Measurements, addresses, rentals and purchases, kept together for every celebration.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
