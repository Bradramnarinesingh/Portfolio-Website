"use client";

import { motion } from "framer-motion";
import { aboutCopy } from "@/content/portfolio";
import { useMobileLayout } from "@/lib/useMobileLayout";
import { revealViewport, viewportFade } from "@/lib/viewportMotion";
import { RevealSweep } from "@/components/RevealSweep";

export function About() {
  const isMobile = useMobileLayout();
  const labelEnter = viewportFade(isMobile, { y: 16, duration: 0.55, blur: 8 });
  const leadEnter = viewportFade(isMobile, {
    y: 22,
    duration: 0.65,
    delay: 0.05,
    blur: 10,
    blurDuration: 0.38,
  });
  const p1Enter = viewportFade(isMobile, { y: 20, duration: 0.6, delay: 0.12, blur: 8 });
  const p2Enter = viewportFade(isMobile, { y: 20, duration: 0.6, delay: 0.18, blur: 8 });

  return (
    <section
      id="about"
      aria-labelledby="about-label"
      style={{ paddingTop: "7rem", paddingBottom: "7rem" }}
    >
      <div
        className="section-inner"
        style={{
          borderTop: "1px solid var(--border)",
          paddingTop: "4rem",
        }}
      >
        <div className="editorial-split">
          <motion.div {...labelEnter} viewport={revealViewport}>
            <span
              id="about-label"
              className="section-label"
              style={{ position: "relative", overflow: "hidden" }}
            >
              About
              <RevealSweep delay={0.3} />
            </span>
          </motion.div>

          <div>
            <motion.p
              {...leadEnter}
              viewport={revealViewport}
              style={{
                margin: "0 0 1.6rem",
                fontSize: "clamp(1.125rem, 2.2vw, 1.375rem)",
                fontWeight: 500,
                color: "var(--text-primary)",
                lineHeight: 1.62,
                letterSpacing: "-0.012em",
                maxWidth: "590px",
              }}
            >
              {aboutCopy.lead}
            </motion.p>

            <motion.p
              {...p1Enter}
              viewport={revealViewport}
              style={{
                margin: "0 0 1.25rem",
                fontSize: "0.9375rem",
                color: "var(--text-secondary)",
                lineHeight: 1.8,
                maxWidth: "550px",
              }}
            >
              {aboutCopy.paragraphs[0]}
            </motion.p>

            <motion.p
              {...p2Enter}
              viewport={revealViewport}
              style={{
                margin: 0,
                fontSize: "0.9375rem",
                color: "var(--text-muted)",
                lineHeight: 1.8,
                maxWidth: "550px",
              }}
            >
              {aboutCopy.paragraphs[1]}
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}
