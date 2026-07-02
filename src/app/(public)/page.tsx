"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import Header from "../components/Header";

// IMAGE DATA CONFIGURATION
// You can replace these placeholder paths with your own photos (e.g. "/assets/photo1.jpg")
const COLUMN_1_IMAGES = [
  "/assets/portrait_fashion.png",
  "/assets/commercial_branding.png",
  "/assets/hero_cinematic.png",
];

const COLUMN_2_IMAGES = [
  "/assets/hero_cinematic.png",
  "/assets/portrait_fashion.png",
  "/assets/landscape_adventure.png",
];

const COLUMN_3_IMAGES = [
  "/assets/portrait_fashion.png",
  "/assets/landscape_adventure.png",
  "/assets/commercial_branding.png",
];

// Flat lists for mobile column division
const MOBILE_COLUMN_1 = [
  "/assets/portrait_fashion.png",
  "/assets/landscape_adventure.png",
  "/assets/commercial_branding.png",
  "/assets/portrait_fashion.png",
  "/assets/portrait_fashion.png",
  "/assets/landscape_adventure.png",
  "/assets/portrait_fashion.png",

];

const MOBILE_COLUMN_2 = [
  "/assets/hero_cinematic.png",
  "/assets/portrait_fashion.png",
  "/assets/landscape_adventure.png",
  "/assets/hero_cinematic.png",
  "/assets/portrait_fashion.png",
  "/assets/landscape_adventure.png",
  "/assets/portrait_fashion.png",

];

export default function Home() {
  const desktopGridRef = useRef<HTMLDivElement>(null);
  const mobileGridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let desktopAnimation: gsap.core.Timeline;
    let mobileAnimation: gsap.core.Timeline;

    const setupAnimations = () => {
      // 1. Desktop Autoplay Loop Animation
      const desktopGrid = desktopGridRef.current;
      if (desktopGrid) {
        if (desktopAnimation) desktopAnimation.kill();

        // Use offsetHeight (reliable for aspect-ratio grids) minus viewport
        // Math.max ensures distance is always positive → y is always negative → always scrolls UP
        const distance = Math.max(desktopGrid.offsetHeight - window.innerHeight, 900);

        desktopAnimation = gsap.timeline({ repeat: -1 })
          .to(desktopGrid, {
            y: -distance,
            duration: 18, // Increased scroll speed
            ease: "none",
          })
          .to(desktopGrid, {
            opacity: 0,
            duration: 0.6,
            ease: "power2.inOut",
          })
          .set(desktopGrid, {
            y: 0,
          })
          .to(desktopGrid, {
            opacity: 1,
            duration: 0.6,
            ease: "power2.inOut",
          });
      }

      // 2. Mobile Autoplay Loop Animation
      const mobileGrid = mobileGridRef.current;
      if (mobileGrid) {
        if (mobileAnimation) mobileAnimation.kill();

        // Same approach: offsetHeight guarantees a measured value; min 600px so there is always upward movement
        const distanceMobile = Math.max(mobileGrid.offsetHeight - window.innerHeight, 600);

        mobileAnimation = gsap.timeline({ repeat: -1 })
          .to(mobileGrid, {
            y: -distanceMobile,
            duration: 14, // Increased scroll speed on mobile
            ease: "none",
          })
          .to(mobileGrid, {
            opacity: 0,
            duration: 0.6,
            ease: "power2.inOut",
          })
          .set(mobileGrid, {
            y: 0,
          })
          .to(mobileGrid, {
            opacity: 1,
            duration: 0.6,
            ease: "power2.inOut",
          });
      }
    };

    // 1500ms delay — gives the browser time to resolve aspect-ratio heights on
    // mobile before GSAP reads offsetHeight for distance calculation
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
      {/* Social / Nav Header */}
      <Header />

      {/* 
        =========================================
        DESKTOP BACKGROUND IMAGE GRID (3 Columns)
        =========================================
      */}
      <div
        ref={desktopGridRef}
        className="hidden md:grid grid-cols-3 gap-2.5 w-full absolute top-0 left-0 z-0 origin-top pointer-events-none"
        style={{ willChange: "transform, opacity" }}
      >
        {/* Column 1 */}
        <div className="flex flex-col gap-2.5 pt-24">
          {COLUMN_1_IMAGES.map((src, index) => (
            <div key={`d-col1-${index}`} className="relative w-full aspect-[3/4] overflow-hidden bg-zinc-900 border border-white/5">
              <Image
                src={src}
                alt="Editorial Photography"
                fill
                priority={index === 0}
                className="object-cover"
                sizes="33vw"
              />
            </div>

          ))}
        </div>

        {/* Column 2 (Middle, offset layout) */}
        <div className="flex flex-col gap-2.5 pt-36">
          {COLUMN_2_IMAGES.map((src, index) => {
            // Give the first item a horizontal aspect ratio like in the screenshot
            const aspect = index === 0 ? "aspect-[16/10]" : "aspect-[3/4]";
            return (
              <div key={`d-col2-${index}`} className={`relative w-full ${aspect} overflow-hidden bg-zinc-900 border border-white/5`}>
                <Image
                  src={src}
                  alt="Editorial Photography"
                  fill
                  className="object-cover"
                  sizes="33vw"
                />
              </div>
            );
          })}
        </div>

        {/* Column 3 */}
        <div className="flex flex-col gap-2.5 pt-24">
          {COLUMN_3_IMAGES.map((src, index) => (
            <div key={`d-col3-${index}`} className="relative w-full aspect-[3/4] overflow-hidden bg-zinc-900 border border-white/5">
              <Image
                src={src}
                alt="Editorial Photography"
                fill
                className="object-cover"
                sizes="33vw"
              />
            </div>
          ))}
        </div>
      </div>



      {/* 
        =========================================
        MOBILE BACKGROUND IMAGE GRID (2 Columns)
        =========================================
      */}
      <div
        ref={mobileGridRef}
        className="grid md:hidden grid-cols-2 gap-2.5 w-full absolute top-0 left-0 z-0 origin-top pointer-events-none"
        style={{ willChange: "transform, opacity" }}
      >
        {/* Mobile Column 1 */}
        <div className="flex flex-col gap-2.5 pt-24">
          {MOBILE_COLUMN_1.map((src, index) => (
            <div key={`m-col1-${index}`} className="relative w-full aspect-[3/4] overflow-hidden bg-zinc-900 border border-white/5">
              <Image
                src={src}
                alt="Editorial Photography"
                fill
                priority={index === 0}
                className="object-cover"
                sizes="50vw"
              />
            </div>
          ))}
        </div>

        {/* Mobile Column 2 */}
        <div className="flex flex-col gap-2.5 pt-36">
          {MOBILE_COLUMN_2.map((src, index) => (
            <div key={`m-col2-${index}`} className="relative w-full aspect-[3/4] overflow-hidden bg-zinc-900 border border-white/5">
              <Image
                src={src}
                alt="Editorial Photography"
                fill
                className="object-cover"
                sizes="50vw"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Vignette Overlay for Depth & Contrast */}
      <div className="absolute inset-0 bg-black/30 pointer-events-none z-5" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none z-5" />

      {/* Header top-to-bottom dark shade (no blur — just a subtle black fade) */}
      <div className="absolute top-0 left-0 w-full h-28 bg-gradient-to-b from-black/70 via-black/20 to-transparent z-30 pointer-events-none" />

      {/* 
        =========================================
        EDITORIAL CENTRED TYPOGRAPHY OVERLAY
        =========================================
      */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10 select-none">
        <h1 className="font-editorial text-white text-[12vw] md:text-[10vw] leading-[0.82] uppercase tracking-tighter flex flex-col items-center filter drop-shadow-[0_4px_12px_rgba(0,0,0,0.5)]">
          {/* Shifted left on desktop */}
          <span className="transform translate-x-[-12%] md:translate-x-[-15%] font-normal select-none">
            SAGAR
          </span>
          {/* Shifted right on desktop and overlaps */}
          <span className="transform translate-x-[12%] md:translate-x-[15%] font-normal select-none">
            AHUJA
          </span>
        </h1>
      </div>
    </main>
  );
}
