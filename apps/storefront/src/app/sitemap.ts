import type { MetadataRoute } from "next";
import { apiFetch, SITE_URL } from "@/lib/api";
import { ENERGY_SOLUTIONS } from "@/data/solutions";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const solutionRoutes: MetadataRoute.Sitemap = ENERGY_SOLUTIONS.map((s) => ({
    url: `${SITE_URL}/solutions/${s.slug}`,
    changeFrequency: "weekly",
    priority: 0.9,
  }));

  const baseRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/projects`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/faqs`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/compare`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/quotation`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.8 },
    ...solutionRoutes,
  ];

  try {
    const data = await apiFetch<{
      products: Array<{ slug: string; updated_at: string }>;
      categories: Array<{ slug: string; updated_at: string }>;
      posts: Array<{ slug: string; updated_at: string }>;
      projects?: Array<{ slug: string; updated_at: string }>;
    }>("/sitemap-data", { revalidate: 300 });

    const productRoutes = (data.products || []).map((p) => ({
      url: `${SITE_URL}/product/${p.slug}`,
      lastModified: new Date(p.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    }));

    const catRoutes = (data.categories || []).map((c) => ({
      url: `${SITE_URL}/shop?category=${c.slug}`,
      lastModified: new Date(c.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.75,
    }));

    const blogRoutes = (data.posts || []).map((b) => ({
      url: `${SITE_URL}/blog/${b.slug}`,
      lastModified: new Date(b.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }));

    const projectRoutes = (data.projects || []).map((pr) => ({
      url: `${SITE_URL}/projects/${pr.slug}`,
      lastModified: new Date(pr.updated_at),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));

    return [...baseRoutes, ...productRoutes, ...catRoutes, ...blogRoutes, ...projectRoutes];
  } catch {
    return baseRoutes;
  }
}
