import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CONTENT,
  getSectionContent,
  type PortfoliosSettingsContent,
} from "@/lib/page-content";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const categories = await prisma.portfolioCategory.findMany({
    select: { slug: true },
  });
  return categories.map((c) => ({ category: c.slug }));
}

export default async function PortfolioCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categorySlug } = await params;

  const [categories, activeCategory] = await Promise.all([
    prisma.portfolioCategory.findMany({ orderBy: { name: "asc" } }),
    prisma.portfolioCategory.findUnique({ where: { slug: categorySlug } }),
  ]);

  if (!activeCategory) {
    notFound();
  }

  const settings = await getSectionContent<PortfoliosSettingsContent>(
    "portfolios",
    "settings",
    DEFAULT_CONTENT.portfolios.settings
  );

  const mediaItems = await prisma.mediaItem.findMany({
    where: {
      isPublic: true,
      galleryId: null,
      portfolioCategoryId: activeCategory.id,
    },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <main className="relative min-h-screen bg-black select-none pt-[120px]">
      <HeaderWrapper />

      <div className="w-full border-b border-white/10 mb-12">
        <div className="max-w-[1920px] mx-auto px-6 md:px-10 py-6 flex flex-wrap gap-x-8 gap-y-4">
          {categories.map((sub) => {
            const isActive = sub.slug === categorySlug;
            return (
              <Link
                key={sub.slug}
                href={`/portfolios/${sub.slug}`}
                className={`text-xs md:text-sm font-bold tracking-[0.2em] uppercase transition-colors duration-300 ${
                  isActive ? "text-white" : "text-zinc-600 hover:text-zinc-300"
                }`}
              >
                {sub.name}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="px-6 md:px-10 pb-20 max-w-[1920px] mx-auto">
        <h1 className="font-editorial text-4xl md:text-5xl lg:text-6xl text-white tracking-widest uppercase mb-12 text-center md:text-left">
          {activeCategory.name}
        </h1>

        {mediaItems.length === 0 ? (
          <p className="text-zinc-500 text-center py-20">{settings.emptyCategoryMessage}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {mediaItems.map((item) => {
              const previewUrl = item.thumbnailUrl || item.url;
              return (
                <div
                  key={item.id}
                  className="relative aspect-[3/4] bg-zinc-900 overflow-hidden group border border-white/5"
                >
                  {item.type === "IMAGE" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={previewUrl}
                      alt={`${activeCategory.name} portfolio item`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover"
                      muted
                      loop
                      playsInline
                    />
                  )}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
