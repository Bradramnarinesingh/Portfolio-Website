import { ReportLink } from "@/components/ReportMotion";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { siteConfig, type ProjectSummary } from "@/content/portfolio";

interface CaseStudyShellProps {
  project: ProjectSummary;
  children: React.ReactNode;
}

export function CaseStudyShell({ project, children }: CaseStudyShellProps) {
  const creativeWorkJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.shortDescription,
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
      <main
        id="main-content"
        style={{
          paddingTop: "calc(var(--nav-total) + 2.75rem)",
          paddingBottom: "6rem",
        }}
      >
        <div className="section-inner">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <ReportLink
              href="/#work"
              className="link-arrow"
              style={{
                fontFamily: "var(--font-geist-mono), monospace",
                fontSize: "0.75rem",
                letterSpacing: "0.04em",
              }}
            >
              <span aria-hidden="true">←</span> Selected Work
            </ReportLink>

            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost btn--sm"
              >
                Repository <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>

          <header className="pb-9">
            <h1
              style={{
                margin: 0,
                fontSize: "clamp(2rem, 4.5vw, 3.25rem)",
                fontWeight: 600,
                letterSpacing: "-0.035em",
                lineHeight: 1.08,
                color: "var(--text-primary)",
              }}
            >
              {project.title}
            </h1>
            <p
              style={{
                margin: "1rem 0 0",
                maxWidth: "60ch",
                fontSize: "clamp(0.95rem, 1.6vw, 1.0625rem)",
                lineHeight: 1.68,
                color: "var(--text-secondary)",
              }}
            >
              {project.subtitle}
            </p>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span key={tech} className="tag">
                  {tech}
                </span>
              ))}
            </div>

            <div className="hairline-divider mt-9" />
          </header>

          <div className="space-y-12">{children}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
