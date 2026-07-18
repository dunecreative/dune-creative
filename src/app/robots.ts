import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXTAUTH_URL ?? "https://dunecreative.com";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Never index private gallery pages, admin, or the gallery login flow
      disallow: ["/admin/", "/gallery/", "/gallery-access/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
