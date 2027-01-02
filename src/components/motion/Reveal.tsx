"use client";

import React from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/format";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  clip?: boolean;
}

export function Reveal({
  children,
  className,
  delay = 0,
  direction = "up",
  clip = false,
}: RevealProps) {
  if (clip) {
    return (
      <motion.div
        initial={{ clipPath: "inset(10% 0% 0% 0%)", opacity: 0.25 }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 1.05, delay, ease: [0.16, 1, 0.3, 1] }}
        className={cn(className)}
      >
        {children}
      </motion.div>
    );
  }

  const offset = {
    up: { y: 28, x: 0 },
    down: { y: -28, x: 0 },
    left: { x: 32, y: 0 },
    right: { x: -32, y: 0 },
    none: { x: 0, y: 0 },
  }[direction];

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Editorial line-by-line headline reveal.
 */
export function EditorialHeading({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  // Watch the clipping box, not the line inside it: the line starts fully
  // hidden below the clip, so the browser never reports it as in view
  const boxRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(boxRef, { once: true, amount: 0.25 });
  return (
    <div ref={boxRef} className="overflow-hidden">
      <motion.div
        initial={{ y: "100%", opacity: 0 }}
        animate={inView ? { y: "0%", opacity: 1 } : undefined}
        transition={{ duration: 0.95, delay, ease: [0.16, 1, 0.3, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    </div>
  );
}
