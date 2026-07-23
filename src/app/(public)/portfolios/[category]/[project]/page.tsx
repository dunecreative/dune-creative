import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeaderWrapper from "@/components/HeaderWrapper";
import { prisma } from "@/lib/prisma";
import PortfolioLightbox from "@/components/PortfolioLightbox";

export const revalidate = 3600;

export async function generateStaticParams() {
  const projects = await prisma.portfolioProject.findMany({
    select: { slug: true, category: { select: { slug: true } } },
  });
  return projects.map((p) => ({ category: p.category.slug, project: p.slug }));
}

export default async function PortfolioProjectPage({
  params,
}: {
  params: Promise<{ category: string; project: string }>;
}) {
  const { category: categorySlug, project: projectSlug } = await params;

  const project = await prisma.portfolioProject.findUnique({
    where: { slug: projectSlug },
    include: {
      category: true,
      mediaItems: {
        where: { isPublic: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!project || project.category.slug !== categorySlug || !project.isPublic) {
    notFound();
  }

  return (
    <main className="relative min-h-screen bg-black select-none pt-[120px]">
      <HeaderWrapper />

      <div className="w-full border-b border-white/10 mb-8">
        <div className="max-w-[1920px] mx-auto px-6 md:px-10 py-6 flex items-center gap-4 text-xs md:text-sm font-bold tracking-[0.2em] uppercase text-zinc-600">
          <Link href="/portfolios" className="hover:text-white transition-colors duration-300">
            Portfolios
          </Link>
          <span>/</span>
          <Link
            href={`/portfolios/${project.category.slug}`}
            className="hover:text-white transition-colors duration-300"
          >
            {project.category.name}
          </Link>
          <span>/</span>
          <span className="text-gold">{project.name}</span>
        </div>
      </div>

      <div className="px-6 md:px-10 pb-20 max-w-[1920px] mx-auto">
        <h1 className="font-editorial text-3xl md:text-5xl text-white tracking-widest uppercase mb-12">
          {project.name}
        </h1>

        <PortfolioLightbox mediaItems={project.mediaItems} />
      </div>
    </main>
  );
}
