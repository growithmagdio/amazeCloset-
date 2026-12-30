"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/format";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { PanelSkeleton } from "@/components/ui/Skeletons";

const SECTIONS = [
  { href: "/lookbook", label: "My Lookbooks" },
  { href: "/lookbook/saved", label: "Saved Looks" },
  { href: "/lookbook/wardrobe", label: "My Wardrobe" },
  { href: "/lookbook/requests", label: "Styling Requests" },
];

/** Page shell shared by every lookbook screen */
export function LookbookFrame({
  eyebrow = "The Lookbook",
  title,
  intro,
  actions,
  crumbs,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  actions?: React.ReactNode;
  crumbs?: { label: string; href?: string }[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { wardrobe, requests, lookbooks } = useLookbooks();
  const savedCount = lookbooks.reduce((n, b) => n + b.looks.filter((l) => l.savedAt).length, 0);
  const openRequests = requests.filter((r) => r.status === "REQUESTED" || r.status === "CONFIRMED").length;

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <nav aria-label="Lookbook sections" className="mb-8 flex gap-6 overflow-x-auto border-b border-[#F6F0E8]/10 no-scrollbar">
          {SECTIONS.map((s) => {
            const active = s.href === "/lookbook" ? pathname === "/lookbook" || /^\/lookbook\/lb-/.test(pathname) : pathname.startsWith(s.href);
            const count = s.href.endsWith("wardrobe") ? wardrobe.length : s.href.endsWith("requests") ? openRequests : s.href.endsWith("saved") ? savedCount : 0;
            return (
              <Link
                key={s.href}
                href={s.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px shrink-0 border-b pb-3 text-[0.62rem] uppercase tracking-[0.22em] transition-colors",
                  active ? "border-[#C6A36A] text-[#C6A36A]" : "border-transparent text-[#BFB5A7] hover:text-[#F6F0E8]"
                )}
              >
                {s.label}
                {count > 0 && <span className="ml-1.5 font-numeral opacity-70">{count}</span>}
              </Link>
            );
          })}
        </nav>

        {crumbs && (
          <p className="mb-3 flex flex-wrap items-center gap-2 text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7]">
            {crumbs.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? (
                  <Link href={c.href} className="hover:text-[#C6A36A]">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-[#F6F0E8]/80">{c.label}</span>
                )}
              </React.Fragment>
            ))}
          </p>
        )}

        <header className="mb-10 flex flex-col justify-between gap-5 border-b border-[#C6A36A]/20 pb-8 md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="eyebrow text-[#C6A36A] mb-2">{eyebrow}</p>
            <h1 className="font-editorial text-4xl md:text-6xl font-light break-words">{title}</h1>
            {intro && <div className="mt-3 max-w-2xl text-sm font-light leading-relaxed text-[#BFB5A7]">{intro}</div>}
          </div>
          {actions && <div className="flex shrink-0 flex-wrap gap-3">{actions}</div>}
        </header>
        {children}
      </div>
    </div>
  );
}

export function LoadingFrame() {
  return <PanelSkeleton label="Loading your lookbooks…" />;
}
