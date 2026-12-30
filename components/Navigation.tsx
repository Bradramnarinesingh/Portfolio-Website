"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { siteConfig } from "@/content/portfolio";
import { FLUID_EASE, FLUID_LAYOUT_TRANSITION } from "@/components/MotionProvider";

const NAV_LINKS = [
  { label: "Work", href: "/#work" },
  { label: "About", href: "/#about" },
  { label: "Experience", href: "/#experience" },
  { label: "Contact", href: "/#contact" },
];

export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const pathname = usePathname();
  const open = openForPath === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenForPath(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 639px)");
    const syncLayout = () => {
      if (!mobileQuery.matches) {
        setOpenForPath(null);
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

  const close = () => setOpenForPath(null);
  const toggle = () => setOpenForPath((prev) => (prev === pathname ? null : pathname));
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
            transition={{ duration: 0.22, ease: FLUID_EASE }}
          >
            <nav className="nav-mobile__inner" aria-label="Mobile navigation">
              {NAV_LINKS.map(({ label, href }, i) => (
                <motion.div
                  key={label}
                  style={{ width: "100%", display: "flex", justifyContent: "center" }}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{
                    duration: 0.24,
                    delay: i * 0.035,
                    ease: FLUID_EASE,
                  }}
                >
                  <Link href={href} className="nav-mobile__link" onClick={close}>
                    {label}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.24, delay: 0.14, ease: FLUID_EASE }}
              >
                <Link
                  href={siteConfig.links.resumePage}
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
