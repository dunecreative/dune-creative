"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lightbox, { LightboxMedia } from "./Lightbox";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface MediaItem {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  type: "IMAGE" | "VIDEO";
  portfolioCategoryId: string | null;
}

import type { PortfoliosIntroContent, PortfoliosSettingsContent } from "@/lib/page-content-defaults";

interface Props {
  mediaItems: MediaItem[];
  categories: Category[];
  intro: PortfoliosIntroContent;
  settings: PortfoliosSettingsContent;
}

export default function PortfolioGrid({ mediaItems, categories, intro, settings }: Props) {
  const [filter, setFilter] = useState<string>("all");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems =
    filter === "all"
      ? mediaItems
      : mediaItems.filter((item) => item.portfolioCategoryId === filter);

  return (
    <section id="portfolio" className="py-24 bg-zinc-950 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-3">
              {intro.eyebrow}
            </p>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white">
              {intro.title}
            </h2>
          </div>
          
          {/* Filtering Tabs */}
          <div className="flex flex-wrap gap-2 md:gap-3 bg-black/40 p-1.5 rounded-full border border-white/5 w-fit">
            <button
              onClick={() => setFilter("all")}
              className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                filter === "all"
                  ? "bg-gold text-black shadow-lg"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {settings.allFilterLabel}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setFilter(cat.id)}
                className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                  filter === cat.id
                    ? "bg-gold text-black shadow-lg"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        {filteredItems.length === 0 ? (
          <p className="text-center text-zinc-500 py-20">
            {mediaItems.length === 0 ? settings.emptyGridMessage : "No items match the current filter."}
          </p>
        ) : (
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => {
              const categoryName =
                categories.find((c) => c.id === item.portfolioCategoryId)?.name ||
                "Uncategorized";
              const previewUrl = item.thumbnailUrl || item.url;
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5 }}
                  key={item.id}
                  onClick={() => setLightboxIndex(filteredItems.findIndex(i => i.id === item.id))}
                  className="group relative h-[400px] overflow-hidden rounded-xl border border-white/5 cursor-pointer bg-zinc-900"
                >
                  {/* Background Image/Video */}
                  {item.type === "IMAGE" ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={previewUrl}
                      alt="Portfolio item"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      muted
                      loop
                      playsInline
                      onMouseOver={(e) => (e.target as HTMLVideoElement).play()}
                      onMouseOut={(e) => {
                        const v = e.target as HTMLVideoElement;
                        v.pause();
                        v.currentTime = 0;
                      }}
                    />
                  )}

                  {/* Dark Vignette Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />

                  {/* Content Overlay */}
                  <div className="absolute inset-0 flex flex-col justify-end p-8 z-10 transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
                    <span className="text-gold text-xs font-bold tracking-widest uppercase mb-2">
                      {categoryName}
                    </span>
                    {item.type === "VIDEO" && (
                      <span className="text-white text-[10px] tracking-widest border border-white/20 w-fit px-2 py-0.5 rounded uppercase mt-2">
                        Video
                      </span>
                    )}
                  </div>

                  {/* Border Accent Hover Effect */}
                  <div className="absolute inset-0 border border-gold/0 group-hover:border-gold/30 rounded-xl transition-all duration-500 pointer-events-none" />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
        )}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          items={filteredItems.map((item) => ({
            id: item.id,
            url: item.url,
            type: item.type,
          }))}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(newIndex) => setLightboxIndex(newIndex)}
        />
      )}
    </section>
  );
}
