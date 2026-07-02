import React from "react";
import Image from "next/image";
import Header from "../../components/Header";

// Placeholder data for the 3x3 grid
const MOTION_GRID_ITEMS = [
  { id: 1, src: "/assets/commercial_branding.png", alt: "Motion Video 1" },
  { id: 2, src: "/assets/landscape_adventure.png", alt: "Motion Video 2" },
  { id: 3, src: "/assets/hero_cinematic.png", alt: "Motion Video 3" },
  { id: 4, src: "/assets/portrait_fashion.png", alt: "Motion Video 4" },
  { id: 5, src: "/assets/commercial_branding.png", alt: "Motion Video 5" },
  { id: 6, src: "/assets/landscape_adventure.png", alt: "Motion Video 6" },
  { id: 7, src: "/assets/hero_cinematic.png", alt: "Motion Video 7" },
  { id: 8, src: "/assets/portrait_fashion.png", alt: "Motion Video 8" },
  { id: 9, src: "/assets/commercial_branding.png", alt: "Motion Video 9" },
];

export default function MotionPage() {
  return (
    <main className="relative min-h-screen bg-black select-none">
      <Header />

      <div className="pt-[100px] pb-20 px-4 md:px-10 max-w-[1920px] mx-auto flex flex-col gap-10">
        
        {/* Top Featured Video Section */}
        <section className="w-full">
          {/* Using an image as a placeholder for the video. In production, replace with a <video> tag */}
          <div className="relative w-full aspect-[16/9] lg:aspect-[21/9] bg-zinc-900 overflow-hidden group cursor-pointer">
            <Image
              src="/assets/hero_cinematic.png"
              alt="Featured Motion Work"
              fill
              className="object-cover"
              priority
            />
            {/* Play Button Overlay */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/30 group-hover:bg-black/10 transition-colors duration-500">
              <div className="w-20 h-20 flex items-center justify-center rounded-full border-2 border-white/80 bg-black/40 backdrop-blur-sm text-white transition-transform duration-300 group-hover:scale-110">
                <svg className="w-8 h-8 ml-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* 3x3 Grid Section */}
        <section className="w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {MOTION_GRID_ITEMS.map((item) => (
              <div key={item.id} className="relative w-full aspect-[16/9] bg-zinc-900 overflow-hidden group cursor-pointer">
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  className="object-cover"
                />
                {/* Subtle Play Icon Overlay on Hover */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 transition-colors duration-300">
                  <div className="opacity-0 group-hover:opacity-100 transform scale-75 group-hover:scale-100 transition-all duration-300">
                    <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z" />
                    </svg>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </main>
  );
}
