import Link from "next/link";
import { skillCategories } from "@/content/portfolio";
import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";

export function Skills() {
  return (
    <section id="skills" className="section" aria-labelledby="skills-heading">
      <div className="container">
        <div className="mb-10">
          <span className="section-kicker">Technical Capabilities</span>
          <h2 id="skills-heading" className="section-heading">
            Core Stack &amp; Demonstrated Skills
          </h2>
          <p className="section-lead">
            Organised by domain rather than arbitrary proficiency bars. Linked items jump directly
            to the project case study where each technology is applied.
          </p>
        </div>

        <ResponsiveGrid
          id="skills-grid"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {skillCategories.map((category) => (
            <ResponsiveItem
              key={category.id}
              className="panel p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <h3 className="m-0 text-base font-semibold text-[var(--text-primary)]">
                  {category.title}
                </h3>
                <p className="m-0 mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                  {category.description}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {category.items.map((skill) =>
                  skill.projectSlug ? (
                    <Link
                      key={skill.name}
                      href={`/projects/${skill.projectSlug}`}
                      className="tech-tag"
                      title={`See ${skill.name} applied in case study`}
                    >
                      {skill.name}
                    </Link>
                  ) : (
                    <span key={skill.name} className="tech-tag">
                      {skill.name}
                    </span>
                  )
                )}
              </div>
            </ResponsiveItem>
          ))}
        </ResponsiveGrid>
      </div>
    </section>
  );
}
