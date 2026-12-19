"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/format";

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "gold" | "ivory" | "outline-ivory" | "outline-dark" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "gold",
  size = "md",
  className,
  type = "button",
  disabled = false,
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
    const y = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
    setOffset({ x, y });
  };

  const handleLeave = () => setOffset({ x: 0, y: 0 });

  const variantClasses = {
    gold: "bg-[#C6A36A] text-[#100D0D] border border-[#C6A36A] hover:bg-[#DEC292] hover:border-[#DEC292]",
    ivory: "bg-[#F6F0E8] text-[#100D0D] border border-[#F6F0E8] hover:bg-[#C6A36A] hover:border-[#C6A36A]",
    dark: "bg-[#100D0D] text-[#F6F0E8] border border-[#100D0D] hover:bg-[#431A28] hover:border-[#431A28]",
    "outline-ivory":
      "bg-transparent text-[#F6F0E8] border border-[#F6F0E8]/45 hover:border-[#C6A36A] hover:text-[#C6A36A]",
    "outline-dark":
      "bg-transparent text-[#100D0D] border border-[#100D0D]/35 hover:border-[#431A28] hover:bg-[#100D0D] hover:text-[#F6F0E8]",
  }[variant];

  const sizeClasses = {
    sm: "px-5 py-2.5 text-[0.65rem]",
    md: "px-7 py-3.5 text-[0.7rem]",
    lg: "px-9 py-4 text-[0.72rem]",
  }[size];

  const shared = cn(
    "inline-flex items-center justify-center gap-2.5 uppercase font-medium tracking-[0.22em] transition-all duration-500 ease-out cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap",
    variantClasses,
    sizeClasses,
    className
  );

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="inline-block"
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transition: offset.x === 0 && offset.y === 0 ? "transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)" : "transform 0.12s linear",
      }}
    >
      {href ? (
        <Link href={href} className={shared}>
          {children}
        </Link>
      ) : (
        <button type={type} onClick={onClick} disabled={disabled} className={shared}>
          {children}
        </button>
      )}
    </div>
  );
}
