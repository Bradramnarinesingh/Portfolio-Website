"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DURATION, EASE_FLUID } from "@/lib/motion";

/**
 * Minimalist floating scroll-to-top button.
 * - Mounts only after scrolling ~1 viewport (zero fixed element at initial load).
 * - Automatically hides while the mobile navigation overlay is open.
 * - Compact (44px) and safely inset from bottom safe-area so it never triggers
 *   iOS Safari's full-width bottom toolbar tint sampler.
 */
export function ScrollToTop() {
  const report = usePathname().startsWith("/projects/");
  const ring = useRef<SVGCircleElement>(null);
  const [visible, setVisible] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const threshold = Math.min(Math.max(window.innerHeight * 0.85, 420), 760);
      setVisible(window.scrollY > threshold);
    };

    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });

    const syncNavAttr = () => {
      setNavOpen(document.documentElement.dataset.mobileNavOpen === "true");
    };
    syncNavAttr();

    const observer = new MutationObserver(syncNavAttr);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-mobile-nav-open"],
    });

    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const circle = ring.current;
    if (!report || !visible || navOpen || !circle) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const range = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      circle.style.strokeDashoffset = String(1 - Math.min(1, Math.max(0, scrollY / range)));
    };
    const schedule = () => { frame ||= requestAnimationFrame(update); };
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [report, visible, navOpen]);

  const handleClick = () => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {visible && !navOpen && (
        <motion.button
          key="scroll-to-top"
          type="button"
          onClick={handleClick}
          aria-label="Scroll to top"
          title="Back to top"
          className="scroll-top-btn no-print"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          whileHover={{ y: -2, transition: { duration: DURATION.micro, ease: EASE_FLUID } }}
          whileTap={{ scale: 0.94, transition: { duration: 0.12, ease: EASE_FLUID } }}
          transition={{ duration: 0.2, ease: EASE_FLUID }}
        >
          {report && (
            <svg className="reading-ring" viewBox="0 0 44 44" aria-hidden="true">
              <circle ref={ring} cx="22" cy="22" r="21" fill="none" stroke="currentColor"
                strokeWidth="1.5" pathLength="1" strokeDasharray="1" strokeDashoffset="1" />
            </svg>
          )}
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 12.5V3.5M8 3.5L4 7.5M8 3.5L12 7.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
