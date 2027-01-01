import { ReportContents } from "@/components/ReportTools";
import { CaseStudyActions } from "@/components/CaseStudyActions";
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
      <div
        style={{
          paddingTop: "calc(var(--nav-total) + 2.75rem)",
          paddingBottom: "6rem",
        }}
      >
        <div className="section-inner">
          <CaseStudyActions
            githubUrl={project.githubUrl}
            repositoryLabel={project.slug === "inventory-management" ? "Demo source" : "Repository"}
          />

          <header data-report={project.slug} className="pb-6">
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

            <ReportContents slug={project.slug} />
          </header>

          <div className="report-body space-y-8 sm:space-y-10">{children}</div>
        </div>
      </div>
    </>
  );
}
