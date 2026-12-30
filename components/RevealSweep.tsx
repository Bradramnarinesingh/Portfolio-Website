"use client";

import { motion } from "framer-motion";
import { DURATION, EASE_SWEEP } from "@/lib/motion";

/**
 * A single horizontal light streak that sweeps across a section label
 * once when it enters the viewport.
 */
export function RevealSweep({ delay = 0.28 }: { delay?: number }) {
  return (
    <motion.span
      initial={{ x: "-110%", opacity: 0 }}
      whileInView={{ x: "110%", opacity: [0, 0.85, 0] }}
      transition={{
        duration: DURATION.sweep,
        delay,
        ease: EASE_SWEEP,
      }}
      viewport={{ once: true }}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        background:
          "linear-gradient(to right, transparent 0%, rgba(140, 165, 255, 0.22) 50%, transparent 100%)",
        pointerEvents: "none",
        borderRadius: "inherit",
      }}
    />
  );
}
