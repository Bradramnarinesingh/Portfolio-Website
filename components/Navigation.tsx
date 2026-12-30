"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGroup, motion } from "framer-motion";
import { siteConfig } from "@/content/portfolio";
import { FLUID_LAYOUT_TRANSITION } from "@/components/MotionProvider";

const NAV_LINKS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
];

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 639px)");
    const syncLayout = () => {
      if (!mobileQuery.matches) {
        setOpen(false);
      }
      document.body.style.overflow = open && mobileQuery.matches ? "hidden" : "";
    };

    syncLayout();
    mobileQuery.addEventListener("change", syncLayout);
    return () => {
      mobileQuery.removeEventListener("change", syncLayout);
      document.body.style.overflow = "";
    };
  }, [open]);

  const close = () => setOpen(false);
  const brandHref = pathname === "/" ? "#home" : "/";

  return (
    <>
      <header className="site-header" data-scrolled={String(scrolled)}>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        {/* Dedicated blur layer avoids Firefox/Safari backdrop-filter transition glitches */}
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
              {NAV_LINKS.map(({ label, href }) => (
                <Link key={label} href={href} className="nav-desktop__link">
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
              onClick={() => setOpen((prev) => !prev)}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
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

      {/* Mobile fullscreen overlay — outside fixed header context */}
      <div
        id="mobile-nav-drawer"
        className="nav-mobile"
        data-open={String(open)}
        aria-hidden={!open}
      >
        <nav className="nav-mobile__inner" aria-label="Mobile navigation">
          {NAV_LINKS.map(({ label, href }, i) => (
            <Link
              key={label}
              href={href}
              className="nav-mobile__link"
              data-index={i}
              tabIndex={open ? 0 : -1}
              onClick={close}
            >
              {label}
            </Link>
          ))}
          <Link
            href={siteConfig.links.resumePage}
            className="btn-ghost nav-mobile__resume"
            tabIndex={open ? 0 : -1}
            onClick={close}
          >
            Résumé <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </div>
    </>
  );
}
