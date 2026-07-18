"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import Link from "next/link";

type DownloadPermission = "NONE" | "SELECTIVE" | "FULL";

interface MediaItem {
  id: string;
  url: string;
  type: "IMAGE" | "VIDEO";
  signedUrl: string;
  publicId: string;
  isFavorited?: boolean;
}

interface GalleryViewerClientProps {
  galleryId: string;
  downloadPermission: DownloadPermission;
  expiryDate: string | null;
  mediaItems: MediaItem[];
}

export default function GalleryViewerClient({
  galleryId,
  downloadPermission,
  expiryDate,
  mediaItems,
}: GalleryViewerClientProps) {
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<"idle" | "preparing" | "ready" | "error">("idle");

  // Favorites state
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(
    new Set(mediaItems.filter((m) => m.isFavorited).map((m) => m.id))
  );
  const [isTogglingFavorite, setIsTogglingFavorite] = useState<Set<string>>(new Set());

  const canSelect = downloadPermission === "SELECTIVE" || downloadPermission === "FULL";
  const canDownloadAll = downloadPermission === "FULL";

  // Filter media items
  const displayItems = useMemo(() => {
    if (showFavoritesOnly) {
      return mediaItems.filter((m) => favorites.has(m.id));
    }
    return mediaItems;
  }, [mediaItems, showFavoritesOnly, favorites]);

  // Expiry calculation
  const expiryStatus = useMemo(() => {
    if (!expiryDate) return null;
    const expiry = new Date(expiryDate);
    const now = new Date();
    const diff = expiry.getTime() - now.getTime();
    if (diff <= 0) return { text: "Expired", urgent: true };

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days > 1) return { text: `Expires in ${days} days`, urgent: days <= 3 };

    const hours = Math.floor(diff / (1000 * 60 * 60));
    return { text: `Expires in ${hours} hours`, urgent: true };
  }, [expiryDate]);

  const toggleSelectMode = useCallback(() => {
    setSelectMode((prev) => {
      if (prev) setSelectedIds(new Set());
      return !prev;
    });
  }, []);

  const handleMediaClick = (index: number, id: string) => {
    if (selectMode) {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.has(id) ? next.delete(id) : next.add(id);
        return next;
      });
    } else {
      setLightboxIndex(index);
    }
  };

  const selectAll = () => setSelectedIds(new Set(displayItems.map((m) => m.id)));
  const clearAll = () => setSelectedIds(new Set());

  const handleToggleFavorite = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (isTogglingFavorite.has(id)) return;

    const isCurrentlyFavorited = favorites.has(id);
    const newStatus = !isCurrentlyFavorited;

    // Optimistic update
    setFavorites((prev) => {
      const next = new Set(prev);
      newStatus ? next.add(id) : next.delete(id);
      return next;
    });

    setIsTogglingFavorite((prev) => new Set(prev).add(id));

    try {
      const res = await fetch(`/api/gallery/${galleryId}/media/${id}/favorite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isFavorited: newStatus }),
      });
      if (!res.ok) throw new Error("Failed to toggle favorite");
    } catch (error) {
      console.error(error);
      // Revert on error
      setFavorites((prev) => {
        const next = new Set(prev);
        isCurrentlyFavorited ? next.add(id) : next.delete(id);
        return next;
      });
    } finally {
      setIsTogglingFavorite((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleDownload = async (all: boolean) => {
    if (isDownloading) return;
    if (!all && selectedIds.size === 0) return;

    setIsDownloading(true);
    setDownloadStatus("preparing");
    try {
      const res = await fetch(`/api/gallery/${galleryId}/download`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          all,
          mediaIds: all ? [] : Array.from(selectedIds),
        }),
      });

      const data = await res.json();
      if (res.ok && data.downloadUrl) {
        setDownloadStatus("ready");

        if (data.isStream) {
          // Stream URL → fetch as blob then trigger <a> download
          // This avoids popup blockers and works for large ZIPs
          const zipRes = await fetch(data.downloadUrl);
          if (!zipRes.ok) throw new Error("Failed to download ZIP");
          const blob = await zipRes.blob();
          const objUrl = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = objUrl;
          a.download = "gallery_photos.zip";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
        } else {
          // Presigned S3 URL — direct window navigation
          const a = document.createElement("a");
          a.href = data.downloadUrl;
          a.download = "";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }

        setTimeout(() => {
          setDownloadStatus("idle");
          setSelectMode(false);
          setSelectedIds(new Set());
        }, 2000);
      } else {
        setDownloadStatus("error");
        alert(data.error || "Failed to initiate download");
        setTimeout(() => setDownloadStatus("idle"), 3000);
      }
    } catch (err) {
      console.error(err);
      setDownloadStatus("error");
      alert("An unexpected error occurred.");
      setTimeout(() => setDownloadStatus("idle"), 3000);
    } finally {
      setIsDownloading(false);
    }
  };

  // Keyboard navigation in lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight")
        setLightboxIndex((p) => (p! < displayItems.length - 1 ? p! + 1 : p));
      if (e.key === "ArrowLeft")
        setLightboxIndex((p) => (p! > 0 ? p! - 1 : p));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, displayItems.length]);

  const downloadStatusLabel = {
    idle: "",
    preparing: "Preparing download…",
    ready: "✓ Download started!",
    error: "Download failed",
  }[downloadStatus];

  return (
    <>
      {/* ── Top Toolbar (Sticky) ── */}
      <div className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-white/10 px-4 md:px-8">
        {/* Expiry Banner */}
        {expiryStatus && (
          <div className={`w-full py-1.5 text-center text-[10px] uppercase tracking-widest font-bold ${
            expiryStatus.urgent ? "bg-red-950/50 text-red-400" : "bg-zinc-900/50 text-zinc-400"
          }`}>
            {expiryStatus.text}
          </div>
        )}

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3 py-3">
          
          {/* Left: Mode toggle & Filters */}
          <div className="flex flex-wrap items-center gap-3">
            {downloadPermission !== "NONE" && canSelect && (
              <button
                id="gallery-select-toggle"
                onClick={toggleSelectMode}
                className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest px-4 py-2 border transition-all duration-200 ${
                  selectMode
                    ? "bg-white text-black border-white"
                    : "bg-transparent text-white hover:border-gold hover:text-gold border-white/30"
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  {selectMode
                    ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  }
                </svg>
                {selectMode ? "Cancel" : "Select"}
              </button>
            )}

            {!selectMode && (
              <div className="flex items-center bg-zinc-900 rounded-full p-1 border border-white/10">
                <button
                  onClick={() => setShowFavoritesOnly(false)}
                  className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full transition-colors ${
                    !showFavoritesOnly ? "bg-zinc-700 text-white" : "text-zinc-500 hover:text-white"
                  }`}
                >
                  All ({mediaItems.length})
                </button>
                <button
                  onClick={() => setShowFavoritesOnly(true)}
                  className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-full transition-colors flex items-center gap-1.5 ${
                    showFavoritesOnly ? "bg-gold text-white" : "text-zinc-500 hover:text-gold"
                  }`}
                >
                  <svg className="w-3 h-3" fill={showFavoritesOnly ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  Favorites ({favorites.size})
                </button>
              </div>
            )}

            {selectMode && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-400 font-sans">
                  {selectedIds.size}/{displayItems.length}
                </span>
                <button
                  onClick={selectedIds.size === displayItems.length ? clearAll : selectAll}
                  className="text-[10px] text-gold hover:text-white uppercase tracking-widest transition-colors underline underline-offset-2"
                >
                  {selectedIds.size === displayItems.length ? "Clear all" : "Select all"}
                </button>
              </div>
            )}
          </div>

          {/* Right: Download actions */}
          {downloadPermission !== "NONE" && (
            <div className="flex items-center gap-2 hidden md:flex">
              {downloadStatus !== "idle" && (
                <span className={`text-[11px] font-sans ${downloadStatus === "ready" ? "text-green-400" : downloadStatus === "error" ? "text-red-400" : "text-zinc-400"}`}>
                  {downloadStatusLabel}
                </span>
              )}

              {selectMode && (
                <button
                  id="gallery-download-selected"
                  onClick={() => handleDownload(false)}
                  disabled={isDownloading || selectedIds.size === 0}
                  className={`flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest px-4 py-2 transition-all disabled:opacity-40 ${
                    selectedIds.size > 0
                      ? "bg-gold text-white hover:bg-[#b0902c]"
                      : "bg-zinc-800 text-zinc-500"
                  }`}
                >
                  <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {isDownloading ? "…" : selectedIds.size > 0 ? `Download ${selectedIds.size}` : "Select items"}
                </button>
              )}

              {canDownloadAll && !selectMode && (
                <button
                  id="gallery-download-all"
                  onClick={() => handleDownload(true)}
                  disabled={isDownloading}
                  className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest px-4 py-2 bg-white text-black hover:bg-gold hover:text-white transition-all disabled:opacity-50"
                >
                  <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {isDownloading ? "Preparing…" : `Download All (${mediaItems.length})`}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Media Grid ── */}
      <div className="px-3 pt-4 pb-28 md:px-6 md:pt-6 md:pb-12">
        {displayItems.length === 0 ? (
          <div className="text-center py-20 text-zinc-500 text-xs tracking-widest uppercase">
            No photos found in this view.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3">
            {displayItems.map((item, index) => {
              const isSelected = selectedIds.has(item.id);
              const isFav = favorites.has(item.id);

              return (
                <div key={item.id} className="relative group">
                  <button
                    type="button"
                    onClick={() => handleMediaClick(index, item.id)}
                    aria-label={
                      selectMode
                        ? isSelected ? "Deselect item" : "Select item"
                        : "View full size"
                    }
                    className={`relative w-full aspect-square bg-zinc-900 overflow-hidden text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-gold transition-all duration-200 ${
                      isSelected
                        ? "ring-2 ring-gold scale-[0.96]"
                        : "hover:scale-[0.99] active:scale-[0.97]"
                    }`}
                  >
                    {item.type === "IMAGE" ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={item.signedUrl}
                        alt="Gallery Image"
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    ) : (
                      <video
                        src={item.signedUrl}
                        className="w-full h-full object-cover"
                        preload="metadata"
                        muted
                        playsInline
                      />
                    )}

                    {/* Selection overlay & checkmark */}
                    {selectMode && (
                      <>
                        <div className={`absolute inset-0 transition-colors ${isSelected ? "bg-gold/10" : "bg-transparent"}`} />
                        <div
                          className={`absolute top-2 right-2 w-6 h-6 rounded-full border-2 flex items-center justify-center shadow-md transition-all ${
                            isSelected
                              ? "bg-gold border-gold scale-110"
                              : "bg-black/60 border-white/60"
                          }`}
                        >
                          {isSelected && (
                            <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </div>
                      </>
                    )}

                    {/* Video play overlay */}
                    {!selectMode && item.type === "VIDEO" && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/30 transition-colors pointer-events-none">
                        <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
                          <div className="w-0 h-0 border-t-[7px] border-t-transparent border-l-[10px] border-l-white border-b-[7px] border-b-transparent ml-0.5" />
                        </div>
                      </div>
                    )}
                  </button>

                  {/* Favorite Button (overlay on thumbnail) */}
                  {!selectMode && (
                    <button
                      onClick={(e) => handleToggleFavorite(e, item.id)}
                      className={`absolute bottom-2 right-2 p-2 rounded-full transition-all duration-300 z-10 ${
                        isFav
                          ? "bg-black/50 text-gold opacity-100"
                          : "bg-black/20 text-white/70 opacity-0 group-hover:opacity-100 hover:bg-black/50 hover:text-white"
                      }`}
                    >
                      <svg className="w-5 h-5" fill={isFav ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={isFav ? 1.5 : 2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                      </svg>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Mobile Floating Action Bar (bottom) ── */}
      {downloadPermission !== "NONE" && (
        <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#0a0a0a]/98 backdrop-blur-lg border-t border-white/10 safe-area-pb">
          <div className="px-4 py-3 flex items-center justify-between gap-3">
            {canSelect && (
              <button
                onClick={toggleSelectMode}
                className={`flex-1 flex items-center justify-center gap-2 py-3 text-[11px] font-bold uppercase tracking-widest border transition-all ${
                  selectMode
                    ? "bg-white text-black border-white"
                    : "bg-transparent text-white border-white/30"
                }`}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  {selectMode
                    ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    : <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  }
                </svg>
                {selectMode ? `Cancel (${selectedIds.size})` : "Select"}
              </button>
            )}

            {selectMode && selectedIds.size > 0 ? (
              <button
                onClick={() => handleDownload(false)}
                disabled={isDownloading}
                className="flex-1 flex items-center justify-center gap-2 py-3 text-[11px] font-bold uppercase tracking-widest bg-gold text-white disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                {isDownloading ? "…" : `Download ${selectedIds.size}`}
              </button>
            ) : canDownloadAll && !selectMode ? (
              <button
                onClick={() => handleDownload(true)}
                disabled={isDownloading}
                className="flex-1 flex items-center justify-center gap-2 py-3 text-[11px] font-bold uppercase tracking-widest bg-white text-black disabled:opacity-50"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                {isDownloading ? "Preparing…" : `Download All`}
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* ── Lightbox ── */}
      {lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Media viewer"
          className="fixed inset-0 z-50 bg-black/97 flex items-center justify-center"
        >
          {/* Top Actions: Close & Favorite */}
          <div className="absolute top-4 right-4 md:top-6 md:right-6 z-50 flex items-center gap-2">
            <button
              onClick={(e) => handleToggleFavorite(e, displayItems[lightboxIndex].id)}
              className="p-2 text-white/50 hover:text-white transition-colors"
            >
              <svg 
                className={`w-7 h-7 transition-colors ${favorites.has(displayItems[lightboxIndex].id) ? "text-gold" : ""}`} 
                fill={favorites.has(displayItems[lightboxIndex].id) ? "currentColor" : "none"} 
                viewBox="0 0 24 24" 
                stroke="currentColor" 
                strokeWidth={1.5}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
            <button
              aria-label="Close viewer"
              className="p-2 text-white/50 hover:text-white transition-colors"
              onClick={() => setLightboxIndex(null)}
            >
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Prev */}
          <button
            aria-label="Previous"
            className="absolute left-2 md:left-6 z-50 p-3 text-white/40 hover:text-white disabled:opacity-20 transition-colors"
            onClick={() => setLightboxIndex((p) => (p! > 0 ? p! - 1 : p))}
            disabled={lightboxIndex === 0}
          >
            <svg className="w-8 h-8 md:w-10 md:h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>

          {/* Media */}
          <div className="relative w-full max-w-5xl mx-14 md:mx-24 h-[75vh] md:h-[85vh] flex items-center justify-center">
            {displayItems[lightboxIndex].type === "IMAGE" ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={displayItems[lightboxIndex].signedUrl}
                alt={`Gallery image ${lightboxIndex + 1}`}
                className="max-w-full max-h-full object-contain"
              />
            ) : (
              <video
                src={displayItems[lightboxIndex].signedUrl}
                controls
                autoPlay
                playsInline
                className="max-w-full max-h-full object-contain"
              />
            )}
          </div>

          {/* Next */}
          <button
            aria-label="Next"
            className="absolute right-2 md:right-6 z-50 p-3 text-white/40 hover:text-white disabled:opacity-20 transition-colors"
            onClick={() => setLightboxIndex((p) => (p! < displayItems.length - 1 ? p! + 1 : p))}
            disabled={lightboxIndex === displayItems.length - 1}
          >
            <svg className="w-8 h-8 md:w-10 md:h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Counter */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-zinc-500 font-sans text-xs tracking-widest">
            {lightboxIndex + 1} / {displayItems.length}
          </div>
        </div>
      )}
    </>
  );
}
