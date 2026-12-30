import type { Metadata } from "next";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { PrintButton } from "@/components/PrintButton";
import {
  allProjects,
  education,
  experienceList,
  siteConfig,
  skillCategories,
} from "@/content/portfolio";
import { ArrowLeftIcon, DownloadIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Resume",
  description:
    "Resume of Brad Ramnarinesingh — Software Developer and University of Toronto Computer Science student (Expected Spring 2027).",
  alternates: { canonical: "/resume" },
};

export default function ResumePage() {
  return (
    <>
      <Navigation />
      <main id="main-content" className="container py-10 sm:py-14">
        <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/" className="btn btn--ghost btn--sm">
            <ArrowLeftIcon />
            Back to portfolio
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <PrintButton />
            <a
              href={siteConfig.links.resumePdf}
              download
              className="btn btn--primary btn--sm"
            >
              <DownloadIcon />
              Download PDF
            </a>
          </div>
        </div>

        <article className="panel print-sheet p-6 sm:p-10 max-w-4xl mx-auto space-y-7">
          <header className="pb-5 border-b border-[var(--border)]">
            <h1 className="m-0 text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              {siteConfig.name}
            </h1>
            <p className="m-0 mt-1 text-sm font-medium text-[var(--accent)]">
              {siteConfig.role} · {siteConfig.university} ({siteConfig.expectedGraduation})
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)] font-mono">
              <span>{siteConfig.location}</span>
              <a href={`mailto:${siteConfig.email}`} className="no-underline hover:underline">
                {siteConfig.email}
              </a>
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline hover:underline"
              >
                github.com/Bradramnarinesingh
              </a>
              <a
                href={siteConfig.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline hover:underline"
              >
                linkedin.com/in/brad-ramnarinesingh
              </a>
            </div>
          </header>

          <section aria-labelledby="resume-edu">
            <h2
              id="resume-edu"
              className="m-0 mb-3 font-mono text-xs uppercase tracking-wider text-[var(--accent)]"
            >
              Education
            </h2>
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
              <p className="m-0 text-sm font-semibold text-[var(--text-primary)]">
                {education.institution} — {education.degree}
              </p>
              <p className="m-0 font-mono text-xs text-[var(--text-muted)]">
                {education.expectedGraduation}
              </p>
            </div>
            <p className="m-0 mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Coursework: {education.coursework.join(", ")}.
            </p>
          </section>

          <section aria-labelledby="resume-exp" className="pt-5 border-t border-[var(--border)]">
            <h2
              id="resume-exp"
              className="m-0 mb-4 font-mono text-xs uppercase tracking-wider text-[var(--accent)]"
            >
              Experience
            </h2>
            <div className="space-y-5">
              {experienceList.map((item) => (
                <div key={item.company}>
                  <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
                    <p className="m-0 text-sm font-semibold text-[var(--text-primary)]">
                      {item.company} —{" "}
                      <span className="font-normal text-[var(--text-secondary)]">{item.role}</span>
                    </p>
                    <p className="m-0 font-mono text-xs text-[var(--text-muted)]">
                      {item.period} · {item.location}
                    </p>
                  </div>
                  <ul className="m-0 mt-2 pl-5 space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="resume-projects" className="pt-5 border-t border-[var(--border)]">
            <h2
              id="resume-projects"
              className="m-0 mb-4 font-mono text-xs uppercase tracking-wider text-[var(--accent)]"
            >
              Selected Projects
            </h2>
            <div className="space-y-4">
              {allProjects.map((project) => (
                <div key={project.slug}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={project.caseStudyPath}
                      className="text-sm font-semibold text-[var(--text-primary)] no-underline hover:text-[var(--accent-strong)]"
                    >
                      {project.title}
                    </Link>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {project.stack.slice(0, 5).join(" · ")}
                    </span>
                  </div>
                  <ul className="m-0 mt-1.5 pl-5 space-y-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {project.verifiedResults.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section aria-labelledby="resume-skills" className="pt-5 border-t border-[var(--border)]">
            <h2
              id="resume-skills"
              className="m-0 mb-3 font-mono text-xs uppercase tracking-wider text-[var(--accent)]"
            >
              Technical Skills
            </h2>
            <dl className="m-0 space-y-1.5 text-xs">
              {skillCategories.map((cat) => (
                <div key={cat.id} className="flex flex-col sm:flex-row sm:gap-2">
                  <dt className="font-semibold text-[var(--text-primary)] shrink-0">
                    {cat.title}:
                  </dt>
                  <dd className="m-0 text-[var(--text-secondary)]">
                    {cat.items.map((item) => item.name).join(", ")}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
