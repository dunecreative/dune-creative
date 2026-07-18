"use client";

import React, { useEffect, useRef, useMemo } from "react";
import gsap from "gsap";
import type { HomeBackgroundContent, HomeHeroContent } from "@/lib/page-content-defaults";

const FALLBACK = [
  "/assets/portrait_fashion.png",
  "/assets/commercial_branding.png",
  "/assets/hero_cinematic.png",
  "/assets/landscape_adventure.png",
];

function buildColumn(urls: string[], minCount: number): string[] {
  if (urls.length === 0) urls = FALLBACK;
  const out: string[] = [];
  while (out.length < minCount) {
    out.push(...urls);
  }
  return out;
}

interface Props {
  hero: HomeHeroContent;
  background: HomeBackgroundContent;
}

export default function HomePageClient({ hero, background }: Props) {
  const desktopGridRef = useRef<HTMLDivElement>(null);
  const mobileGridRef = useRef<HTMLDivElement>(null);

  const urls = useMemo(
    () => background.images.map((i) => i.url).filter(Boolean),
    [background.images]
  );

  const desktopCols = useMemo(
    () => [
      buildColumn(urls.filter((_, i) => i % 3 === 0), 3),
      buildColumn(urls.filter((_, i) => i % 3 === 1), 3),
      buildColumn(urls.filter((_, i) => i % 3 === 2), 3),
    ],
    [urls]
  );

  const mobileCols = useMemo(
    () => [buildColumn(urls.filter((_, i) => i % 2 === 0), 7), buildColumn(urls.filter((_, i) => i % 2 === 1), 7)],
    [urls]
  );

  useEffect(() => {
    let desktopAnimation: gsap.core.Timeline;
    let mobileAnimation: gsap.core.Timeline;

    const setupAnimations = () => {
      const desktopGrid = desktopGridRef.current;
      if (desktopGrid) {
        if (desktopAnimation) desktopAnimation.kill();
        const distance = Math.max(desktopGrid.offsetHeight - window.innerHeight, 900);
        desktopAnimation = gsap
          .timeline({ repeat: -1 })
          .to(desktopGrid, { y: -distance, duration: 18, ease: "none" })
          .to(desktopGrid, { opacity: 0, duration: 0.6, ease: "power2.inOut" })
          .set(desktopGrid, { y: 0 })
          .to(desktopGrid, { opacity: 1, duration: 0.6, ease: "power2.inOut" });
      }

      const mobileGrid = mobileGridRef.current;
      if (mobileGrid) {
        if (mobileAnimation) mobileAnimation.kill();
        const distanceMobile = Math.max(mobileGrid.offsetHeight - window.innerHeight, 600);
        mobileAnimation = gsap
          .timeline({ repeat: -1 })
          .to(mobileGrid, { y: -distanceMobile, duration: 14, ease: "none" })
          .to(mobileGrid, { opacity: 0, duration: 0.6, ease: "power2.inOut" })
          .set(mobileGrid, { y: 0 })
          .to(mobileGrid, { opacity: 1, duration: 0.6, ease: "power2.inOut" });
      }
    };

    const timer = setTimeout(setupAnimations, 1500);
    window.addEventListener("resize", setupAnimations);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", setupAnimations);
      if (desktopAnimation) desktopAnimation.kill();
      if (mobileAnimation) mobileAnimation.kill();
    };
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-black select-none">
      <div
        ref={desktopGridRef}
        className="hidden md:grid grid-cols-3 gap-2.5 w-full absolute top-0 left-0 z-0 origin-top pointer-events-none"
        style={{ willChange: "transform, opacity" }}
      >
        {desktopCols.map((col, colIndex) => (
          <div
            key={colIndex}
            className={`flex flex-col gap-2.5 ${colIndex === 1 ? "pt-36" : "pt-24"}`}
          >
            {col.map((src, index) => {
              const aspect = colIndex === 1 && index === 0 ? "aspect-[16/10]" : "aspect-[3/4]";
              return (
                <div
                  key={`d-${colIndex}-${index}`}
                  className={`relative w-full ${aspect} overflow-hidden bg-zinc-900 border border-white/5`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <div
        ref={mobileGridRef}
        className="grid md:hidden grid-cols-2 gap-2.5 w-full absolute top-0 left-0 z-0 origin-top pointer-events-none"
        style={{ willChange: "transform, opacity" }}
      >
        {mobileCols.map((col, colIndex) => (
          <div
            key={colIndex}
            className={`flex flex-col gap-2.5 ${colIndex === 1 ? "pt-36" : "pt-24"}`}
          >
            {col.map((src, index) => (
              <div
                key={`m-${colIndex}-${index}`}
                className="relative w-full aspect-[3/4] overflow-hidden bg-zinc-900 border border-white/5"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="absolute inset-0 bg-black/30 pointer-events-none z-5" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none z-5" />
      <div className="absolute top-0 left-0 w-full h-28 bg-gradient-to-b from-black/70 via-black/20 to-transparent z-30 pointer-events-none" />

      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10 select-none">
        <h1 className="font-editorial text-white text-[12vw] md:text-[10vw] leading-[0.82] uppercase tracking-tighter flex flex-col items-center filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
          <span className="transform translate-x-[-12%] md:translate-x-[-15%] font-normal">
            {hero.line1}
          </span>
          <span className="transform translate-x-[12%] md:translate-x-[15%] font-normal">
            {hero.line2}
          </span>
        </h1>
        {hero.subtext && (
          <p className="mt-6 text-zinc-300 text-sm md:text-base tracking-[0.2em] uppercase text-center max-w-md px-6">
            {hero.subtext}
          </p>
        )}
      </div>
    </main>
  );
}
