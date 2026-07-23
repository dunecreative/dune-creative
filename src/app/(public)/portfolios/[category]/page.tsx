import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import HeaderWrapper from "@/components/HeaderWrapper";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_CONTENT,
  getSectionContent,
  type PortfoliosSettingsContent,
} from "@/lib/page-content";

export const revalidate = 3600;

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

  const projects = await prisma.portfolioProject.findMany({
    where: {
      categoryId: activeCategory.id,
      isPublic: true,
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

        {projects.length === 0 ? (
          <p className="text-zinc-500 text-center py-20">{settings.emptyCategoryMessage}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
            {projects.map((project) => (
              <Link key={project.id} href={`/portfolios/${categorySlug}/${project.slug}`}>
                <div className="group relative aspect-[3/4] bg-zinc-900 overflow-hidden rounded-xl border border-white/5 cursor-pointer">
                  {project.coverUrl ? (
                    <Image
                      src={project.coverUrl}
                      alt={project.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 gap-2">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />
                  
                  <div className="absolute inset-0 flex flex-col justify-end p-6 z-10 transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
                    <h3 className="text-white text-xl md:text-2xl font-editorial tracking-widest uppercase mb-2 group-hover:text-gold transition-colors duration-300">
                      {project.name}
                    </h3>
                    <div className="w-8 h-[1px] bg-gold mb-3 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />
                    <span className="text-zinc-300 text-[10px] tracking-[0.2em] uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center gap-2">
                      View Project
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
