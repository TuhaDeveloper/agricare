import type { MetadataRoute } from "next";
import { getProducts, getPublishedGuides } from "@/lib/api";
import { getSiteUrl } from "@/lib/seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const [{ items: products }, { items: guides }] = await Promise.all([
    getProducts(),
    getPublishedGuides(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { path: "", freq: "daily" as const, priority: 1.0 },
    { path: "/shop", freq: "daily" as const, priority: 0.9 },
    { path: "/categories", freq: "weekly" as const, priority: 0.85 },
    { path: "/guides", freq: "weekly" as const, priority: 0.85 },
    { path: "/updates", freq: "weekly" as const, priority: 0.75 },
    { path: "/support", freq: "monthly" as const, priority: 0.6 },
    { path: "/track-order", freq: "monthly" as const, priority: 0.5 },
    { path: "/privacy", freq: "yearly" as const, priority: 0.3 },
  ].map(({ path, freq, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: freq,
    priority,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${baseUrl}/shop/${product.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const guideRoutes: MetadataRoute.Sitemap = guides.map((guide) => ({
    url: `${baseUrl}/guides/${guide.slug}`,
    lastModified: guide.publishedAt ? new Date(guide.publishedAt) : now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  return [...staticRoutes, ...productRoutes, ...guideRoutes];
}
