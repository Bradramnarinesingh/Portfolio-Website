"use client";

import { useEffect, useRef, useState } from "react";
import { ReportLink as Link } from "@/components/ReportMotion";
import { motion } from "framer-motion";
import { siteConfig } from "@/content/portfolio";
import { DURATION, EASE_BLUR, EASE_CINEMATIC } from "@/lib/motion";
import { requestSectionHighlight } from "@/lib/sectionHighlight";

const fadeUp = (delay: number, blurPx = 0) => ({
  hidden: {
    opacity: 0,
    y: 26,
    ...(blurPx > 0 && { filter: `blur(${blurPx}px)` }),
  },
  visible: {
    opacity: 1,
    y: 0,
    ...(blurPx > 0 && { filter: "blur(0px)" }),
    transition: {
      duration: DURATION.hero,
      ease: EASE_CINEMATIC,
      delay,
      ...(blurPx > 0 && {
        filter: { duration: DURATION.blur, ease: EASE_BLUR, delay },
      }),
    },
  },
});

export function Hero() {
  const ruleRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = ruleRef.current;
    if (!el || !revealed) return;
    const t = setTimeout(() => {
      el.style.transition =
        "transform 1.05s cubic-bezier(0.16,1,0.3,1), opacity 0.55s ease";
      el.style.transform = "scaleX(1)";
      el.style.opacity = "1";
    }, 380);
    return () => clearTimeout(t);
  }, [revealed]);

  const handleWorkCta = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById("work");
    if (target) {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }
    if (window.location.hash !== "#work") {
      window.history.pushState(null, "", "#work");
    }
    requestSectionHighlight("work", false);
  };

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      style={{
        minHeight: "100svh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        position: "relative",
        paddingTop: "80px",
        paddingBottom: "5rem",
      }}
    >
      <div className="section-inner" style={{ position: "relative", zIndex: 1 }}>
        {/* Soft atmospheric glow behind display name */}
        <div
          className="hero-glow"
          data-revealed={String(revealed)}
          aria-hidden="true"
        />

        {/* Subtle location line */}
        <motion.div
          variants={fadeUp(0.05, 8)}
          initial="hidden"
          animate="visible"
          style={{ marginBottom: "2.25rem" }}
        >
          <span
            style={{
              fontSize: "0.6875rem",
              color: "var(--text-muted)",
              letterSpacing: "0.14em",
              fontFamily: "var(--font-geist-mono), monospace",
              textTransform: "uppercase",
            }}
          >
            {siteConfig.location}
          </span>
        </motion.div>

        {/* Single semantic <h1> with oversized two-line clip-path mask reveal */}
        <h1 id="hero-heading" className="display-title" style={{ marginBottom: "1.65rem" }}>
          <span
            className="text-gradient-subtle hero-line-mask"
            data-revealed={String(revealed)}
            style={{ transitionDelay: "0.1s" }}
          >
            Brad
          </span>
          <span
            className="hero-line-mask"
            data-revealed={String(revealed)}
            style={{
              color: "var(--text-secondary)",
              transitionDelay: "0.22s",
            }}
          >
            Ramnarinesingh.
          </span>
        </h1>

        {/* Thin gradient divider rule */}
        <div
          ref={ruleRef}
          aria-hidden="true"
          style={{
            height: "1px",
            background:
              "linear-gradient(to right, rgba(120,145,255,0.26), rgba(255,255,255,0.09) 42%, rgba(120,145,255,0.06) 72%, transparent)",
            transformOrigin: "left center",
            transform: "scaleX(0)",
            opacity: 0,
            marginBottom: "1.85rem",
            maxWidth: "520px",
          }}
        />

        {/* Concise focus & UofT affiliation */}
        <div
          className="hero-line-mask--sub"
          data-revealed={String(revealed)}
          style={{ transitionDelay: "0.5s" }}
        >
          <motion.p
            variants={fadeUp(0.45, 6)}
            initial="hidden"
            animate="visible"
            style={{
              fontSize: "clamp(0.9375rem, 1.75vw, 1.0625rem)",
              color: "var(--text-secondary)",
              letterSpacing: "0.005em",
              lineHeight: 1.65,
              maxWidth: "520px",
              margin: "0 0 2.25rem",
            }}
          >
            Software, spatial data systems, and applied ML.
            <br />
            <span style={{ color: "var(--text-muted)", fontSize: "0.92em" }}>
              Computer Science, {siteConfig.university} · {siteConfig.expectedGraduation}
            </span>
          </motion.p>
        </div>

        {/* Two understated actions */}
        <motion.div
          variants={fadeUp(0.6, 4)}
          initial="hidden"
          animate="visible"
          style={{ display: "flex", gap: "0.875rem", flexWrap: "wrap" }}
        >
          <a href="#work" onClick={handleWorkCta} className="btn-ghost hero-cta-primary">
            Selected Work
            <span aria-hidden="true" style={{ fontSize: "0.75rem", opacity: 0.7 }}>
              ↓
            </span>
          </a>
          <Link href={siteConfig.links.resumePage} className="btn-ghost">
            Résumé
            <span aria-hidden="true" style={{ fontSize: "0.75rem", opacity: 0.55 }}>
              ↗
            </span>
          </Link>
        </motion.div>

        {/* Scroll cue on desktop */}
        <motion.div
          variants={fadeUp(0.85, 4)}
          initial="hidden"
          animate="visible"
          className="hero-scroll"
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: "-4rem",
            right: "var(--section-px)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "0.625rem",
          }}
        >
          <span
            style={{
              fontSize: "0.5625rem",
              letterSpacing: "0.2em",
              color: "var(--text-muted)",
              textTransform: "uppercase",
              writingMode: "vertical-rl",
              fontFamily: "var(--font-geist-mono), monospace",
            }}
          >
            scroll
          </span>
          <div
            style={{
              width: "1px",
              height: "48px",
              background:
                "linear-gradient(to bottom, rgba(130,150,255,0.28), transparent)",
            }}
          />
        </motion.div>
      </div>
    </section>
  );
}
