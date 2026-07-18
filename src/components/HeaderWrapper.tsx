import Header from "@/components/Header";
import { getSectionContent } from "@/lib/page-content";
import {
  DEFAULT_CONTENT,
  type HeaderContent,
  type SocialLinksContent,
  type SiteSettingsContent,
} from "@/lib/page-content-defaults";
import { prisma } from "@/lib/prisma";

export default async function HeaderWrapper() {
  const [categories, header, social, settings] = await Promise.all([
    prisma.portfolioCategory.findMany({
      orderBy: { name: "asc" },
      select: { name: true, slug: true },
    }),
    getSectionContent<HeaderContent>("site", "header", DEFAULT_CONTENT.site.header),
    getSectionContent<SocialLinksContent>("site", "social", DEFAULT_CONTENT.site.social),
    getSectionContent<SiteSettingsContent>("site", "settings", DEFAULT_CONTENT.site.settings),
  ]);

  return <Header categories={categories} header={header} social={social} settings={settings} />;
}
