import type { MetadataRoute } from "next";
import { getPublishedProjectSlugs, getSiteSettings } from "@/lib/portfolio-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, slugs] = await Promise.all([
    getSiteSettings(),
    getPublishedProjectSlugs(),
  ]);
  const baseUrl = (settings.canonicalBaseUrl || "https://balzz.dev").replace(
    /\/+$/,
    ""
  );

  const projectUrls = slugs.map((slug) => ({
    url: `${baseUrl}/projects/${slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...projectUrls,
  ];
}
