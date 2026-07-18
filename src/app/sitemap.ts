import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

/**
 * Sitemap for public pages only.
 *
 * Private gallery URLs (/gallery/[id]) are intentionally excluded
 * because they are password-protected and should never be indexed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXTAUTH_URL ?? "https://dunecreative.com";

  // ── Static public pages ────────────────────────────────────────────────────
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/portfolios`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.6,
    },
  ];

  // ── Dynamic portfolio-category pages ──────────────────────────────────────
  let categoryRoutes: MetadataRoute.Sitemap = [];
  try {
    const categories = await prisma.portfolioCategory.findMany({
      select: { slug: true },
    });
    categoryRoutes = categories.map((cat) => ({
      url: `${baseUrl}/portfolios/${cat.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));
  } catch {
    // Sitemap must not crash at build time if the DB is unavailable.
    console.warn("[sitemap] Could not fetch portfolio categories from DB.");
  }

  return [...staticRoutes, ...categoryRoutes];
}
