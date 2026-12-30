"use client";

import { LayoutGroup, motion } from "framer-motion";
import { FLUID_LAYOUT_TRANSITION, useBreakpointBand } from "@/components/MotionProvider";

interface ResponsiveGridProps {
  id: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Coordinates FLIP position transitions for responsive multi-column grids.
 * Triggers layout measurement when crossing discrete breakpoints rather than
 * on every continuous resize pixel, keeping resize fluid and lag-free.
 */
export function ResponsiveGrid({ id, className, children }: ResponsiveGridProps) {
  const band = useBreakpointBand();

  return (
    <LayoutGroup id={`${id}-${band}`}>
      <div className={className} data-breakpoint={band}>
        {children}
      </div>
    </LayoutGroup>
  );
}

interface ResponsiveItemProps {
  className?: string;
  children: React.ReactNode;
}

/**
 * Uses `layout="position"` (translate3d-only FLIP) instead of `layout={true}`
 * so cards and panels smoothly reposition across column changes without
 * scaling, stretching, or distorting typography.
 * `initial={false}` ensures immediate SSR visibility with zero hydration flash.
 */
export function ResponsiveItem({ className, children }: ResponsiveItemProps) {
  return (
    <motion.div
      layout="position"
      initial={false}
      transition={FLUID_LAYOUT_TRANSITION}
      className={className}
    >
      {children}
    </motion.div>
  );
}
