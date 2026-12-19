import React from "react";
import { cn } from "@/lib/format";

interface LogoProps {
  tone?: "light" | "dark" | "gold";
  showTagline?: boolean;
  compact?: boolean;
  className?: string;
}

/**
 * Bespoke AmazeCloset Brand Identity Mark
 * Designed cleanly so a client-supplied logo file (/public/logo.svg or .png)
 * can drop in without altering any layout geometry.
 */
export function Logo({
  tone = "light",
  showTagline = false,
  compact = false,
  className,
}: LogoProps) {
  const strokeColor =
    tone === "dark" ? "#100D0D" : tone === "gold" ? "#C6A36A" : "#C6A36A";
  const textColor =
    tone === "dark" ? "text-[#100D0D]" : tone === "gold" ? "text-[#C6A36A]" : "text-[#F6F0E8]";
  const subColor =
    tone === "dark" ? "text-[#431A28]" : "text-[#C6A36A]";

  return (
    <div className={cn("inline-flex items-center gap-3 select-none group", className)}>
      {/* Minimalist Architectural AC Arch Crest */}
      <svg
        width={compact ? 28 : 34}
        height={compact ? 32 : 38}
        viewBox="0 0 36 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-700 ease-out group-hover:scale-105"
      >
        <path
          d="M4 40V19C4 10.1634 10.268 3 18 3C25.732 3 32 10.1634 32 19V40"
          stroke={strokeColor}
          strokeWidth="1.2"
        />
        <path
          d="M9 36L18 11L27 36"
          stroke={strokeColor}
          strokeWidth="1.15"
        />
        <path
          d="M12.5 27H23.5"
          stroke={strokeColor}
          strokeWidth="1.1"
        />
        <circle cx="18" cy="7.5" r="1.25" fill={strokeColor} />
        <path d="M2 40H34" stroke={strokeColor} strokeWidth="0.9" opacity="0.6" />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "font-editorial tracking-[0.22em] uppercase transition-colors",
            compact ? "text-base" : "text-lg md:text-[1.28rem]",
            textColor
          )}
        >
          Amaze<span className="font-light italic tracking-[0.14em] text-[#C6A36A]">Closet</span>
        </span>
        {showTagline && (
          <span
            className={cn(
              "mt-1 text-[0.52rem] font-medium uppercase tracking-[0.34em] opacity-85",
              subColor
            )}
          >
            Couture Rental Atelier
          </span>
        )}
      </div>
    </div>
  );
}
