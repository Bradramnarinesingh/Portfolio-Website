"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, type ComponentProps } from "react";
import { allProjects, type ProjectSlug } from "@/content/portfolio";
import { DURATION, EASE_FLUID } from "@/lib/motion";

const projectSlugs = new Set<string>(allProjects.map((project) => project.slug));

function projectSlug(pathname: string): ProjectSlug | null {
  if (!pathname.startsWith("/projects/")) return null;
  const slug = pathname.slice("/projects/".length);
  return projectSlugs.has(slug) ? (slug as ProjectSlug) : null;
}

function isSingleLine(el: Element | null) {
  if (!el) return false;
  const box = el.getBoundingClientRect();
  const lineHeight = parseFloat(getComputedStyle(el).lineHeight);
  return box.height > 0 && Number.isFinite(lineHeight) && box.height < lineHeight * 1.5;
}

function resolveExpand(target: string, restore: boolean): { slug: ProjectSlug; morphTitle: boolean } | null {
  const openSlug = location.pathname === "/" ? projectSlug(target) : null;
  const closeSlug = restore ? projectSlug(location.pathname) : null;
  const slug = openSlug ?? closeSlug;
  if (!slug) return null;

  const panel = document.querySelector(openSlug
    ? `#work a.work-card[href="${target}"]`
    : `header[data-report="${slug}"]`);
  if (!panel) return null;
  const box = panel.getBoundingClientRect();
  // Keep the horizontal slide when the source card or report header is scrolled offscreen.
  if (box.bottom <= 0 || box.top >= innerHeight) return null;

  const title = panel.querySelector(openSlug ? "h2" : "h1");
  const titleBox = title?.getBoundingClientRect();
  const titleVisible = Boolean(titleBox && titleBox.top >= 0 && titleBox.bottom <= innerHeight);
  // Morph the heading separately only when both endpoints stay single-line so wrapped
  // multi-line headings never crossfade between mismatched line counts.
  const desktopWide = matchMedia("(min-width: 1024px)").matches;
  const singleLineDestination = slug !== "housing-price-prediction" || innerWidth >= 1200;
  const morphTitle = desktopWide && singleLineDestination && titleVisible && isSingleLine(title);

  return { slug, morphTitle };
}

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const easing = `cubic-bezier(${EASE_FLUID.join(",")})`;
const touchTransition = () => matchMedia("(max-width: 767px), (any-pointer: coarse)").matches;
// Positions belong to history entries, even when several entries share a URL.
// The Navigation API is optional on older WebKit.
function entryKey() {
  const nav = (window as Window & { navigation?: { currentEntry?: { key: string } } }).navigation;
  return nav?.currentEntry?.key || location.href;
}

type Position = { y: number; width: number };
const positions = new Map<string, Position>();
function remember(key: string) {
  positions.delete(key);
  positions.set(key, { y: scrollY, width: innerWidth });
  if (positions.size > 40) positions.delete(positions.keys().next().value!);
}

const workEntries = new Set<string>();
function rememberWorkEntry(key: string) {
  workEntries.delete(key);
  workEntries.add(key);
  if (workEntries.size > 40) workEntries.delete(workEntries.values().next().value!);
}

function clearTransitionState(root = document.documentElement) {
  delete root.dataset.reportSlide;
  delete root.dataset.expandCard;
  delete root.dataset.expandTitle;
}

type Visit = {
  target: string;
  restore: boolean;
  done?: () => void;
  transition?: ViewTransition;
};
let visit: Visit | null = null;

export function ReportLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const router = useRouter();
  const target = href.split("#")[0];
  return <Link {...props} href={href} onNavigate={(event) => {
    if (!target || target === location.pathname) return;
    event.preventDefault();
    if (visit) {
      if (visit.target !== location.pathname) return;
      visit.transition?.skipTransition();
      clearTransitionState();
    }
    const key = entryKey();
    remember(key);
    const restore = href === "/#work" && workEntries.has(key);
    const job: Visit = { target, restore };
    visit = job;
    const go = () => {
      if (visit !== job) return;
      if (restore) router.back();
      else router.push(href, { scroll: false });
    };
    if (!document.startViewTransition || reduced()) return go();

    const root = document.documentElement;
    const expand = resolveExpand(target, restore);
    if (expand) {
      root.dataset.expandCard = expand.slug;
      if (expand.morphTitle) root.dataset.expandTitle = "true";
    }
    root.dataset.reportSlide = target === "/" ? "out" : "in";
    const committed = new Promise<void>((resolve) => { job.done = resolve; });
    let timer: number | undefined;
    job.transition = document.startViewTransition(() => {
      // Bound the wait for route data only, never the slide or snapshot capture.
      timer = window.setTimeout(() => job.done?.(), 1000);
      go();
      return committed;
    });
    // Safari toolbar movement changes viewport height during a swipe or scroll.
    // Only a real width/layout change invalidates the shared-element geometry.
    const startWidth = innerWidth;
    const interrupt = () => {
      if (Math.abs(innerWidth - startWidth) > 1) job.transition?.skipTransition();
    };
    if (expand) window.addEventListener("resize", interrupt);
    // A native traversal can interrupt a pending snapshot before it is ready.
    void job.transition.ready.catch(() => {});
    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener("resize", interrupt);
      if (visit === job) {
        visit = null;
        clearTransitionState(root);
      }
    };
    job.transition.finished.then(cleanup, cleanup);
  }} />;
}

export function ReportMotion() {
  const path = usePathname();
  const previous = useRef(path);
  const current = useRef("");

  useLayoutEffect(() => {
    current.current = entryKey();
    // A cancelled edge swipe never commits. Leave the DOM alone until popstate.
    const traverse = () => {
      remember(current.current);
      current.current = entryKey();
      if (visit?.restore && visit.target === location.pathname) return;
      visit?.transition?.skipTransition();
      visit?.done?.();
      visit = null;
      clearTransitionState();
    };
    window.addEventListener("popstate", traverse, true);
    return () => window.removeEventListener("popstate", traverse, true);
  }, []);

  useLayoutEffect(() => {
    const from = previous.current;
    previous.current = path;
    current.current = entryKey();
    if (from === path) return;
    const job = visit?.target === path ? visit : null;
    const main = document.getElementById("main-content");
    if (job && from === "/" && projectSlug(path)) rememberWorkEntry(entryKey());

    // The browser owns Back/Forward motion. Never replay the link animation,
    // move focus to the title or reset scroll on a history traversal.
    if (!job || job.restore) {
      const saved = positions.get(entryKey());
      // React Activity unhides retained nodes. Browsers restart CSS entrance
      // keyframes on display changes. Settle only these one-shot effects.
      if (saved && main && path.startsWith("/projects/")) {
        for (const animation of main.getAnimations({ subtree: true })) {
          if (animation instanceof CSSAnimation &&
              ["draw-price", "grow-bar", "detail-in"].includes(animation.animationName)) {
            animation.finish();
          }
        }
      }
      const link = path === "/" && from.startsWith("/projects/")
        ? main?.querySelector<HTMLAnchorElement>(`#work a[href="${from}"]`) : null;
      if (saved && saved.width === innerWidth) {
        const restore = () => window.scrollTo({ top: saved.y, behavior: "instant" });
        // A retained grid may settle while the browser captures the new view.
        if (job?.transition && document.documentElement.dataset.expandCard) {
          void job.transition.ready.then(() => {
            if (visit === job && scrollY !== saved.y) restore();
          }, () => {});
        }
        restore();
        // Chromium may enqueue a smooth fragment jump after popstate. Cancel
        // that jump before painting, only for the same saved history entry.
        const key = entryKey();
        requestAnimationFrame(() => {
          if (entryKey() === key && (location.hash || scrollY !== saved.y)) restore();
        });
      } else if (link) {
        link.scrollIntoView({ block: "center", behavior: "instant" });
      }
      if (job?.restore) link?.focus({ preventScroll: true });
    } else {
      const section = path === "/" && location.hash ? document.getElementById(location.hash.slice(1)) : null;
      if (section) section.scrollIntoView({ behavior: "instant", block: "start" });
      else window.scrollTo({ top: 0, behavior: "instant" });
      const title = section ?? Array.from(main?.querySelectorAll("h1") ?? []).find(el => el.getClientRects().length) ?? main;
      if (title) {
        title.tabIndex = -1;
        title.focus({ preventScroll: true });
      }
    }
    if (!job) return;
    if (job.done) job.done();
    else {
      visit = null;
      if (main && !reduced()) {
        main.animate([{ transform: path === "/" ? "translateX(-22%)" : "translateX(100%)", opacity: path === "/" ? 0.6 : 1 },
          { transform: "translateX(0)", opacity: 1 }], { duration: (touchTransition() ? DURATION.pageTouch : DURATION.page) * 1000,
            easing: touchTransition() ? "cubic-bezier(.25,.55,.35,1)" : easing });
      }
    }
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
