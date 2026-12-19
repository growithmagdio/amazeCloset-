import React from "react";
import Image from "next/image";
import { cn } from "@/lib/format";

interface LogoProps {
  tone?: "light" | "dark" | "gold";
  showTagline?: boolean;
  compact?: boolean;
  size?: "nav" | "footer" | "hero";
  className?: string;
}

/**
 * Official AmazeCloset Brand Identity
 * Preserves the exact 1024×341 (3:1) aspect ratio and transparent alpha channel
 * of the supplied golden-stag logo variants:
 * - `/images/logo-light.png` for dark obsidian, burgundy, and hero overlays
 * - `/images/logo-dark.png` for warm ivory and light editorial backgrounds
 */
export function Logo({
  tone = "light",
  showTagline = false,
  compact = false,
  size = "nav",
  className,
}: LogoProps) {
  const src = tone === "dark" ? "/images/logo-dark.png" : "/images/logo-light.png";
  const subColor = tone === "dark" ? "text-[#431A28]" : "text-[#C6A36A]";

  const sizeClasses =
    size === "footer"
      ? "h-12 sm:h-14 md:h-[60px] w-auto"
      : size === "hero"
      ? "h-14 sm:h-20 md:h-24 w-auto"
      : compact
      ? "h-9 sm:h-10 md:h-11 w-auto"
      : "h-10 sm:h-11 md:h-[52px] w-auto";

  return (
    <div className={cn("inline-flex flex-col items-start select-none group", className)}>
      <Image
        src={src}
        alt="AmazeCloset"
        width={1024}
        height={341}
        priority={size === "nav" || size === "hero"}
        sizes={
          size === "hero"
            ? "(max-width: 640px) 168px, 288px"
            : size === "footer"
            ? "(max-width: 640px) 144px, 180px"
            : "(max-width: 640px) 120px, 156px"
        }
        className={cn(
          "object-contain transition-transform duration-500 ease-out group-hover:scale-[1.03]",
          tone !== "dark" && "drop-shadow-[0_2px_10px_rgba(16,13,13,0.45)]",
          sizeClasses
        )}
      />
      {showTagline && (
        <span
          className={cn(
            "mt-1.5 pl-0.5 text-[0.55rem] font-medium uppercase tracking-[0.34em] opacity-90 whitespace-nowrap",
            subColor
          )}
        >
          Couture Rental Atelier
        </span>
      )}
    </div>
  );
}
