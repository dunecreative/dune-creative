"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register the ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

export default function Showreel() {
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const triggerEl = triggerRef.current;
    const videoEl = videoRef.current;

    if (!triggerEl || !videoEl) return;

    // Pinning and zooming animation
    const ctx = gsap.context(() => {
      gsap.fromTo(
        videoEl,
        {
          scale: 0.85,
          borderRadius: "24px",
        },
        {
          scale: 1,
          borderRadius: "0px",
          ease: "none",
          scrollTrigger: {
            trigger: triggerEl,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        }
      );
    }, containerRef);

    return () => {
      ctx.revert(); // Clean up GSAP context on unmount to avoid memory leaks
    };
  }, []);

  return (
    <div ref={containerRef} className="bg-black">
      {/* 
        Scroll trigger container: 
        Its height determines how long the scroll-zoom interaction lasts.
      */}
      <div ref={triggerRef} className="relative h-[180vh] w-full">
        {/* Sticky section that holds the scaling viewport */}
        <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
          {/* Zooming element */}
          <div
            ref={videoRef}
            className="relative w-full h-full overflow-hidden border border-white/10"
            style={{ willChange: "transform, border-radius" }}
          >
            {/* Dark Filter & Image Background */}
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: "url('/assets/hero_cinematic.png')",
              }}
            >
              {/* Overlay styling for cinema aesthetics */}
              <div className="absolute inset-0 bg-black/60 mix-blend-multiply" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />
            </div>

            {/* Simulated Reel UI */}
            <div className="absolute inset-0 flex flex-col justify-between p-8 md:p-16 z-10 pointer-events-none">
              {/* Top Bar */}
              <div className="flex justify-between items-center text-xs tracking-widest text-zinc-400 font-bold uppercase">
                <span>DUNE REEL // VOL. 04</span>
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
                  REC [00:42:00]
                </span>
              </div>

              {/* Center Play Button Overlay */}
              <div className="flex-1 flex flex-col items-center justify-center pointer-events-auto">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-24 h-24 rounded-full border border-gold/40 flex items-center justify-center bg-black/40 backdrop-blur-md text-gold hover:bg-gold hover:text-black hover:scale-110 hover:border-gold transition-all duration-500 group focus:outline-none"
                  aria-label={isPlaying ? "Pause Reel" : "Play Reel"}
                >
                  {isPlaying ? (
                    <svg
                      className="w-8 h-8 ml-0"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                    </svg>
                  ) : (
                    <svg
                      className="w-8 h-8 ml-2 group-hover:translate-x-0.5 transition-transform duration-300"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  )}
                </button>
                <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-white/60">
                  {isPlaying ? "PAUSE PREVIEW" : "PLAY DEMO REEL"}
                </p>
              </div>

              {/* Bottom Info */}
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <p className="text-gold text-xs font-semibold tracking-widest uppercase mb-2">
                    Showcase Reel
                  </p>
                  <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight">
                    THE ART OF MOTION
                  </h2>
                </div>
                <p className="text-zinc-400 text-sm max-w-sm font-medium leading-relaxed">
                  A comprehensive compilation of our commercial shoots, film cinematography, and visual storytelling campaigns from around the world.
                </p>
              </div>
            </div>

            {/* Custom Interactive Player Screen (Placeholder Simulation) */}
            {isPlaying && (
              <div className="absolute inset-0 bg-black/90 z-20 flex items-center justify-center p-4">
                <div className="relative w-full max-w-4xl aspect-video rounded-xl overflow-hidden border border-white/10 bg-zinc-900 shadow-2xl flex flex-col items-center justify-center text-center px-6">
                  <div className="w-16 h-16 border border-zinc-700 border-t-gold rounded-full animate-spin mb-6" />
                  <h3 className="text-lg font-bold text-white mb-2">Loading Premium 4K Showreel</h3>
                  <p className="text-zinc-400 text-sm max-w-xs">
                    In production, this triggers an embedded Vimeo, YouTube, or Cloudflare Stream high-bandwidth iframe.
                  </p>
                  <button
                    onClick={() => setIsPlaying(false)}
                    className="mt-8 px-6 py-2.5 bg-white text-black font-semibold text-xs rounded-full uppercase tracking-wider hover:bg-gold hover:text-black transition-colors"
                  >
                    Close Player
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
