"use client";

import { useEffect, useState } from "react";
import { DURATION } from "@/lib/motion";

export type HomeSectionId = "work" | "about" | "experience" | "contact";

const HIGHLIGHT_EVENT = "portfolio:section-highlight";
const PENDING_KEY = "brad1_pending_section_highlight";
const VALID_SECTIONS = new Set<string>(["work", "about", "experience", "contact"]);

let eventCounter = 0;

export function isHomeSectionId(value: string): value is HomeSectionId {
  return VALID_SECTIONS.has(value);
}

/**
 * Triggers a section highlight after navigation.
 * When already on the homepage, dispatches an immediate custom event (supporting
 * repeated clicks on the same section). When navigating from a subpage, stores
 * a short-lived sessionStorage handoff so the homepage triggers once arrived.
 */
export function requestSectionHighlight(sectionId: HomeSectionId, crossPage = false): void {
  if (typeof window === "undefined") return;
  eventCounter += 1;
  const token = `${Date.now()}-${eventCounter}`;

  if (crossPage) {
    try {
      window.sessionStorage.setItem(
        PENDING_KEY,
        JSON.stringify({ id: sectionId, token, ts: Date.now() })
      );
    } catch {
      // Ignore storage restrictions
    }
    return;
  }

  window.dispatchEvent(
    new CustomEvent(HIGHLIGHT_EVENT, {
      detail: { id: sectionId, token },
    })
  );
}

/**
 * Subscribes a homepage section to navigation destination highlights.
 * Waits until scroll settles near the section (or fires immediately if already
 * visible), holds a monotonic highlight key so repeated clicks cleanly restart
 * the CSS animation, and clears automatically after ~2.5s.
 */
export function useSectionHighlight(sectionId: HomeSectionId): {
  active: boolean;
  pulseKey: number;
} {
  const [pulseKey, setPulseKey] = useState(0);
  const [active, setActive] = useState(false);

  useEffect(() => {
    let settleTimer: number | null = null;
    let clearTimer: number | null = null;
    let observer: IntersectionObserver | null = null;

    const cleanup = () => {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      if (clearTimer !== null) window.clearTimeout(clearTimer);
      observer?.disconnect();
      settleTimer = null;
      clearTimer = null;
      observer = null;
    };

    const fireHighlight = () => {
      cleanup();
      setPulseKey((prev) => prev + 1);
      setActive(true);
      clearTimer = window.setTimeout(() => {
        setActive(false);
        clearTimer = null;
      }, DURATION.highlightMs);
    };

    const scheduleHighlight = () => {
      cleanup();
      const target = document.getElementById(sectionId);
      if (!target) return;

      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reducedMotion) {
        fireHighlight();
        return;
      }

      const rect = target.getBoundingClientRect();
      const alreadyNearTop = rect.top >= -120 && rect.top <= window.innerHeight * 0.55;
      if (alreadyNearTop) {
        settleTimer = window.setTimeout(fireHighlight, 60);
        return;
      }

      // Trigger cleanly as the destination enters the upper/mid viewport during smooth scroll
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            if (settleTimer !== null) window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(fireHighlight, 110);
            observer?.disconnect();
            observer = null;
          }
        },
        { threshold: 0.12, rootMargin: "-64px 0px -30% 0px" }
      );
      observer.observe(target);

      // Guaranteed fallback in case smooth scroll settles quickly or viewport is short
      settleTimer = window.setTimeout(fireHighlight, 560);
    };

    const onCustomHighlight = (event: Event) => {
      const detail = (event as CustomEvent<{ id?: string }>).detail;
      cleanup();
      setActive(false);
      if (detail?.id === sectionId) {
        scheduleHighlight();
      }
    };

    window.addEventListener(HIGHLIGHT_EVENT, onCustomHighlight);

    // Check cross-page navigation handoff (e.g. from /projects/* -> /#work)
    try {
      const raw = window.sessionStorage.getItem(PENDING_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { id?: string; ts?: number };
        if (parsed.id === sectionId && parsed.ts && Date.now() - parsed.ts < 5000) {
          window.sessionStorage.removeItem(PENDING_KEY);
          scheduleHighlight();
        }
      }
    } catch {
      // Ignore storage errors
    }

    const cancel = () => {
      cleanup();
      setActive(false);
    };
    window.addEventListener("popstate", cancel);
    return () => {
      window.removeEventListener("popstate", cancel);
      cleanup();
      window.removeEventListener(HIGHLIGHT_EVENT, onCustomHighlight);
    };
  }, [sectionId]);

  return { active, pulseKey };
}
