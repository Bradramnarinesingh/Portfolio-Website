import { education, experienceList } from "@/content/portfolio";

export function Experience() {
  return (
    <section id="experience" className="section" aria-labelledby="experience-heading">
      <div className="container">
        <div className="mb-10">
          <span className="section-kicker">Experience &amp; Education</span>
          <h2 id="experience-heading" className="section-heading">
            Production Retail Systems &amp; Academic Foundation
          </h2>
          <p className="section-lead">
            Practical experience maintaining e-commerce storefronts, multi-location POS
            infrastructure, and supplier product datasets alongside Computer Science training at the
            University of Toronto.
          </p>
        </div>

        <div className="space-y-6">
          {experienceList.map((item) => (
            <article
              key={`${item.company}-${item.role}`}
              className="panel p-6 sm:p-8"
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 pb-4 border-b border-[var(--border)]">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="m-0 text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                      {item.company}
                    </h3>
                    {item.primary && (
                      <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-strong)] border border-[var(--border-accent)]">
                        Current Role
                      </span>
                    )}
                  </div>
                  <p className="m-0 mt-1 text-sm font-medium text-[var(--text-secondary)]">
                    {item.role} · {item.location}
                  </p>
                </div>
                <p className="m-0 font-mono text-xs text-[var(--text-muted)] shrink-0">
                  {item.period}
                </p>
              </div>

              <p className="mt-4 mb-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.summary}
              </p>

              <ul className="m-0 pl-5 space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.highlights.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {item.technologies.map((tech) => (
                  <span key={tech} className="tech-tag">
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}

          {/* Education */}
          <article className="panel p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 pb-4 border-b border-[var(--border)]">
              <div>
                <p className="m-0 font-mono text-[11px] uppercase tracking-wider text-[var(--accent)]">
                  Education
                </p>
                <h3 className="m-0 mt-1 text-lg sm:text-xl font-semibold text-[var(--text-primary)]">
                  {education.institution}
                </h3>
                <p className="m-0 mt-1 text-sm text-[var(--text-secondary)]">
                  {education.degree} · {education.location}
                </p>
              </div>
              <p className="m-0 font-mono text-xs text-[var(--text-muted)] shrink-0">
                {education.expectedGraduation}
              </p>
            </div>

            <div className="mt-4">
              <p className="m-0 mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                Relevant Coursework
              </p>
              <div className="flex flex-wrap gap-1.5">
                {education.coursework.map((course) => (
                  <span key={course} className="tech-tag">
                    {course}
                  </span>
                ))}
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
