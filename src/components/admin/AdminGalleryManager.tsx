"use client";

import React, { useState, useRef, useCallback } from "react";
import { formatFileSize } from "@/lib/media";
import Lightbox, { LightboxMedia } from "../Lightbox";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

/** Build a server-proxied URL for an admin media item so MinIO URLs load in the browser */
function adminImgUrl(mediaId: string) {
  return `/api/admin/media/${mediaId}/image`;
}

interface MediaItem {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  type: "IMAGE" | "VIDEO";
  isFeatured: boolean;
  sortOrder: number;
  fileSize?: number;
  isFavorited?: boolean;
}

interface Props {
  galleryId: string;
  initialItems: MediaItem[];
}

function SortableMediaItem({
  item,
  onDelete,
  saving,
  isSelected,
  onToggleSelect,
  onPreview,
}: {
  item: MediaItem;
  onDelete: (id: string) => Promise<void>;
  saving: boolean;
  isSelected: boolean;
  onToggleSelect: (id: string) => void;
  onPreview: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  const proxyUrl = adminImgUrl(item.id);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-zinc-900 border ${
        isDragging ? "border-gold scale-[1.02]" : "border-white/10"
      } rounded-xl overflow-hidden flex flex-col relative ${saving ? "opacity-60" : ""}`}
    >
      <div
        className="relative h-52 w-full bg-black group/preview"
      >
        {/* Checkbox for bulk selection */}
        <div className="absolute top-2 left-2 z-20">
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => onToggleSelect(item.id)}
            className="w-5 h-5 accent-gold cursor-pointer drop-shadow-md"
          />
        </div>
        
        {/* Drag handle */}
        <div
          {...attributes}
          {...listeners}
          className="absolute top-2 right-2 z-20 bg-black/60 p-1.5 rounded cursor-grab active:cursor-grabbing text-white/70 hover:text-white transition-colors"
          title="Drag to reorder"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
          </svg>
        </div>
        
        {/* Preview Button (Overlay) */}
        <div 
          onClick={() => onPreview(item.id)}
          className="absolute inset-0 z-10 flex items-center justify-center opacity-0 group-hover/preview:opacity-100 transition-opacity bg-black/40 cursor-pointer"
        >
          <div className="bg-white/20 p-3 rounded-full text-white backdrop-blur-sm">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
        </div>
        {item.type === "VIDEO" && !item.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <video src={proxyUrl} className="object-cover w-full h-full" preload="metadata" muted />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={proxyUrl} alt="" className="object-cover w-full h-full" loading="lazy" />
        )}
        <div className="absolute inset-0 bg-black/0 group-hover/preview:bg-black/30 transition-colors" />

        <div className="absolute bottom-2 right-2 flex flex-col gap-1 items-end pointer-events-none z-20">
          <div className="bg-black/70 px-1.5 py-0.5 rounded text-white text-[9px] font-bold uppercase">
            {item.type}
          </div>
          {item.isFavorited && (
            <div className="bg-black/70 p-1 rounded-full text-gold">
              <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
          )}
        </div>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {item.fileSize != null && (
          <p className="text-[10px] text-zinc-600 uppercase tracking-wider">
            {formatFileSize(item.fileSize)}
          </p>
        )}

        <button
          type="button"
          onClick={() => onDelete(item.id)}
          disabled={saving}
          className="text-red-500 hover:text-red-400 text-xs tracking-widest font-bold uppercase transition-colors disabled:opacity-40"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default function AdminGalleryManager({ galleryId, initialItems }: Props) {
  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [uploadQueue, setUploadQueue] = useState<{ name: string; status: "pending" | "uploading" | "done" | "error"; error?: string }[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);

    const newItems = arrayMove(items, oldIndex, newIndex).map((item, index) => ({
      ...item,
      sortOrder: index,
    }));

    setItems(newItems);

    try {
      await fetch("/api/media/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: newItems.map((item) => ({ id: item.id, sortOrder: item.sortOrder })),
        }),
      });
    } catch (err) {
      console.error("Reorder failed", err);
    }
  };

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files).filter(
        (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
      );
      if (fileArray.length === 0) return;

      const newQueueItems = fileArray.map((f) => ({ name: f.name, status: "pending" as const }));
      setUploadQueue((prev) => [...prev, ...newQueueItems]);

      for (const file of fileArray) {
        setUploadQueue((prev) =>
          prev.map((q) => (q.name === file.name ? { ...q, status: "uploading" } : q))
        );

        try {
          const fileType = file.type || "application/octet-stream";

          // 1. Get presigned URL
          const presignedRes = await fetch("/api/media/upload/presigned", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ filename: file.name, contentType: fileType }),
          });

          if (!presignedRes.ok) throw new Error("Failed to get presigned URL");
          const { presignedUrl, key } = await presignedRes.json();

          // 2. Upload directly to S3
          const s3Res = await fetch(presignedUrl, {
            method: "PUT",
            headers: { "Content-Type": fileType },
            body: file,
          });
          
          if (!s3Res.ok) throw new Error("S3 Upload failed");

          // 3. Finalize upload
          const finalizeRes = await fetch("/api/media/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              key,
              type: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
              fileSize: file.size,
              isPublic: false,
              isFeatured: false,
              sortOrder: items.length,
              galleryId: galleryId,
            }),
          });

          const data = await finalizeRes.json();
          if (finalizeRes.ok) {
            setItems((prev) => [...prev, data.mediaItem]);
            setUploadQueue((prev) =>
              prev.map((q) => (q.name === file.name ? { ...q, status: "done" } : q))
            );
          } else {
            setUploadQueue((prev) =>
              prev.map((q) =>
                q.name === file.name ? { ...q, status: "error", error: data.error } : q
              )
            );
          }
        } catch (err: any) {
          setUploadQueue((prev) =>
            prev.map((q) =>
              q.name === file.name ? { ...q, status: "error", error: err.message } : q
            )
          );
        }
      }

      setTimeout(() => {
        setUploadQueue((prev) => prev.filter((q) => q.status !== "done"));
      }, 5000);
    },
    [galleryId, items.length]
  );

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map(i => i.id)));
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedIds.size} item(s)?\nThis cannot be undone.`)) return;

    const idsToDelete = Array.from(selectedIds);
    setSavingIds((prev) => new Set([...prev, ...idsToDelete]));

    try {
      // Delete sequentially or Promise.all. Since we don't have a bulk delete endpoint, Promise.all is fine.
      await Promise.all(
        idsToDelete.map(id => fetch(`/api/media/${id}`, { method: "DELETE" }))
      );
      setItems((prev) => prev.filter((i) => !selectedIds.has(i.id)));
      setSelectedIds(new Set());
    } catch (err) {
      console.error(err);
      alert("Some items failed to delete. Please refresh and try again.");
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        idsToDelete.forEach(id => next.delete(id));
        return next;
      });
    }
  };

  const handlePreview = (id: string) => {
    const idx = items.findIndex(i => i.id === id);
    if (idx !== -1) setLightboxIndex(idx);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    setSavingIds((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
      if (res.ok) setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      console.error(err);
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  return (
    <div className="space-y-6">
      <div
        className={`border-2 border-dashed ${
          isDragOver ? "border-gold bg-white/5" : "border-white/20 bg-zinc-900/30"
        } rounded-xl p-10 text-center transition-all`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          uploadFiles(e.dataTransfer.files);
        }}
      >
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
            <svg className="w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-sans text-zinc-300">Drag and drop images or videos here</p>
            <p className="text-xs text-zinc-500 font-sans mt-1">or click to select files</p>
          </div>
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            className="hidden"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files) uploadFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 px-6 py-2 bg-white text-black text-[10px] font-bold tracking-widest uppercase hover:bg-gold transition-colors"
          >
            Select Files
          </button>
        </div>
      </div>

      {uploadQueue.length > 0 && (
        <div className="bg-zinc-900 border border-white/10 p-4 space-y-2 max-h-60 overflow-y-auto">
          {uploadQueue.map((q, i) => (
            <div key={i} className="flex justify-between items-center text-xs font-sans p-2 bg-black/50 border border-white/5">
              <span className="truncate max-w-[200px] text-zinc-300">{q.name}</span>
              <span
                className={`${
                  q.status === "uploading"
                    ? "text-gold"
                    : q.status === "error"
                    ? "text-red-500"
                    : q.status === "done"
                    ? "text-green-500"
                    : "text-zinc-500"
                } font-mono`}
              >
                {q.status.toUpperCase()}
                {q.error && ` - ${q.error}`}
              </span>
            </div>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <div className="p-8 text-center border border-white/5 bg-zinc-900/30">
          <p className="text-zinc-500 text-sm font-sans">No media uploaded to this gallery yet.</p>
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 bg-zinc-900/50 p-4 border border-white/5 rounded-lg">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer text-sm font-sans text-zinc-300 hover:text-white transition-colors select-none">
                <input
                  type="checkbox"
                  checked={selectedIds.size === items.length && items.length > 0}
                  onChange={handleSelectAll}
                  className="w-4 h-4 accent-gold bg-black/50 border-white/10"
                />
                Select All
              </label>
              {selectedIds.size > 0 && (
                <button
                  onClick={handleBulkDelete}
                  disabled={savingIds.size > 0}
                  className="text-red-500 hover:text-red-400 text-xs font-bold uppercase tracking-widest transition-colors disabled:opacity-50"
                >
                  Delete Selected ({selectedIds.size})
                </button>
              )}
            </div>
            
            <label className="flex items-center gap-2 cursor-pointer text-sm font-sans text-zinc-400 hover:text-white transition-colors select-none">
              <input
                type="checkbox"
                checked={showFavoritesOnly}
                onChange={(e) => setShowFavoritesOnly(e.target.checked)}
                className="w-4 h-4 accent-gold bg-black/50 border-white/10"
              />
              Show Favorites Only
            </label>
          </div>
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.filter(i => !showFavoritesOnly || i.isFavorited).map((i) => i.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {items.filter(i => !showFavoritesOnly || i.isFavorited).map((item) => (
                  <SortableMediaItem
                    key={item.id}
                    item={item}
                    saving={savingIds.has(item.id)}
                    onDelete={handleDelete}
                    isSelected={selectedIds.has(item.id)}
                    onToggleSelect={toggleSelect}
                    onPreview={handlePreview}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </>
      )}
      {lightboxIndex !== null && (
        <Lightbox
          items={items.map((item) => ({
            id: item.id,
            url: adminImgUrl(item.id),
            type: item.type,
          }))}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(newIndex) => setLightboxIndex(newIndex)}
        />
      )}
    </div>
  );
}
