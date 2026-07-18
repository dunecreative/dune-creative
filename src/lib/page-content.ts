import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CONTENT,
  type PageKey,
} from "@/lib/page-content-defaults";

export type {
  SeoContent,
  HomeHeroContent,
  AboutBioContent,
  ServicePackage,
  ServiceAddon,
  ServicesIntroContent,
  ServicesPackagesContent,
  ServicesAddonsContent,
  ServicesCtaContent,
  NavChild,
  NavLink,
  HeaderContent,
  SocialPlatform,
  SocialLink,
  SocialLinksContent,
  ContactInfoContent,
  ContactFormContent,
  PortfoliosIntroContent,
  PortfoliosSettingsContent,
  BackgroundImage,
  HomeBackgroundContent,
  AboutMediaContent,
  MotionGridItem,
  MotionGridContent,
  FooterContent,
  MotionIntroContent,
  SiteSettingsContent,
  PageKey,
} from "@/lib/page-content-defaults";

export { DEFAULT_CONTENT };

export async function getPageSections<T extends PageKey>(
  pageKey: T
): Promise<Record<string, unknown>> {
  const rows = await prisma.pageContent.findMany({ where: { pageKey } });
  const stored: Record<string, unknown> = {};
  for (const row of rows) {
    stored[row.sectionKey] = row.content;
  }

  const defaults = DEFAULT_CONTENT[pageKey] as Record<string, unknown>;
  const merged: Record<string, unknown> = { ...defaults };

  for (const [sectionKey, value] of Object.entries(stored)) {
    const defaultSection = defaults[sectionKey];
    if (
      defaultSection &&
      typeof defaultSection === "object" &&
      typeof value === "object" &&
      value !== null
    ) {
      merged[sectionKey] = { ...defaultSection, ...value };
    } else {
      merged[sectionKey] = value;
    }
  }

  return merged;
}

export async function getSectionContent<T>(
  pageKey: PageKey,
  sectionKey: string,
  fallback: T
): Promise<T> {
  const row = await prisma.pageContent.findUnique({
    where: { pageKey_sectionKey: { pageKey, sectionKey } },
  });

  if (!row?.content || typeof row.content !== "object") {
    return fallback;
  }

  return { ...fallback, ...(row.content as object) } as T;
}

export async function getAllPageContent(): Promise<
  Record<string, Record<string, unknown>>
> {
  const rows = await prisma.pageContent.findMany();
  const result: Record<string, Record<string, unknown>> = {};

  for (const pageKey of Object.keys(DEFAULT_CONTENT) as PageKey[]) {
    result[pageKey] = { ...DEFAULT_CONTENT[pageKey] };
  }

  for (const row of rows) {
    if (!result[row.pageKey]) result[row.pageKey] = {};
    const defaults = (DEFAULT_CONTENT as Record<string, Record<string, unknown>>)[
      row.pageKey
    ]?.[row.sectionKey];
    const stored = row.content as Record<string, unknown>;

    result[row.pageKey][row.sectionKey] =
      defaults && typeof defaults === "object"
        ? { ...defaults, ...stored }
        : stored;
  }

  return result;
}
