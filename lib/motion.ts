import type { TargetAndTransition, Transition, ViewportOptions } from "framer-motion";

/**
 * Centralized motion tokens for brad1.dev.
 * Keeps hover, layout, reveal, hero, and highlight timing coherent site-wide.
 */
export const EASE_FLUID: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_CINEMATIC: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const EASE_BLUR: [number, number, number, number] = [0.25, 0, 0.1, 1];
export const EASE_SWEEP: [number, number, number, number] = [0.4, 0, 0.2, 1];

export const DURATION = {
  page: 0.36,
  pageTouch: 0.44,
  expand: 0.32,
  collapse: 0.24,
  micro: 0.16,      // 120–180ms hover, press & micro-interactions
  layout: 0.19,     // 150–220ms responsive FLIP layout transitions
  blur: 0.36,       // crisp blur resolution
  reveal: 0.54,     // 250–600ms section & content reveals
  sweep: 0.72,      // light streak travel
  hero: 0.9,        // cinematic hero entrance
  highlightMs: 2500, // 2–3s destination section highlight lifecycle
} as const;

export const SPRING_CARD = {
  type: "spring",
  stiffness: 340,
  damping: 28,
} as const;

export const FLUID_LAYOUT_TRANSITION = {
  layout: {
    duration: DURATION.layout,
    ease: EASE_FLUID,
  },
} as const;

export const revealViewport: ViewportOptions = {
  once: true,
  amount: 0.04,
  margin: "0px 0px 88px 0px",
};

type ViewportFadeConfig = {
  y?: number;
  duration?: number;
  delay?: number;
  blur?: number;
  blurDuration?: number;
};

export function viewportFade(
  isMobile: boolean,
  {
    y = 18,
    duration = DURATION.reveal,
    delay = 0,
    blur = 0,
    blurDuration = DURATION.blur,
  }: ViewportFadeConfig
): {
  initial: TargetAndTransition;
  whileInView: TargetAndTransition;
  transition: Transition;
} {
  // A shared starting pose keeps the server markup and first frame aligned.
  // Start just outside the viewport so a fast swipe never waits on a long stagger.
  const offset = Math.min(y, 18);
  const softness = Math.min(blur, 4);
  const wait = isMobile ? Math.min(delay, 0.075) : delay;
  return {
    initial: { opacity: 0, y: offset, ...(softness > 0 && { filter: `blur(${softness}px)` }) },
    whileInView: { opacity: 1, y: 0, ...(softness > 0 && { filter: "blur(0px)" }) },
    transition: {
      duration: isMobile ? Math.min(duration, 0.39) : duration,
      delay: wait,
      ease: EASE_FLUID,
      filter: { duration: isMobile ? 0.22 : blurDuration, ease: EASE_BLUR, delay: wait },
    },
  };
}
