"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ComponentProps } from "react";
import { DURATION, EASE_FLUID } from "@/lib/motion";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const easing = `cubic-bezier(${EASE_FLUID.join(",")})`;
let source: { path: string; y: number; width: number } | null = null;
let pending: { path: string; done: () => void } | null = null;

// Intercept only normal same-tab Next navigations. Modified clicks and direct
// links retain their browser behaviour. The old frame stays visible until commit.
export function ReportLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const router = useRouter();
  const back = href === "/#work";
  return <Link {...props} href={href} onNavigate={(event) => {
    event.preventDefault();
    if (pending) return;
    if (!back) source = { path: href, y: scrollY, width: innerWidth };
    const target = back ? "/" : href;
    const go = () => {
      if (back && source?.path === location.pathname && !location.hash) router.back();
      else if (back) router.replace(href, { scroll: false });
      else router.push(href, { scroll: false });
    };
    if (!document.startViewTransition || reduced()) return go();
    const root = document.documentElement;
    root.dataset.reportSlide = back ? "out" : "in";
    let release!: () => void;
    const committed = new Promise<void>((resolve) => { release = resolve; });
    const job = { path: target, done: release };
    pending = job;
    const timer = window.setTimeout(release, 750);
    const transition = document.startViewTransition(() => {
      go();
      return committed;
    });
    const cleanup = () => {
      clearTimeout(timer);
      if (pending === job) {
        pending = null;
        delete root.dataset.reportSlide;
      }
    };
    transition.finished.then(cleanup, cleanup);
  }} />;
}

export function ReportMotion() {
  const path = usePathname();
  const previous = useRef(path);
  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = path;
    if (from === path) return;
    const entering = from === "/" && path.startsWith("/projects/");
    const returning = path === "/" && from.startsWith("/projects/") &&
      (!location.hash || location.hash === "#work" || pending?.path === "/");
    const main = document.getElementById("main-content");
    if (entering && !location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
      const title = main?.querySelector("h1");
      if (title) {
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      }
    } else if (returning) {
      const link = Array.from(document.querySelectorAll<HTMLAnchorElement>("#work a"))
        .find((item) => item.pathname === from);
      if (source?.path === from && source.width === innerWidth) {
        window.scrollTo({ top: source.y, behavior: "instant" });
      } else {
        (link ?? document.getElementById("work"))?.scrollIntoView({ block: "center", behavior: "instant" });
      }
      link?.focus({ preventScroll: true });
    }
    if (pending?.path === path) {
      pending.done();
    } else if ((entering || returning) && main && !reduced()) {
      // History traversal and browsers without view transitions.
      main.animate([{ transform: returning ? "translateX(-22%)" : "translateX(100%)", opacity: returning ? 0.6 : 1 },
        { transform: "translateX(0)", opacity: 1 }], { duration: DURATION.page * 1000, easing });
    }
    if (!entering && !returning) source = null;
  }, [path]);

  useEffect(() => {
    if (!path.startsWith("/projects/")) return;
    const active = new Map<HTMLDetailsElement, Animation>();
    const toggle = (e: MouseEvent) => {
      const summary = e.target instanceof Element ? e.target.closest("details.disclosure > summary") : null;
      const details = summary?.parentElement;
      if (!summary || !(details instanceof HTMLDetailsElement) || reduced() || e.defaultPrevented) return;
      e.preventDefault();
      const start = details.getBoundingClientRect().height;
      const opening = details.dataset.closing === "true" || !details.open;
      active.get(details)?.cancel();
      details.open = true;
      details.dataset.closing = String(!opening);
      const end = opening ? details.getBoundingClientRect().height :
        summary.getBoundingClientRect().bottom - details.getBoundingClientRect().top;
      const animation = details.animate(
        [{ height: start + "px", overflow: "clip" }, { height: end + "px", overflow: "clip" }],
        { duration: 1000 * (opening ? DURATION.expand : DURATION.collapse), easing }
      );
      active.set(details, animation);
      animation.onfinish = () => {
        if (active.get(details) !== animation) return;
        details.open = opening;
        delete details.dataset.closing;
        active.delete(details);
      };
    };
    document.addEventListener("click", toggle);
    return () => {
      document.removeEventListener("click", toggle);
      active.forEach((animation, details) => {
        animation.cancel();
        delete details.dataset.closing;
      });
    };
  }, [path]);
  return null;
}
