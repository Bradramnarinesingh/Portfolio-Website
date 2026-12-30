import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ArrowLeftIcon, ArrowUpRightIcon } from "@/components/Icons";
import { siteConfig, type ProjectSummary } from "@/content/portfolio";

interface CaseStudyShellProps {
  project: ProjectSummary;
  originNote: string;
  children: React.ReactNode;
}

export function CaseStudyShell({ project, originNote, children }: CaseStudyShellProps) {
  const creativeWorkJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.problemStatement,
    url: `${siteConfig.siteUrl}${project.caseStudyPath}`,
    author: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.siteUrl,
    },
    keywords: project.stack.join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creativeWorkJsonLd) }}
      />
      <Navigation />
      <main id="main-content" className="py-10 sm:py-14">
        <div className="container">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <Link href="/#work" className="btn btn--ghost btn--sm">
              <ArrowLeftIcon />
              All selected work
            </Link>
            <div className="flex flex-wrap items-center gap-2.5">
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--secondary btn--sm"
                >
                  GitHub Repository
                  <ArrowUpRightIcon />
                </a>
              )}
              <Link href={siteConfig.links.resumePage} className="btn btn--ghost btn--sm">
                Resume
              </Link>
            </div>
          </div>

          <header className="pb-8 border-b border-[var(--border)]">
            <p className="m-0 font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
              Case Study {project.index} · {project.category}
            </p>
            <h1 className="m-0 mt-3 text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-[-0.03em] leading-[1.12] text-[var(--text-primary)]">
              {project.title}
            </h1>
            <p className="m-0 mt-3 max-w-3xl text-base sm:text-lg leading-relaxed text-[var(--text-secondary)]">
              {project.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span key={tech} className="tech-tag">
                  {tech}
                </span>
              ))}
            </div>

            <div className="mt-6 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="font-mono uppercase tracking-wider text-[var(--text-primary)] mr-2">
                Scope &amp; Provenance:
              </strong>
              {originNote}
            </div>
          </header>

          <div className="mt-10 space-y-12">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
