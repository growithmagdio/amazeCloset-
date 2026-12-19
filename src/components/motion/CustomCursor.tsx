"use client";

import React, { useEffect, useState } from "react";

/**
 * Refined desktop-only luxury cursor follower (subtle Champagne Gold hairline ring).
 * Automatically disables on touch devices and prefers-reduced-motion.
 */
export function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (!isFinePointer || prefersReduced) return;

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;

    const move = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const el = e.target as HTMLElement | null;
      const cursorTarget = el?.closest("[data-cursor]");
      const interactive = el?.closest("a, button, [role='button'], input, select, textarea");
      setHovering(Boolean(interactive || cursorTarget));
      setLabel(cursorTarget?.getAttribute("data-cursor") ?? null);
    };

    const leave = () => setVisible(false);

    const animate = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      setPos({ x: currentX, y: currentY });
      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[140] hidden lg:block transition-opacity duration-300"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`,
      }}
    >
      <div
        className={`flex items-center justify-center rounded-full border transition-all duration-300 ease-out ${
          label
            ? "h-16 w-16 border-[#C6A36A] bg-[#100D0D]/80 backdrop-blur-sm"
            : hovering
            ? "h-11 w-11 border-[#C6A36A]/90 bg-[#C6A36A]/10"
            : "h-6 w-6 border-[#C6A36A]/55"
        }`}
      >
        {label && (
          <span className="text-[0.55rem] font-medium uppercase tracking-[0.2em] text-[#F6F0E8]">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
