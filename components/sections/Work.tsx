"use client";

import { useCallback, useRef } from "react";
import { ProjectFigure } from "@/components/ProjectFigure";
import { ReportLink } from "@/components/ReportMotion";
import { motion } from "framer-motion";
import {
  allProjects,
  type ProjectSummary,
} from "@/content/portfolio";
import { useMobileLayout } from "@/lib/useMobileLayout";
import {
  DURATION,
  FLUID_LAYOUT_TRANSITION,
  SPRING_CARD,
  revealViewport,
  viewportFade,
} from "@/lib/motion";
import { useSectionHighlight } from "@/lib/sectionHighlight";
import { RevealSweep } from "@/components/RevealSweep";
import { SectionDestinationHighlight } from "@/components/SectionDestinationHighlight";
import { ResponsiveGrid } from "@/components/ResponsiveMotion";

function ProjectCard({
  project,
  index,
  isMobile,
}: {
  project: ProjectSummary;
  index: number;
  isMobile: boolean;
}) {
  const enter = viewportFade(isMobile, {
    y: 24,
    duration: DURATION.reveal + 0.06,
    delay: index * 0.07,
    blur: 10,
    blurDuration: DURATION.blur,
  });

  const cardRef = useRef<HTMLAnchorElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  const onMove = useCallback((e: React.MouseEvent) => {
    const card = cardRef.current;
    const glow = glowRef.current;
    if (!card || !glow) return;
    const rect = card.getBoundingClientRect();
    glow.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    glow.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <motion.div
      layout="position"
      {...enter}
      transition={{ ...enter.transition, ...FLUID_LAYOUT_TRANSITION }}
      viewport={revealViewport}
      whileTap={{ scale: 0.986 }}
      whileHover={{ y: -4, scale: 1.012, transition: SPRING_CARD }}
      style={{ height: "100%" }}
    >
      <ReportLink
        ref={cardRef}
        href={project.caseStudyPath}
        className="card group work-card"
        onMouseMove={onMove}
        style={{
          padding: "1.5rem",
          textDecoration: "none",
          height: "100%",
        }}
      >
        {/* Cursor-reactive lighting */}
        <div ref={glowRef} className="card-glow" aria-hidden="true" />

        {/* Subtle project accent hairline */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "1px",
            background: `linear-gradient(to right, transparent, ${project.accent}, transparent)`,
          }}
        />

        <ProjectFigure slug={project.slug} />

        {/* Title + arrow row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "1rem",
            marginBottom: "0.9rem",
            position: "relative",
            zIndex: 1,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: "clamp(1.125rem, 2vw, 1.3rem)",
              fontWeight: 600,
              color: "var(--text-primary)",
              lineHeight: 1.28,
              letterSpacing: "-0.02em",
            }}
          >
            {project.title}
          </h2>
          <span
            aria-hidden="true"
            className="shrink-0 text-sm text-[var(--text-muted)] transition-all duration-150 group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </div>

        {/* Concise description (< 35 words) */}
        <p
          style={{
            margin: "0 0 1.75rem",
            fontSize: "0.84375rem",
            color: "var(--text-secondary)",
            lineHeight: 1.72,
            position: "relative",
            zIndex: 1,
          }}
        >
          {project.shortDescription}
        </p>

        {/* Restrained technology tags */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.375rem",
            marginTop: "auto",
            position: "relative",
            zIndex: 1,
          }}
        >
          {project.cardTech.map((tech) => (
            <span key={tech} className="tag">
              {tech}
            </span>
          ))}
        </div>
      </ReportLink>
    </motion.div>
  );
}

export function Work() {
  const isMobile = useMobileLayout();
  const { active, pulseKey } = useSectionHighlight("work");
  const headingEnter = viewportFade(isMobile, { y: 18, duration: DURATION.reveal, blur: 8 });
  return (
    <section
      id="work"
      aria-labelledby="work-label"
      className="home-section"
      data-highlighted={String(active)}
    >
      <div className="section-inner" style={{ position: "relative" }}>

        {/* Minimalist section label with light sweep */}
        <motion.div
          {...headingEnter}
          viewport={revealViewport}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1.25rem",
            marginBottom: "2.75rem",
          }}
        >
          <span
            id="work-label"
            className="section-label"
            data-highlighted={String(active)}
            style={{ position: "relative" }}
          >
            Selected Work
            <span className="label-sweep"><RevealSweep delay={0.3} /></span>
            <SectionDestinationHighlight active={active} pulseKey={pulseKey} />
          </span>
          <div className="hairline-divider" style={{ flex: 1 }} />
        </motion.div>

        {/* Compact responsive project-card grid with smooth FLIP column transitions */}
        <ResponsiveGrid
          id="featured-projects-grid"
          className="featured-projects"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, max(310px, 40%)), 1fr))",
            gap: "1.125rem",
          }}
        >
          {allProjects.map((project, i) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={i}
              isMobile={isMobile}
            />
          ))}
        </ResponsiveGrid>
      </div>
    </section>
  );
}
