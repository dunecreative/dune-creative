import React from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "../../../components/Header";

// Required for Next.js static export — tells the build all valid category slugs
export function generateStaticParams() {
  return [
    { category: "beauty" },
    { category: "fashion" },
    { category: "advertising" },
    { category: "automobile" },
    { category: "interior" },
  ];
}

const SUBMENUS = [
  { name: "BEAUTY", slug: "beauty" },
  { name: "FASHION", slug: "fashion" },
  { name: "ADVERTISING", slug: "advertising" },
  { name: "AUTOMOBILE", slug: "automobile" },
  { name: "INTERIOR", slug: "interior" },
];

export default async function PortfolioCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  // Placeholder images for the 4-column grid (e.g., 16 items for 4 rows of 4)
  const gridItems = Array.from({ length: 16 }, (_, i) => ({
    id: i,
    src: i % 2 === 0 ? "/assets/portrait_fashion.png" : i % 3 === 0 ? "/assets/landscape_adventure.png" : "/assets/commercial_branding.png",
  }));

  const activeCategory = SUBMENUS.find((s) => s.slug === category);

  return (
    <main className="relative min-h-screen bg-black select-none pt-[120px]">
      <Header />

      {/* Secondary Navigation */}
      <div className="w-full border-b border-white/10 mb-12">
        <div className="max-w-[1920px] mx-auto px-6 md:px-10 py-6 flex flex-wrap gap-x-8 gap-y-4">
          {SUBMENUS.map((sub) => {
            const isActive = sub.slug === category;
            return (
              <Link
                key={sub.slug}
                href={`/portfolios/${sub.slug}`}
                className={`text-xs md:text-sm font-bold tracking-[0.2em] uppercase transition-colors duration-300 ${isActive ? "text-white" : "text-zinc-600 hover:text-zinc-300"
                  }`}
              >
                {sub.name}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="px-6 md:px-10 pb-20 max-w-[1920px] mx-auto">
        {/* Category Title */}
        <h1 className="font-editorial text-4xl md:text-5xl lg:text-6xl text-white tracking-widest uppercase mb-12 text-center md:text-left">
          {activeCategory?.name || category}
        </h1>

        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {gridItems.map((item) => (
            <div key={item.id} className="relative aspect-[3/4] bg-zinc-900 overflow-hidden group cursor-pointer border border-white/5">
              <Image
                src={item.src}
                alt={`${category} portfolio item`}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw"
                priority={item.id < 4}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
