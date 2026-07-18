"use client";

import React, { useState, useRef, useCallback, useMemo } from "react";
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
import CategoryManager from "@/components/admin/CategoryManager";
import { formatFileSize } from "@/lib/media";

interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { mediaItems: number };
}

interface MediaItem {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  type: "IMAGE" | "VIDEO";
  isPublic: boolean;
  isFeatured: boolean;
  sortOrder: number;
  portfolioCategoryId: string | null;
  fileSize?: number;
  portfolioCategory?: { id: string; name: string; slug: string } | null;
}

interface Props {
  initialItems: MediaItem[];
  categories: Category[];
}

type FilterTab = "all" | "public" | "private" | "featured" | "video";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error";
}

function SortableMediaItem({
  item,
  categories,
  onUpdate,
  onDelete,
  onPreview,
  saving,
}: {
  item: MediaItem;
  categories: Category[];
  onUpdate: (id: string, updates: Partial<MediaItem>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onPreview: (item: MediaItem) => void;
  saving: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  const previewUrl = item.thumbnailUrl || item.url;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-zinc-900 border ${
        isDragging ? "border-gold scale-[1.02]" : "border-white/10"
      } rounded-xl overflow-hidden flex flex-col relative ${saving ? "opacity-60" : ""}`}
    >
      <div
        className="relative h-52 w-full bg-black cursor-grab active:cursor-grabbing group/preview"
        {...attributes}
        {...listeners}
        suppressHydrationWarning
      >
        {item.type === "VIDEO" && !item.thumbnailUrl ? (
          <video src={previewUrl} className="w-full h-full object-cover" preload="metadata" muted />
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={previewUrl} alt="" className="w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-black/0 group-hover/preview:bg-black/30 transition-colors" />

        <div className="absolute top-2 left-2 flex gap-1">
          {item.isPublic && (
            <span className="bg-green-600/90 text-white text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider">
              Public
            </span>
          )}
          {item.isFeatured && (
            <span className="bg-gold/90 text-black text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider">
              Featured
            </span>
          )}
        </div>

        <div className="absolute top-2 right-2 bg-black/70 px-1.5 py-0.5 rounded text-white text-[9px] font-bold uppercase">
          {item.type}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(item);
          }}
          className="absolute bottom-2 right-2 bg-black/70 hover:bg-gold hover:text-black text-white text-[9px] font-bold px-2 py-1 uppercase tracking-wider opacity-0 group-hover/preview:opacity-100 transition-all"
        >
          Preview
        </button>
      </div>

      <div className="p-4 flex flex-col gap-3">
        {item.fileSize != null && (
          <p className="text-[10px] text-zinc-600 uppercase tracking-wider">
            {formatFileSize(item.fileSize)}
          </p>
        )}

        <select
          value={item.portfolioCategoryId || ""}
          onChange={(e) =>
            onUpdate(item.id, { portfolioCategoryId: e.target.value || null })
          }
          disabled={saving}
          className="w-full bg-black border border-white/10 text-xs p-2 text-white outline-none focus:border-gold disabled:opacity-50"
        >
          <option value="">No Category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <div className="flex items-center justify-between text-xs tracking-wider uppercase font-semibold">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={item.isPublic}
              onChange={(e) => onUpdate(item.id, { isPublic: e.target.checked })}
              disabled={saving}
              className="accent-gold"
            />
            Public
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={item.isFeatured}
              onChange={(e) => onUpdate(item.id, { isFeatured: e.target.checked })}
              disabled={saving}
              className="accent-gold"
            />
            Featured
          </label>
        </div>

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

export default function AdminPortfolioManager({ initialItems, categories: initialCategories }: Props) {
  const [items, setItems] = useState<MediaItem[]>(initialItems);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [uploadQueue, setUploadQueue] = useState<{ name: string; status: "pending" | "uploading" | "done" | "error"; error?: string }[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [filter, setFilter] = useState<FilterTab>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [defaultCategoryId, setDefaultCategoryId] = useState<string>("");
  const [defaultPublic, setDefaultPublic] = useState(false);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastId = useRef(0);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const notify = useCallback((message: string, type: "success" | "error") => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filter === "public" && !item.isPublic) return false;
      if (filter === "private" && item.isPublic) return false;
      if (filter === "featured" && !item.isFeatured) return false;
      if (filter === "video" && item.type !== "VIDEO") return false;
      if (categoryFilter !== "all" && item.portfolioCategoryId !== categoryFilter) return false;
      return true;
    });
  }, [items, filter, categoryFilter]);

  const stats = useMemo(
    () => ({
      total: items.length,
      public: items.filter((i) => i.isPublic).length,
      featured: items.filter((i) => i.isFeatured).length,
      videos: items.filter((i) => i.type === "VIDEO").length,
    }),
    [items]
  );

  const uploadFiles = useCallback(
    async (files: FileList | File[]) => {
      const fileArray = Array.from(files);
      if (fileArray.length === 0) return;

      setUploadQueue(fileArray.map((f) => ({ name: f.name, status: "pending" as const })));

      let successCount = 0;
      let sortBase = items.length;

      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        setUploadQueue((prev) =>
          prev.map((q, idx) => (idx === i ? { ...q, status: "uploading" } : q))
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

          // 2. Upload to S3 directly
          const s3Res = await fetch(presignedUrl, {
            method: "PUT",
            headers: { "Content-Type": fileType },
            body: file,
          });
          if (!s3Res.ok) throw new Error("S3 Upload failed");

          // 3. Finalize
          const finalizeRes = await fetch("/api/media/upload", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              key,
              type: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
              fileSize: file.size,
              isPublic: defaultPublic,
              isFeatured: false,
              sortOrder: sortBase + i,
              portfolioCategoryId: defaultCategoryId || null,
            })
          });
          const data = await finalizeRes.json();

          if (!finalizeRes.ok) {
            setUploadQueue((prev) =>
              prev.map((q, idx) =>
                idx === i ? { ...q, status: "error", error: data.error || "Finalize failed" } : q
              )
            );
            notify(`${file.name}: ${data.error || "Finalize failed"}`, "error");
            continue;
          }

          setItems((prev) => [...prev, data.mediaItem]);
          setUploadQueue((prev) =>
            prev.map((q, idx) => (idx === i ? { ...q, status: "done" } : q))
          );
          successCount++;
        } catch (err) {
          console.error(err);
          setUploadQueue((prev) =>
            prev.map((q, idx) =>
              idx === i ? { ...q, status: "error", error: "Network error" } : q
            )
          );
          notify(`${file.name}: Network error`, "error");
        }
      }

      if (successCount > 0) {
        notify(
          `${successCount} file${successCount > 1 ? "s" : ""} uploaded successfully`,
          "success"
        );
      }

      setTimeout(() => setUploadQueue([]), 3000);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [items.length, defaultCategoryId, defaultPublic, notify]
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    if (filter !== "all" || categoryFilter !== "all") {
      notify("Clear all filters to reorder items", "error");
      return;
    }

    const oldIndex = items.findIndex((i) => i.id === active.id);
    const newIndex = items.findIndex((i) => i.id === over.id);
    const newItems = arrayMove(items, oldIndex, newIndex).map((item, index) => ({
      ...item,
      sortOrder: index,
    }));

    const previous = items;
    setItems(newItems);

    try {
      const res = await fetch("/api/media/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: newItems.map((i) => ({ id: i.id, sortOrder: i.sortOrder })),
        }),
      });
      if (!res.ok) {
        setItems(previous);
        notify("Failed to save new order", "error");
      }
    } catch {
      setItems(previous);
      notify("Failed to save new order", "error");
    }
  };

  const handleUpdate = async (id: string, updates: Partial<MediaItem>) => {
    const previous = items.find((i) => i.id === id);
    if (!previous) return;

    setSavingIds((s) => new Set(s).add(id));
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));

    try {
      const res = await fetch(`/api/media/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();

      if (!res.ok) {
        setItems((prev) => prev.map((item) => (item.id === id ? previous : item)));
        notify(data.error || "Update failed", "error");
        return;
      }

      if (data.mediaItem) {
        setItems((prev) =>
          prev.map((item) => (item.id === id ? { ...item, ...data.mediaItem } : item))
        );
      }
    } catch {
      setItems((prev) => prev.map((item) => (item.id === id ? previous : item)));
      notify("Update failed", "error");
    } finally {
      setSavingIds((s) => {
        const next = new Set(s);
        next.delete(id);
        return next;
      });
    }
  };

  const handleDelete = async (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    if (
      !confirm(
        "Delete this item permanently? It will be removed from Cloudinary and the database."
      )
    ) {
      return;
    }

    const previous = items;
    setItems((prev) => prev.filter((i) => i.id !== id));

    try {
      const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) {
        setItems(previous);
        notify(data.error || "Delete failed", "error");
        return;
      }

      notify("Item deleted", "success");
    } catch {
      setItems(previous);
      notify("Delete failed", "error");
    }
  };

  const filterTabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "public", label: "Public" },
    { key: "private", label: "Private" },
    { key: "featured", label: "Featured" },
    { key: "video", label: "Videos" },
  ];

  return (
    <div className="max-w-7xl mx-auto relative">
      {/* Toasts */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-3 text-sm font-medium shadow-lg pointer-events-auto ${
              t.type === "success"
                ? "bg-green-900/95 text-green-100 border border-green-700"
                : "bg-red-900/95 text-red-100 border border-red-700"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>

      {/* Preview modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-40 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <button
            type="button"
            onClick={() => setPreviewItem(null)}
            className="absolute top-6 right-6 text-white text-2xl hover:text-gold"
          >
            ×
          </button>
          <div
            className="max-w-5xl w-full max-h-[85vh] flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {previewItem.type === "IMAGE" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewItem.url}
                alt=""
                className="max-h-[85vh] w-auto object-contain"
              />
            ) : (
              <video src={previewItem.url} controls autoPlay className="max-h-[85vh] w-full" />
            )}
          </div>
        </div>
      )}

      <CategoryManager
        categories={categories}
        onCategoriesChange={setCategories}
        onNotify={notify}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total", value: stats.total },
          { label: "Public", value: stats.public },
          { label: "Featured", value: stats.featured },
          { label: "Videos", value: stats.videos },
        ].map((s) => (
          <div key={s.label} className="bg-zinc-900/50 border border-white/10 p-4">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">{s.label}</p>
            <p className="font-editorial text-3xl mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Upload zone */}
      <div
        className={`mb-8 border-2 border-dashed rounded-xl p-8 transition-colors bg-zinc-900/30 ${
          isDragOver ? "border-gold bg-gold/5" : "border-white/20 hover:border-white/40"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          if (e.dataTransfer.files.length) uploadFiles(e.dataTransfer.files);
        }}
      >
        <div className="text-center mb-6">
          <h3 className="font-editorial text-2xl uppercase tracking-widest mb-2">Upload Media</h3>
          <p className="text-zinc-500 text-sm">
            Drag & drop multiple files or click to browse · JPG, PNG, WebP · MP4, MOV · Max 30MB
            images / 200MB video
          </p>
        </div>

        <div className="flex flex-wrap gap-4 justify-center items-end mb-6">
          <div>
            <label className="block text-[10px] text-zinc-500 uppercase tracking-widest mb-1">
              Default Category
            </label>
            <select
              value={defaultCategoryId}
              onChange={(e) => setDefaultCategoryId(e.target.value)}
              className="bg-black border border-white/10 text-xs p-2 text-white outline-none focus:border-gold min-w-[160px]"
            >
              <option value="">None</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer pb-2">
            <input
              type="checkbox"
              checked={defaultPublic}
              onChange={(e) => setDefaultPublic(e.target.checked)}
              className="accent-gold"
            />
            Public by default
          </label>
        </div>

        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
          multiple
          className="hidden"
          ref={fileInputRef}
          onChange={(e) => e.target.files && uploadFiles(e.target.files)}
        />
        <div className="text-center">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadQueue.some((q) => q.status === "uploading")}
            className="px-8 py-3 bg-white text-black font-bold tracking-widest uppercase text-xs hover:bg-gold transition-colors disabled:opacity-50"
          >
            {uploadQueue.some((q) => q.status === "uploading") ? "Uploading..." : "Select Files"}
          </button>
        </div>

        {uploadQueue.length > 0 && (
          <ul className="mt-6 max-w-md mx-auto space-y-1">
            {uploadQueue.map((q, i) => (
              <li key={i} className="flex items-center justify-between text-xs text-zinc-400">
                <span className="truncate mr-2">{q.name}</span>
                <span
                  className={
                    q.status === "done"
                      ? "text-green-500"
                      : q.status === "error"
                        ? "text-red-500"
                        : q.status === "uploading"
                          ? "text-gold"
                          : "text-zinc-600"
                  }
                >
                  {q.status === "uploading"
                    ? "Uploading…"
                    : q.status === "done"
                      ? "Done"
                      : q.status === "error"
                        ? q.error || "Failed"
                        : "Waiting"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6 items-center">
        {filterTabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
              filter === tab.key
                ? "bg-gold text-black"
                : "bg-zinc-900 text-zinc-400 hover:text-white border border-white/10"
            }`}
          >
            {tab.label}
          </button>
        ))}

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="ml-auto bg-black border border-white/10 text-xs p-2 text-white outline-none focus:border-gold"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Grid */}
      {filteredItems.length === 0 ? (
        <p className="text-center text-zinc-500 text-sm py-16 border border-dashed border-white/10 rounded-xl">
          {items.length === 0
            ? "No portfolio media yet. Upload your first image or video above."
            : "No items match the current filters."}
        </p>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext
            items={filteredItems.map((i) => i.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredItems.map((item) => (
                <SortableMediaItem
                  key={item.id}
                  item={item}
                  categories={categories}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onPreview={setPreviewItem}
                  saving={savingIds.has(item.id)}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}

      <p className="text-zinc-600 text-[10px] uppercase tracking-widest text-center mt-8">
        Drag cards to reorder · Changes save automatically · Toggle Public to show on /portfolios
      </p>
    </div>
  );
}
