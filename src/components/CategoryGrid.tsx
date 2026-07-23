"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import type { PortfoliosIntroContent } from "@/lib/page-content-defaults";

interface CategoryWithMedia {
  id: string;
  name: string;
  slug: string;
  mediaItems: {
    url: string;
    thumbnailUrl: string | null;
    type: "IMAGE" | "VIDEO";
  }[];
}

interface Props {
  categories: CategoryWithMedia[];
  intro: PortfoliosIntroContent;
}

export default function CategoryGrid({ categories, intro }: Props) {
  return (
    <section className="py-24 bg-zinc-950 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16">
          <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-3">
            {intro.eyebrow}
          </p>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white">
            {intro.title}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category, index) => {
            const previewMedia = category.mediaItems[0];
            const previewUrl = previewMedia?.thumbnailUrl || previewMedia?.url;

            return (
              <Link href={`/portfolios/${category.slug}`} key={category.id}>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group relative h-[400px] md:h-[500px] overflow-hidden rounded-2xl border border-white/5 cursor-pointer bg-zinc-900"
                >
                  {previewMedia ? (
                    previewMedia.type === "IMAGE" ? (
                      <Image
                        src={previewUrl}
                        alt={`${category.name} preview`}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    ) : (
                      <video
                        src={previewMedia.url}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        muted
                        loop
                        playsInline
                        autoPlay
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-zinc-700">
                      No Media
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300" />

                  <div className="absolute inset-0 flex flex-col justify-end p-8 z-10 transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
                    <h3 className="text-white text-2xl md:text-3xl font-editorial tracking-widest uppercase mb-2 group-hover:text-gold transition-colors duration-300">
                      {category.name}
                    </h3>
                    <div className="w-8 h-[1px] bg-gold mb-4 scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-500" />
                    <span className="text-zinc-300 text-xs tracking-[0.2em] uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100 flex items-center gap-2">
                      View Work
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </div>
                  <div className="absolute inset-0 border border-white/0 group-hover:border-gold/30 rounded-2xl transition-all duration-500 pointer-events-none" />
                </motion.div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
