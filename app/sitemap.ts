import { cacheLife } from "next/cache";
import type { MetadataRoute } from "next";
import { allProjects, siteConfig } from "@/content/portfolio";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("max");
  const now = new Date();
  const baseRoutes: MetadataRoute.Sitemap = [
    {
      url: `${siteConfig.siteUrl}/`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: `${siteConfig.siteUrl}/resume`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.85,
    },
  ];

  const projectRoutes: MetadataRoute.Sitemap = allProjects.map((project) => ({
    url: `${siteConfig.siteUrl}${project.caseStudyPath}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: project.featured ? 0.9 : 0.75,
  }));

  return [...baseRoutes, ...projectRoutes];
}
