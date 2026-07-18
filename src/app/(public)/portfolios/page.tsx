import type { Metadata } from "next";
import React from "react";
import HeaderWrapper from "@/components/HeaderWrapper";
import CategoryGrid from "@/components/CategoryGrid";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CONTENT,
  getSectionContent,
  type PortfoliosIntroContent,
  type SeoContent,
} from "@/lib/page-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSectionContent<SeoContent>(
    "portfolios",
    "seo",
    DEFAULT_CONTENT.portfolios.seo
  );
  return { title: seo.title, description: seo.description };
}

export default async function PortfoliosPage() {
  const [categories, intro] = await Promise.all([
    prisma.portfolioCategory.findMany({ 
      orderBy: { name: "asc" },
      include: {
        mediaItems: {
          where: { isPublic: true, galleryId: null },
          orderBy: { sortOrder: "asc" },
          take: 1,
          select: { url: true, thumbnailUrl: true, type: true }
        }
      }
    }),
    getSectionContent<PortfoliosIntroContent>(
      "portfolios",
      "intro",
      DEFAULT_CONTENT.portfolios.intro
    ),
  ]);

  return (
    <main className="relative min-h-screen bg-black select-none">
      <HeaderWrapper />
      <div className="pt-[100px]">
        <CategoryGrid
          categories={categories}
          intro={intro}
        />
      </div>
    </main>
  );
}
