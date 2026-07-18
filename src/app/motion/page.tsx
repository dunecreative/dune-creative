import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import HeaderWrapper from "@/components/HeaderWrapper";
import {
  DEFAULT_CONTENT,
  getSectionContent,
  type MotionIntroContent,
  type SeoContent,
} from "@/lib/page-content";

export const dynamic = "force-dynamic";

const MOTION_GRID_ITEMS = [
  "/assets/commercial_branding.png",
  "/assets/landscape_adventure.png",
  "/assets/hero_cinematic.png",
  "/assets/portrait_fashion.png",
  "/assets/commercial_branding.png",
  "/assets/landscape_adventure.png",
  "/assets/hero_cinematic.png",
  "/assets/portrait_fashion.png",
  "/assets/commercial_branding.png",
];

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSectionContent<SeoContent>("motion", "seo", DEFAULT_CONTENT.motion.seo);
  return { title: seo.title, description: seo.description };
}

export default async function MotionPage() {
  const intro = await getSectionContent<MotionIntroContent>(
    "motion",
    "intro",
    DEFAULT_CONTENT.motion.intro
  );

  return (
    <main className="relative min-h-screen bg-black select-none">
      <HeaderWrapper />

      <div className="pt-[120px] pb-12 px-6 md:px-10 max-w-[1920px] mx-auto text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-gold uppercase mb-4">
          {intro.eyebrow}
        </p>
        <h1 className="font-editorial text-4xl md:text-6xl uppercase tracking-widest text-white mb-4">
          {intro.title}
        </h1>
        {intro.subtext && (
          <p className="text-zinc-400 max-w-xl mx-auto font-sans">{intro.subtext}</p>
        )}
      </div>

      <div className="pb-20 px-4 md:px-10 max-w-[1920px] mx-auto flex flex-col gap-10">
        <section className="w-full">
          <div className="relative w-full aspect-[16/9] lg:aspect-[21/9] bg-zinc-900 overflow-hidden group">
            {intro.featuredVideoUrl ? (
              <video
                src={intro.featuredVideoUrl}
                className="w-full h-full object-cover"
                controls
                playsInline
              />
            ) : (
              <>
                <Image
                  src="/assets/hero_cinematic.png"
                  alt="Featured motion work"
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                  <div className="w-20 h-20 flex items-center justify-center rounded-full border-2 border-white/80 bg-black/40 backdrop-blur-sm text-white">
                    <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {MOTION_GRID_ITEMS.map((src, i) => (
              <div
                key={i}
                className="relative w-full aspect-[16/9] bg-zinc-900 overflow-hidden group"
              >
                <Image src={src} alt={`Motion item ${i + 1}`} fill className="object-cover" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
