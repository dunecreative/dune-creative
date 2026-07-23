"use client";

import React, { useState } from "react";
import Image from "next/image";
import Lightbox, { LightboxMedia } from "./Lightbox";

interface Props {
  items: string[];
}

export default function MotionMediaGrid({ items }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const lightboxItems: LightboxMedia[] = items.map((src, i) => ({
    id: `motion-${i}`,
    url: src,
    type: "IMAGE", // Assuming motion grid items are currently images based on MOTION_GRID_ITEMS in page.tsx
  }));

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {items.map((src, i) => (
          <div
            key={i}
            onClick={() => setLightboxIndex(i)}
            className="relative w-full aspect-[16/9] bg-zinc-900 overflow-hidden group cursor-pointer border border-white/5"
          >
            <Image
              src={src}
              alt={`Motion item ${i + 1}`}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 pointer-events-none" />
          </div>
        ))}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          items={lightboxItems}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(newIndex) => setLightboxIndex(newIndex)}
        />
      )}
    </>
  );
}
