"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface LightboxMedia {
  id: string;
  url: string;
  type: "IMAGE" | "VIDEO";
}

interface LightboxProps {
  items: LightboxMedia[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (newIndex: number) => void;
}

export default function Lightbox({
  items,
  currentIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const currentItem = items[currentIndex];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft") {
        onNavigate((currentIndex - 1 + items.length) % items.length);
      } else if (e.key === "ArrowRight") {
        onNavigate((currentIndex + 1) % items.length);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    // Prevent body scrolling
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "auto";
    };
  }, [currentIndex, items.length, onClose, onNavigate]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNavigate((currentIndex + 1) % items.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNavigate((currentIndex - 1 + items.length) % items.length);
  };

  if (!currentItem) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 md:p-8 backdrop-blur-sm"
        onClick={onClose}
      >
        {/* Close Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="absolute top-6 right-6 z-50 bg-white/10 hover:bg-gold hover:text-black transition-colors rounded-full p-3 text-white focus:outline-none"
          aria-label="Close lightbox"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Navigation Buttons */}
        {items.length > 1 && (
          <>
            <button
              onClick={handlePrev}
              className="absolute left-4 md:left-8 z-50 bg-white/10 hover:bg-gold hover:text-black transition-colors rounded-full p-3 text-white focus:outline-none"
              aria-label="Previous item"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              onClick={handleNext}
              className="absolute right-4 md:right-8 z-50 bg-white/10 hover:bg-gold hover:text-black transition-colors rounded-full p-3 text-white focus:outline-none"
              aria-label="Next item"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        )}

        {/* Content Wrapper */}
        <motion.div
          key={currentItem.id} // Re-animate on change
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center pointer-events-none"
        >
          {currentItem.type === "IMAGE" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={currentItem.url}
              alt="Lightbox media"
              className="max-w-full max-h-[90vh] object-contain pointer-events-auto rounded-lg shadow-2xl"
            />
          ) : (
            <video
              src={currentItem.url}
              className="max-w-full max-h-[90vh] object-contain pointer-events-auto rounded-lg shadow-2xl outline-none"
              controls
              autoPlay
              playsInline
            />
          )}
        </motion.div>
        
        {/* Item Counter */}
        {items.length > 1 && (
          <div className="absolute bottom-6 text-zinc-400 font-sans tracking-widest text-sm pointer-events-none">
            {currentIndex + 1} / {items.length}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
