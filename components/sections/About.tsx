"use client";

import { motion } from "framer-motion";
import { aboutCopy } from "@/content/portfolio";
import { useMobileLayout } from "@/lib/useMobileLayout";
import { DURATION, revealViewport, viewportFade } from "@/lib/motion";
import { useSectionHighlight } from "@/lib/sectionHighlight";
import { RevealSweep } from "@/components/RevealSweep";
import { SectionDestinationHighlight } from "@/components/SectionDestinationHighlight";

export function About() {
  const isMobile = useMobileLayout();
  const { active, pulseKey } = useSectionHighlight("about");
  const labelEnter = viewportFade(isMobile, { y: 16, duration: DURATION.reveal, blur: 8 });
  const leadEnter = viewportFade(isMobile, {
    y: 20,
    duration: DURATION.reveal + 0.06,
    delay: 0.05,
    blur: 10,
    blurDuration: DURATION.blur,
  });
  const p1Enter = viewportFade(isMobile, { y: 18, duration: DURATION.reveal, delay: 0.1, blur: 8 });
  const p2Enter = viewportFade(isMobile, { y: 18, duration: DURATION.reveal, delay: 0.15, blur: 8 });

  return (
    <section
      id="about"
      aria-labelledby="about-label"
      className="home-section home-section--divided"
      data-highlighted={String(active)}
    >
      <div className="section-inner home-section__divided-inner" style={{ position: "relative" }}>

        <div className="editorial-split">
          <motion.div {...labelEnter} viewport={revealViewport}>
            <span
              id="about-label"
              className="section-label"
              data-highlighted={String(active)}
              style={{ position: "relative" }}
            >
              About
              <span className="label-sweep"><RevealSweep delay={0.3} /></span>
              <SectionDestinationHighlight active={active} pulseKey={pulseKey} />
            </span>
          </motion.div>

          <div>
            <motion.p
              {...leadEnter}
              viewport={revealViewport}
              style={{
                margin: "0 0 1.45rem",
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
                margin: "0 0 1.15rem",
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
