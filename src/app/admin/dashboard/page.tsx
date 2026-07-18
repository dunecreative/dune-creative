import React from "react";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const session = await getServerSession(authOptions);

  const [portfolioCount, publicCount, galleryCount, inquiryCount] = await Promise.all([
    prisma.mediaItem.count({ where: { galleryId: null } }),
    prisma.mediaItem.count({ where: { galleryId: null, isPublic: true } }),
    prisma.gallery.count(),
    prisma.inquiry.count(),
  ]);

  return (
    <div className="p-8 lg:p-12 max-w-6xl mx-auto">
      <header className="mb-12 border-b border-white/10 pb-6">
        <h1 className="font-editorial text-4xl tracking-wide uppercase mb-2">Overview</h1>
        <p className="text-zinc-400 font-sans">
          Welcome back,{" "}
          <span className="text-white">{session?.user?.name || session?.user?.email}</span>.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        <Link
          href="/admin/portfolios"
          className="bg-zinc-900/50 border border-white/10 p-6 hover:border-gold/40 transition-colors group"
        >
          <h3 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase mb-2">
            Portfolio Media
          </h3>
          <p className="font-editorial text-4xl group-hover:text-gold transition-colors">
            {portfolioCount}
          </p>
          <p className="text-zinc-600 text-xs mt-2">{publicCount} public</p>
        </Link>

        <div className="bg-zinc-900/50 border border-white/10 p-6 opacity-60">
          <h3 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase mb-2">
            Client Galleries
          </h3>
          <p className="font-editorial text-4xl">{galleryCount}</p>
          <p className="text-zinc-600 text-xs mt-2">Phase 6 — coming soon</p>
        </div>

        <Link
          href="/admin/content"
          className="bg-zinc-900/50 border border-white/10 p-6 hover:border-gold/40 transition-colors group"
        >
          <h3 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase mb-2">
            Site Content
          </h3>
          <p className="font-editorial text-4xl group-hover:text-gold transition-colors">
            CMS
          </p>
          <p className="text-zinc-600 text-xs mt-2">Home, About, Services, SEO</p>
        </Link>

        <div className="bg-zinc-900/50 border border-white/10 p-6">
          <h3 className="text-xs font-semibold tracking-widest text-zinc-500 uppercase mb-2">
            Inquiries
          </h3>
          <p className="font-editorial text-4xl">{inquiryCount}</p>
          <p className="text-zinc-600 text-xs mt-2">From contact form</p>
        </div>
      </div>

      <div className="bg-zinc-900/30 border border-white/10 p-6">
        <h2 className="font-editorial text-xl uppercase tracking-widest mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link
            href="/admin/portfolios"
            className="px-6 py-3 bg-white text-black text-xs font-bold tracking-widest uppercase hover:bg-gold transition-colors"
          >
            Manage Portfolios
          </Link>
          <a
            href="/portfolios"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 border border-white/20 text-xs font-bold tracking-widest uppercase hover:border-gold hover:text-gold transition-colors"
          >
            View Public Site
          </a>
          <Link
            href="/admin/content"
            className="px-6 py-3 border border-white/20 text-xs font-bold tracking-widest uppercase hover:border-gold hover:text-gold transition-colors"
          >
            Edit Site Content
          </Link>
        </div>
      </div>
    </div>
  );
}
