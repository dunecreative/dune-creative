import React from "react";
import { prisma } from "@/lib/prisma";
import AdminPortfolioManager from "@/components/admin/AdminPortfolioManager";

export const dynamic = "force-dynamic";

export default async function AdminPortfoliosPage() {
  let s3Ok = true;
  let s3Error = "";

  if (!process.env.S3_ENDPOINT || !process.env.S3_BUCKET_NAME) {
    s3Ok = false;
    s3Error = "S3 Endpoint or Bucket Name not configured";
  }

  const [rawProjects, categories] = await Promise.all([
    prisma.portfolioProject.findMany({
      orderBy: { createdAt: "desc" }, // or sortOrder if you prefer
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { mediaItems: true } },
      },
    }),
    prisma.portfolioCategory.findMany({
      orderBy: { name: "asc" },
    }),
  ]);

  const projects = rawProjects.map((p) => ({
    ...p,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <div className="p-8 lg:p-12">
      <header className="mb-8 border-b border-white/10 pb-6">
        <h1 className="font-editorial text-4xl tracking-wide uppercase mb-2">
          Public Portfolios
        </h1>
        <p className="text-zinc-400 font-sans">
          Upload and manage media for the public portfolio. Mark items as{" "}
          <strong className="text-white">Public</strong> to display them on{" "}
          <a href="/portfolios" target="_blank" className="text-gold hover:underline">
            /portfolios
          </a>
          .
        </p>
      </header>

      {!s3Ok && (
        <div className="mb-8 bg-red-950/50 border border-red-500/50 text-red-300 p-4 text-sm">
          <strong className="block mb-1 uppercase tracking-widest text-xs">Uploads disabled</strong>
          {s3Error}. Add your S3 credentials to <code className="text-red-200">.env</code>{" "}
          and restart the dev server.
        </div>
      )}

      <AdminPortfolioManager initialProjects={projects} categories={categories} />
    </div>
  );
}
