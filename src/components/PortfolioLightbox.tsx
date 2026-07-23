"use client";

import React, { useState } from "react";
import Image from "next/image";
import Lightbox, { LightboxMedia } from "./Lightbox";

interface MediaItem {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  type: "IMAGE" | "VIDEO";
}

interface Props {
  mediaItems: MediaItem[];
}

export default function PortfolioLightbox({ mediaItems }: Props) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  if (mediaItems.length === 0) {
    return <p className="text-zinc-500 text-center py-20">No media available for this project yet.</p>;
  }

  const lightboxItems: LightboxMedia[] = mediaItems.map((item) => ({
    id: item.id,
    url: item.url,
    type: item.type,
  }));

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {mediaItems.map((item, index) => {
          const previewUrl = item.thumbnailUrl || item.url;
          return (
            <div
              key={item.id}
              onClick={() => setLightboxIndex(index)}
              className="relative aspect-[3/4] bg-zinc-900 overflow-hidden group border border-white/5 cursor-pointer"
            >
              {item.type === "IMAGE" ? (
                <Image
                  src={previewUrl}
                  alt="Portfolio item"
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <video
                  src={item.url}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 pointer-events-none"
                  muted
                  loop
                  playsInline
                  autoPlay
                />
              )}
              
              {item.type === "VIDEO" && (
                <div className="absolute top-3 right-3 bg-black/60 px-2 py-1 rounded text-white text-[10px] font-bold uppercase tracking-widest pointer-events-none">
                  Video
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 pointer-events-none" />
            </div>
          );
        })}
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
