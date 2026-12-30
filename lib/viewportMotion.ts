import type { TargetAndTransition, Transition, ViewportOptions } from "framer-motion";

export const motionEase: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Fast snap to crisp for blur-resolution entrances */
const blurEase: [number, number, number, number] = [0.25, 0, 0.1, 1];

/** Generous threshold so tall or mobile sections reveal cleanly */
export const revealViewport: ViewportOptions = {
  once: true,
  amount: 0.15,
  margin: "0px 0px -6% 0px",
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
  { y = 20, duration = 0.6, delay = 0, blur = 0, blurDuration = 0.38 }: ViewportFadeConfig
): {
  initial: TargetAndTransition;
  whileInView: TargetAndTransition;
  transition: Transition;
} {
  const effectiveBlur = isMobile ? Math.round(blur / 2) : blur;

  const hidden: TargetAndTransition = {
    opacity: 0,
    y,
    ...(effectiveBlur > 0 && { filter: `blur(${effectiveBlur}px)` }),
  };

  const shown: TargetAndTransition = {
    opacity: 1,
    y: 0,
    ...(effectiveBlur > 0 && { filter: "blur(0px)" }),
  };

  const transition: Transition = {
    duration,
    delay,
    ease: motionEase,
    ...(effectiveBlur > 0 && {
      filter: { duration: blurDuration, ease: blurEase, delay },
    }),
  };

  return { initial: hidden, whileInView: shown, transition };
}
