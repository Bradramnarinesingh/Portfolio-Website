"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "framer-motion";

export type BreakpointBand = "xs" | "sm" | "md" | "lg" | "xl";

const BreakpointContext = createContext<BreakpointBand>("lg");

export function useBreakpointBand(): BreakpointBand {
  return useContext(BreakpointContext);
}

function readBreakpointBand(): BreakpointBand {
  if (typeof window === "undefined") return "lg";
  if (window.matchMedia("(min-width: 1280px)").matches) return "xl";
  if (window.matchMedia("(min-width: 1024px)").matches) return "lg";
  if (window.matchMedia("(min-width: 768px)").matches) return "md";
  if (window.matchMedia("(min-width: 640px)").matches) return "sm";
  return "xs";
}

export const FLUID_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const FLUID_LAYOUT_TRANSITION = {
  layout: {
    duration: 0.19,
    ease: FLUID_EASE,
  },
} as const;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [band, setBand] = useState<BreakpointBand>("lg");

  useEffect(() => {
    const queries = [
      window.matchMedia("(min-width: 640px)"),
      window.matchMedia("(min-width: 768px)"),
      window.matchMedia("(min-width: 1024px)"),
      window.matchMedia("(min-width: 1280px)"),
    ];

    const onBreakpointCross = () => {
      setBand(readBreakpointBand());
    };

    for (const mq of queries) {
      mq.addEventListener("change", onBreakpointCross);
    }

    return () => {
      for (const mq of queries) {
        mq.removeEventListener("change", onBreakpointCross);
      }
    };
  }, []);

  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.19, ease: FLUID_EASE }}
    >
      <BreakpointContext.Provider value={band}>
        {children}
      </BreakpointContext.Provider>
    </MotionConfig>
  );
}
