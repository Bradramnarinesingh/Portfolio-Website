"use client";

import { LayoutGroup, motion } from "framer-motion";
import { FLUID_LAYOUT_TRANSITION, useBreakpointBand } from "@/components/MotionProvider";

interface ResponsiveGridProps {
  id: string;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Coordinates translate3d-only FLIP position transitions when crossing discrete
 * responsive breakpoints while keeping the LayoutGroup id stable so items glide
 * smoothly between column counts without replaying entrance animations.
 */
export function ResponsiveGrid({ id, className, style, children }: ResponsiveGridProps) {
  const band = useBreakpointBand();

  return (
    <LayoutGroup id={id}>
      <div className={className} style={style} data-breakpoint={band}>
        {children}
      </div>
    </LayoutGroup>
  );
}

interface ResponsiveItemProps {
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export function ResponsiveItem({ className, style, children }: ResponsiveItemProps) {
  return (
    <motion.div
      layout="position"
      initial={false}
      transition={FLUID_LAYOUT_TRANSITION}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}
