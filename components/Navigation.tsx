"use client";

import { useEffect, useState } from "react";
import { ReportLink as Link } from "@/components/ReportMotion";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { siteConfig } from "@/content/portfolio";
import { DURATION, EASE_FLUID, FLUID_LAYOUT_TRANSITION } from "@/lib/motion";
import {
  requestSectionHighlight,
  type HomeSectionId,
} from "@/lib/sectionHighlight";

const NAV_LINKS: ReadonlyArray<{ label: string; href: string; sectionId: HomeSectionId }> = [
  { label: "Work", href: "/#work", sectionId: "work" },
  { label: "About", href: "/#about", sectionId: "about" },
  { label: "Experience", href: "/#experience", sectionId: "experience" },
  { label: "Contact", href: "/#contact", sectionId: "contact" },
];

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openForPath === pathname;
  const [visible, setVisible] = useState<HomeSectionId | null>(null);
  const active = pathname.startsWith("/projects/") ? "work" : pathname === "/" ? visible : null;

  useEffect(() => {
    let frame = 0;
    const sections = pathname === "/" ? NAV_LINKS.map(({ sectionId }) => ({
      sectionId, label: document.getElementById(sectionId + "-label"), top: Infinity,
    })) : [];
    let bottomY = Infinity;
    const measure = () => {
      for (const section of sections) {
        const label = section.label;
        if (!label) continue;
        // Layout coordinates exclude in-progress reveal transforms.
        let top = 0;
        for (let el: HTMLElement | null = label; el; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
        section.top = top;
      }
      bottomY = document.documentElement.scrollHeight - innerHeight - 2;
      schedule();
    };
    const sync = () => {
      frame = 0;
      setScrolled(window.scrollY > 36);
      if (!sections.length) return;
      const line = Math.max(120, innerHeight * 0.32);
      const bottom = scrollY >= bottomY;
      let next: HomeSectionId | null = null;
      for (const { sectionId, top } of sections) {
        if (top <= scrollY + line) next = sectionId;
      }
      setVisible(bottom ? "contact" : next);
    };
    const schedule = () => { frame ||= requestAnimationFrame(sync); };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
    };
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenForPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    const closeOnTraversal = () => setOpenForPath(null);
    window.addEventListener("popstate", closeOnTraversal);
    return () => {
      window.removeEventListener("popstate", closeOnTraversal);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 639px)");
    const syncLayout = () => {
      if (!mobileQuery.matches) {
        setOpenForPath(null);
      }
      const isLocked = open && mobileQuery.matches;
      document.body.style.overflow = isLocked ? "hidden" : "";
      document.documentElement.dataset.mobileNavOpen = isLocked ? "true" : "false";
    };

    syncLayout();
    mobileQuery.addEventListener("change", syncLayout);
    return () => {
      mobileQuery.removeEventListener("change", syncLayout);
      document.body.style.overflow = "";
      document.documentElement.dataset.mobileNavOpen = "false";
    };
  }, [open]);

  const close = () => setOpenForPath(null);
  const toggle = () => setOpenForPath((prev) => (prev === pathname ? null : pathname));
  const brandHref = pathname === "/" ? "#home" : "/";

  const handleSectionClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    sectionId: HomeSectionId
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    close();
    if (pathname === "/") {
      event.preventDefault();
      const target = document.getElementById(sectionId);
      if (target) {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({
          behavior: reduced ? "auto" : "smooth",
          block: "start",
        });
      }
      const nextHash = `#${sectionId}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, "", nextHash);
      }
      requestSectionHighlight(sectionId, false);
    } else {
      requestSectionHighlight(sectionId, true);
    }
  };

  return (
    <>
      <header className="site-header" data-scrolled={String(scrolled)}>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        {/* Desktop-only scroll blur layer; hidden on mobile so no dark bar sits behind Safari chrome */}
        <div className="site-header__blur" aria-hidden="true" />

        <LayoutGroup id="site-nav-layout">
          <div className="site-header__inner section-inner">
            <motion.div layout="position" initial={false} transition={FLUID_LAYOUT_TRANSITION}>
              <Link
                href={brandHref}
                className="nav-brand"
                onClick={close}
                aria-label={`${siteConfig.name} — Home`}
              >
                Brad.
              </Link>
            </motion.div>

            {/* Desktop links */}
            <motion.nav
              layout="position"
              initial={false}
              transition={FLUID_LAYOUT_TRANSITION}
              className="nav-desktop"
              aria-label="Primary navigation"
            >
              {NAV_LINKS.map(({ label, href, sectionId }) => (
                <Link
                  key={label}
                  href={href}
                  aria-current={active === sectionId ? "location" : undefined}
                  className="nav-desktop__link"
                  onClick={(e) => handleSectionClick(e, sectionId)}
                >
                  {label}
                </Link>
              ))}
            </motion.nav>

            {/* Understated résumé action */}
            <motion.div layout="position" initial={false} transition={FLUID_LAYOUT_TRANSITION}>
              <Link
                href={siteConfig.links.resumePage}
                aria-current={pathname === "/resume" ? "page" : undefined}
                className="btn-ghost btn--sm nav-resume"
              >
                Résumé <span aria-hidden="true" style={{ fontSize: "0.75rem", opacity: 0.65 }}>↗</span>
              </Link>
            </motion.div>

            {/* Animated 3-bar hamburger toggle */}
            <button
              type="button"
              className="nav-toggle"
              onClick={toggle}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls={open ? "mobile-nav-drawer" : undefined}
            >
              <span className="nav-toggle__bars" data-open={String(open)} aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </button>
          </div>
        </LayoutGroup>
      </header>

      {/* Conditionally mounted fullscreen mobile overlay so closed fixed layers
          never remain in the DOM for iOS Safari's viewport edge sampler. */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-nav-overlay"
            id="mobile-nav-drawer"
            className="nav-mobile"
            data-open="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: EASE_FLUID }}
          >
            <nav className="nav-mobile__inner" aria-label="Mobile navigation">
              {NAV_LINKS.map(({ label, href, sectionId }, i) => (
                <motion.div
                  key={label}
                  style={{ width: "100%", display: "flex", justifyContent: "center" }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{
                    duration: 0.24,
                    delay: i * 0.035,
                    ease: EASE_FLUID,
                  }}
                >
                  <Link
                    href={href}
                    aria-current={active === sectionId ? "location" : undefined}
                    className="nav-mobile__link"
                    onClick={(e) => handleSectionClick(e, sectionId)}
                  >
                    {label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: DURATION.layout + 0.05, delay: 0.14, ease: EASE_FLUID }}
              >
                <Link
                  href={siteConfig.links.resumePage}
                  aria-current={pathname === "/resume" ? "page" : undefined}
                  className="btn-ghost nav-mobile__resume"
                  onClick={close}
                >
                  Résumé <span aria-hidden="true">↗</span>
                </Link>
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
