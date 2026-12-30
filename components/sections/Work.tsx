"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  featuredProjects,
  secondaryProjects,
  type ProjectSummary,
} from "@/content/portfolio";
import { useMobileLayout } from "@/lib/useMobileLayout";
import { revealViewport, viewportFade } from "@/lib/viewportMotion";
import { RevealSweep } from "@/components/RevealSweep";
import { FLUID_LAYOUT_TRANSITION } from "@/components/MotionProvider";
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
    y: 26,
    duration: 0.7,
    delay: index * 0.08,
    blur: 12,
    blurDuration: 0.38,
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
      whileHover={{
        y: -4,
        scale: 1.012,
        transition: { type: "spring", stiffness: 340, damping: 28 },
      }}
      style={{ height: "100%" }}
    >
      <Link
        ref={cardRef}
        href={project.caseStudyPath}
        className="card group"
        onMouseMove={onMove}
        style={{
          display: "flex",
          flexDirection: "column",
          padding: "2rem",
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
            className="shrink-0 text-sm text-[var(--text-muted)] transition-all duration-200 group-hover:text-[var(--text-primary)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
      </Link>
    </motion.div>
  );
}

export function Work() {
  const isMobile = useMobileLayout();
  const headingEnter = viewportFade(isMobile, { y: 18, duration: 0.55, blur: 8 });
  const secondaryEnter = viewportFade(isMobile, { y: 16, duration: 0.55, delay: 0.14, blur: 6 });

  return (
    <section
      id="work"
      aria-labelledby="work-label"
      style={{ paddingTop: "7rem", paddingBottom: "7rem" }}
    >
      <div className="section-inner">
        {/* Minimalist section label with light sweep */}
        <motion.div
          {...headingEnter}
          viewport={revealViewport}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1.25rem",
            marginBottom: "3.25rem",
          }}
        >
          <span
            id="work-label"
            className="section-label"
            style={{ position: "relative", overflow: "hidden" }}
          >
            Selected Work
            <RevealSweep delay={0.3} />
          </span>
          <div className="hairline-divider" style={{ flex: 1 }} />
        </motion.div>

        {/* Compact responsive project-card grid with smooth FLIP column transitions */}
        <ResponsiveGrid
          id="featured-projects-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 310px), 1fr))",
            gap: "1.125rem",
          }}
        >
          {featuredProjects.map((project, i) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={i}
              isMobile={isMobile}
            />
          ))}
        </ResponsiveGrid>

        {/* Discreet secondary work row */}
        {secondaryProjects.length > 0 && (
          <motion.div
            {...secondaryEnter}
            viewport={revealViewport}
            style={{
              marginTop: "2.25rem",
              paddingTop: "1.75rem",
              borderTop: "1px solid var(--border)",
            }}
          >
            {secondaryProjects.map((project) => (
              <Link
                key={project.slug}
                href={project.caseStudyPath}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2 no-underline"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-sm font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-strong)] transition-colors">
                      {project.title}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {project.cardTech.join(" · ")}
                    </span>
                  </div>
                  <p className="m-0 mt-1 text-xs leading-relaxed text-[var(--text-muted)] max-w-2xl">
                    {project.shortDescription}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="shrink-0 font-mono text-xs text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors"
                >
                  Case study ↗
                </span>
              </Link>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
