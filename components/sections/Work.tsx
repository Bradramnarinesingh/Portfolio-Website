import Link from "next/link";
import { featuredProjects, secondaryProjects, type ProjectSummary } from "@/content/portfolio";
import { ProjectVisualPreview } from "@/components/ProjectPreviews";
import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";
import { ArrowRightIcon, ArrowUpRightIcon } from "@/components/Icons";

function FeaturedProjectCard({ project }: { project: ProjectSummary }) {
  return (
    <ResponsiveItem className="panel panel--interactive p-6 sm:p-8">
      <article>
        <ResponsiveGrid
          id={`project-card-${project.slug}`}
          className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start"
        >
          <ResponsiveItem className="lg:col-span-7 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-[var(--text-muted)]">
                <span className="text-[var(--accent)]">{project.index}</span>
                <span>/</span>
                <span>{project.category}</span>
              </div>
              <h3 className="mt-2 mb-1 text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                <Link
                  href={project.caseStudyPath}
                  className="no-underline hover:text-[var(--accent-strong)] transition-colors"
                >
                  {project.title}
                </Link>
              </h3>
              <p className="m-0 text-sm text-[var(--text-muted)]">{project.subtitle}</p>
            </div>

            <div className="space-y-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              <p className="m-0">
                <strong className="font-medium text-[var(--text-primary)]">Problem: </strong>
                {project.problemStatement}
              </p>
              <p className="m-0">
                <strong className="font-medium text-[var(--text-primary)]">Contribution: </strong>
                {project.contribution}
              </p>
            </div>

            <div>
              <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Verified Outcomes &amp; Key Decisions
              </p>
              <ul className="m-0 pl-4 space-y-1.5 text-sm text-[var(--text-secondary)]">
                {project.verifiedResults.map((result) => (
                  <li key={result}>{result}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {project.stack.map((tech) => (
                <span key={tech} className="tech-tag">
                  {tech}
                </span>
              ))}
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link href={project.caseStudyPath} className="btn btn--primary btn--sm">
                Read Case Study
                <ArrowRightIcon />
              </Link>
              {project.liveDemoHref && project.liveDemoLabel && (
                <Link href={project.liveDemoHref} className="btn btn--accent btn--sm">
                  {project.liveDemoLabel}
                </Link>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--ghost btn--sm"
                >
                  GitHub Source
                  <ArrowUpRightIcon />
                </a>
              )}
            </div>
          </ResponsiveItem>

          <ResponsiveItem className="lg:col-span-5 space-y-4">
            <ProjectVisualPreview slug={project.slug} />
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
              <p className="m-0 mb-2 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Engineering Highlights
              </p>
              <ul className="m-0 pl-4 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {project.engineeringDecisions.slice(0, 2).map((decision) => (
                  <li key={decision}>{decision}</li>
                ))}
              </ul>
            </div>
          </ResponsiveItem>
        </ResponsiveGrid>
      </article>
    </ResponsiveItem>
  );
}

export function Work() {
  return (
    <section id="work" className="section" aria-labelledby="work-heading">
      <div className="container">
        <div className="mb-10">
          <span className="section-kicker">Selected Work</span>
          <h2 id="work-heading" className="section-heading">
            Featured Engineering Projects
          </h2>
          <p className="section-lead">
            End-to-end systems spanning geospatial SQL analytics, retail data validation, and
            applied machine learning. Every case study documents verified results, architecture,
            and known limitations.
          </p>
        </div>

        <ResponsiveGrid id="featured-projects-list" className="space-y-6">
          {featuredProjects.map((project) => (
            <FeaturedProjectCard key={project.slug} project={project} />
          ))}
        </ResponsiveGrid>

        {/* Secondary project section */}
        <div className="mt-12 pt-10 border-t border-[var(--border)]">
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="section-kicker">Additional Work</span>
              <h3 className="mt-2 mb-0 text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                Data Analysis &amp; Regression Study
              </h3>
            </div>
          </div>

          <ResponsiveGrid id="secondary-projects-list" className="grid grid-cols-1 gap-6">
            {secondaryProjects.map((project) => (
              <ResponsiveItem key={project.slug} className="panel panel--interactive p-6">
                <article>
                  <ResponsiveGrid
                    id={`secondary-card-${project.slug}`}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                  >
                    <ResponsiveItem className="lg:col-span-7 space-y-3">
                      <div className="font-mono text-xs text-[var(--text-muted)]">
                        {project.index} / {project.category}
                      </div>
                      <h4 className="m-0 text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                        <Link
                          href={project.caseStudyPath}
                          className="no-underline hover:text-[var(--accent-strong)] transition-colors"
                        >
                          {project.title}
                        </Link>
                      </h4>
                      <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {project.problemStatement}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {project.stack.map((tech) => (
                          <span key={tech} className="tech-tag">
                            {tech}
                          </span>
                        ))}
                      </div>
                      <div className="pt-2 flex flex-wrap gap-3">
                        <Link href={project.caseStudyPath} className="btn btn--secondary btn--sm">
                          Read Case Study &amp; Audit
                          <ArrowRightIcon />
                        </Link>
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn--ghost btn--sm"
                          >
                            GitHub Source
                            <ArrowUpRightIcon />
                          </a>
                        )}
                      </div>
                    </ResponsiveItem>
                    <ResponsiveItem className="lg:col-span-5">
                      <ProjectVisualPreview slug={project.slug} />
                    </ResponsiveItem>
                  </ResponsiveGrid>
                </article>
              </ResponsiveItem>
            ))}
          </ResponsiveGrid>
        </div>
      </div>
    </section>
  );
}
