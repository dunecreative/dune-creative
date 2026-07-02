"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";

interface PortfolioItem {
  id: number;
  title: string;
  category: "photography" | "videography" | "commercial";
  src: string;
  role: string;
  client: string;
}

const portfolioData: PortfolioItem[] = [
  {
    id: 1,
    title: "Sands of Time",
    category: "videography",
    src: "/assets/hero_cinematic.png",
    role: "Cinematography & Color Grading",
    client: "Desert Nomads",
  },
  {
    id: 2,
    title: "Avant-Garde Luxe",
    category: "photography",
    src: "/assets/portrait_fashion.png",
    role: "Art Direction & Editorial Lead",
    client: "Moda Italia",
  },
  {
    id: 3,
    title: "Alpine Solitude",
    category: "photography",
    src: "/assets/landscape_adventure.png",
    role: "Outdoor Photography",
    client: "Summit gear",
  },
  {
    id: 4,
    title: "Vitreous Essence",
    category: "commercial",
    src: "/assets/commercial_branding.png",
    role: "Product Showcase & CGI Integration",
    client: "Aura Perfums",
  },
];

export default function PortfolioGrid() {
  const [filter, setFilter] = useState<string>("all");
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const filteredItems =
    filter === "all"
      ? portfolioData
      : portfolioData.filter((item) => item.category === filter);

  return (
    <section id="portfolio" className="py-24 bg-zinc-950 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* Section Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-3">
              Our Showcase
            </p>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white">
              CRAFTING VISUAL LEGACIES
            </h2>
          </div>
          
          {/* Filtering Tabs */}
          <div className="flex flex-wrap gap-2 md:gap-3 bg-black/40 p-1.5 rounded-full border border-white/5 w-fit">
            {["all", "photography", "videography", "commercial"].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className={`px-5 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all duration-300 ${
                  filter === cat
                    ? "bg-gold text-black shadow-lg"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Gallery Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {filteredItems.map((item) => (
              <motion.div
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5 }}
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="group relative h-[400px] overflow-hidden rounded-xl border border-white/5 cursor-pointer bg-zinc-900"
              >
                {/* Background Image */}
                <Image
                  src={item.src}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />

                {/* Dark Vignette Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-300" />

                {/* Content Overlay */}
                <div className="absolute inset-0 flex flex-col justify-end p-8 z-10 transition-transform duration-300 translate-y-2 group-hover:translate-y-0">
                  <span className="text-gold text-xs font-bold tracking-widest uppercase mb-2">
                    {item.category}
                  </span>
                  <h3 className="text-2xl font-bold text-white tracking-tight mb-1 group-hover:text-gold transition-colors duration-300">
                    {item.title}
                  </h3>
                  <p className="text-zinc-400 text-sm opacity-0 group-hover:opacity-100 transition-all duration-500 delay-75">
                    {item.role}
                  </p>
                </div>

                {/* Border Accent Hover Effect */}
                <div className="absolute inset-0 border border-gold/0 group-hover:border-gold/30 rounded-xl transition-all duration-500 pointer-events-none" />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox / Modal */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm"
            onClick={() => setSelectedItem(null)}
          >
            {/* Close Button */}
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-6 right-6 z-50 bg-white/10 hover:bg-gold hover:text-black transition-colors rounded-full p-3 text-white focus:outline-none"
              aria-label="Close lightbox"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Modal Box */}
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative max-w-5xl w-full max-h-[85vh] overflow-hidden bg-zinc-900 rounded-2xl border border-white/10 flex flex-col md:flex-row"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Image Container */}
              <div className="relative flex-1 h-[300px] md:h-[550px] w-full">
                <Image
                  src={selectedItem.src}
                  alt={selectedItem.title}
                  fill
                  className="object-cover"
                  sizes="100vw"
                  priority
                />
              </div>

              {/* Text Info Container */}
              <div className="w-full md:w-[350px] bg-zinc-900 p-8 flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/5">
                <div>
                  <span className="text-gold text-xs font-bold tracking-widest uppercase mb-3 block">
                    {selectedItem.category}
                  </span>
                  <h3 className="text-3xl font-black text-white tracking-tight mb-6">
                    {selectedItem.title}
                  </h3>
                  
                  <div className="space-y-4 mb-8">
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-widest font-semibold">
                        Role
                      </p>
                      <p className="text-zinc-300 text-sm font-medium mt-1">
                        {selectedItem.role}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500 text-xs uppercase tracking-widest font-semibold">
                        Client
                      </p>
                      <p className="text-zinc-300 text-sm font-medium mt-1">
                        {selectedItem.client}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedItem(null)}
                  className="w-full py-3.5 bg-white text-black font-semibold rounded-xl hover:bg-gold hover:text-black transition-colors duration-300 text-sm tracking-widest uppercase"
                >
                  Close Project
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
