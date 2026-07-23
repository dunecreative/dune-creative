"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { formatFileSize } from "@/lib/media";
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


// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────
interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { mediaItems: number };
}

interface Project {
  id: string;
  name: string;
  slug: string;
  isPublic: boolean;
  sortOrder: number;
  coverUrl: string | null;
  createdAt: string;
  category: { id: string; name: string; slug: string };
  _count: { mediaItems: number };
}

interface MediaItem {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  type: "IMAGE" | "VIDEO";
  isPublic: boolean;
  isFeatured: boolean;
  sortOrder: number;
  projectId: string | null;
  portfolioCategoryId: string | null;
  fileSize?: number;
}

interface Props {
  categories: Category[];
  initialProjects: Project[];
}

// ─────────────────────────────────────────────
// Toast
// ─────────────────────────────────────────────
function Toast({ message, type, onDone }: { message: string; type: "success" | "error"; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3000);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className={`fixed bottom-6 right-6 z-50 px-6 py-4 text-sm font-bold uppercase tracking-widest shadow-2xl transition-all ${type === "success" ? "bg-green-600 text-white" : "bg-red-600 text-white"
      }`}>
      {message}
    </div>
  );
}


function SortableMediaItem({
  item,
  project,
  saving,
  previewUrl,
  isCover,
  onTogglePublic,
  onSetCover,
  onDelete,
}: {
  item: MediaItem;
  project: Project;
  saving: boolean;
  previewUrl: string;
  isCover: boolean;
  onTogglePublic: (item: MediaItem) => void;
  onSetCover: (url: string) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`relative bg-zinc-900 border rounded-xl overflow-hidden group ${
        saving ? "opacity-50" : "border-white/10"
      } ${isCover ? "ring-2 ring-gold" : ""} ${isDragging ? "ring-2 ring-gold scale-[1.02]" : ""}`}
    >
      <div className="relative h-40 w-full bg-black cursor-grab active:cursor-grabbing" {...attributes} {...listeners}>
        {item.type === "VIDEO" ? (
          <video src={previewUrl} className="w-full h-full object-cover pointer-events-none" preload="metadata" muted />
        ) : (
          <img src={previewUrl} alt="" className="w-full h-full object-cover pointer-events-none" />
        )}

        {/* Badges */}
        <div className="absolute top-1.5 left-1.5 flex gap-1 pointer-events-none">
          <span className={`text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider ${
            item.isPublic ? "bg-green-600/90 text-white" : "bg-zinc-700/90 text-zinc-300"
          }`}>{item.isPublic ? "Public" : "Hidden"}</span>
        </div>
        <div className="absolute top-1.5 right-1.5 bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white pointer-events-none">
          {item.type}
        </div>
        {isCover && (
          <div className="absolute bottom-1.5 left-1.5 bg-gold text-black text-[9px] font-bold px-1.5 py-0.5 uppercase pointer-events-none">Cover</div>
        )}

        {/* Hover actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors pointer-events-none" />
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onTogglePublic(item); }}
            disabled={saving}
            title={item.isPublic ? "Make Hidden" : "Make Public"}
            className="bg-white/10 hover:bg-white/30 text-white p-1.5 rounded-full transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {item.isPublic
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0zm-9.55-2.48A9.96 9.96 0 0112 7c2.52 0 4.83.93 6.55 2.45M2.45 9.55A9.96 9.96 0 0012 17c2.52 0 4.83-.93 6.55-2.45" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
              }
            </svg>
          </button>
          {!isCover && (
            <button
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); onSetCover(previewUrl); }}
              title="Set as Cover"
              className="bg-gold/80 hover:bg-gold text-black p-1.5 rounded-full transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </button>
          )}
          <button
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
            disabled={saving}
            className="bg-red-600/80 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
      <div className="p-2 text-[10px] text-zinc-600 uppercase tracking-wider">
        {item.fileSize != null ? formatFileSize(item.fileSize) : ""}
      </div>
    </div>
  );
}

function SortableProjectCard({
  project,
  saving,
  onSelect,
  onTogglePublic,
  onDelete,
}: {
  project: Project;
  saving: boolean;
  onSelect: (project: Project) => void;
  onTogglePublic: (project: Project) => void;
  onDelete: (project: Project) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: project.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-zinc-900 border rounded-xl overflow-hidden flex flex-col group transition-all ${
        saving ? "opacity-50 border-white/10" : isDragging ? "border-gold scale-[1.02]" : "border-white/10 hover:border-white/30"
      }`}
    >
      {/* Cover */}
      <button
        className="relative h-52 w-full bg-zinc-800 overflow-hidden cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
        title="Drag to reorder"
      >
        {project.coverUrl ? (
          <img
            src={project.coverUrl}
            alt={project.name}
            className="w-full h-full object-cover pointer-events-none transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-zinc-600 gap-2 pointer-events-none">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span className="text-xs uppercase tracking-widest">No cover</span>
          </div>
        )}
        {/* Badges */}
        <div className="absolute top-2 left-2 pointer-events-none">
          <span className={`text-[9px] font-bold px-1.5 py-0.5 uppercase tracking-wider ${
            project.isPublic ? "bg-green-600/90 text-white" : "bg-zinc-700/90 text-zinc-300"
          }`}>{project.isPublic ? "Public" : "Draft"}</span>
        </div>
        <div className="absolute top-2 right-2 bg-black/70 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white pointer-events-none">
          {project._count.mediaItems} media
        </div>
      </button>

      {/* Info */}
      <div className="p-4 flex flex-col gap-3 flex-1">
        <p className="text-sm font-bold text-white truncate" title={project.name}>
          {project.name}
        </p>

        <div className="flex items-center gap-2 mt-auto">
          <button
            onClick={() => onSelect(project)}
            className="flex-1 py-2 text-[10px] font-bold uppercase tracking-widest border border-white/20 text-zinc-300 hover:bg-white hover:text-black transition-colors"
          >
            Upload Media
          </button>
          <button
            onClick={() => onTogglePublic(project)}
            disabled={saving}
            title={project.isPublic ? "Unpublish" : "Publish"}
            className={`p-2 border transition-colors disabled:opacity-40 ${
              project.isPublic
                ? "border-green-500/50 text-green-400 hover:bg-green-500 hover:text-white"
                : "border-white/20 text-zinc-400 hover:bg-white hover:text-black"
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={
                project.isPublic
                  ? "M15 12a3 3 0 11-6 0 3 3 0 016 0zM2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  : "M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
              } />
            </svg>
          </button>
          <button
            onClick={() => onDelete(project)}
            disabled={saving}
            className="p-2 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white transition-colors disabled:opacity-40"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
// ─────────────────────────────────────────────
// Project Media Panel
// ─────────────────────────────────────────────
function ProjectMediaPanel({ project, onClose, onProjectUpdate }: {
  project: Project;
  onClose: () => void;
  onProjectUpdate: (p: Project) => void;
}) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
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
      showToast("Media reordered");
    } catch (err) {
      showToast("Reorder failed", "error");
    }
  };

  const showToast = (message: string, type: "success" | "error" = "success") =>
    setToast({ message, type });

  // Load project media
  useEffect(() => {
    setLoading(true);
    fetch(`/api/projects/${project.id}`)
      .then((r) => r.json())
      .then((data) => {
        setItems(data.project?.mediaItems || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [project.id]);

  const uploadFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files).filter(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
    );
    if (fileArray.length === 0) return;

    setUploading(true);
    for (const file of fileArray) {
      try {
        const presignedRes = await fetch("/api/media/upload/presigned", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ filename: file.name, contentType: file.type }),
        });
        if (!presignedRes.ok) throw new Error("Failed to get presigned URL");
        const { presignedUrl, key } = await presignedRes.json();

        await fetch(presignedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });

        const finalizeRes = await fetch("/api/media/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            key,
            type: file.type.startsWith("video/") ? "VIDEO" : "IMAGE",
            fileSize: file.size,
            isPublic: true,
            isFeatured: false,
            sortOrder: items.length,
            projectId: project.id,
            portfolioCategoryId: project.category.id,
          }),
        });

        const data = await finalizeRes.json();
        if (finalizeRes.ok) {
          setItems((prev) => [...prev, data.mediaItem]);
          // Update project cover if first media
          if (items.length === 0 && !project.coverUrl) {
            const coverUrl = data.mediaItem.thumbnailUrl || data.mediaItem.url;
            await fetch(`/api/projects/${project.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ coverUrl }),
            });
            onProjectUpdate({ ...project, coverUrl });
          }
        } else {
          showToast(data.error || "Upload failed", "error");
        }
      } catch (err: any) {
        showToast(err.message || "Upload error", "error");
      }
    }
    setUploading(false);
    showToast(`${fileArray.length} file(s) uploaded`);
  }, [items, project, onProjectUpdate]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this media item?")) return;
    setSavingIds((prev) => new Set(prev).add(id));
    try {
      const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((prev) => prev.filter((i) => i.id !== id));
        showToast("Deleted");
      }
    } finally {
      setSavingIds((prev) => { const s = new Set(prev); s.delete(id); return s; });
    }
  };

  const handleTogglePublic = async (item: MediaItem) => {
    setSavingIds((prev) => new Set(prev).add(item.id));
    try {
      const res = await fetch(`/api/media/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !item.isPublic }),
      });
      const data = await res.json();
      if (res.ok) setItems((prev) => prev.map((i) => i.id === item.id ? data.mediaItem : i));
    } finally {
      setSavingIds((prev) => { const s = new Set(prev); s.delete(item.id); return s; });
    }
  };

  const handleSetCover = async (url: string) => {
    await fetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ coverUrl: url }),
    });
    onProjectUpdate({ ...project, coverUrl: url });
    showToast("Cover updated");
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/90 flex flex-col overflow-hidden">
      {toast && <Toast message={toast.message} type={toast.type} onDone={() => setToast(null)} />}

      {/* Header */}
      <div className="flex items-center justify-between px-8 py-5 border-b border-white/10 shrink-0 bg-zinc-950">
        <div>
          <p className="text-xs uppercase tracking-widest text-zinc-500 mb-1">Project Media</p>
          <h2 className="font-editorial text-2xl uppercase tracking-widest text-white">{project.name}</h2>
          <p className="text-xs text-zinc-500 mt-1">{project.category.name} · {items.length} item(s)</p>
        </div>
        <button onClick={onClose} className="text-zinc-400 hover:text-white transition-colors p-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        {/* Upload zone */}
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${isDragOver ? "border-gold bg-gold/5" : "border-white/20 bg-zinc-900/30"
            }`}
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragOver(false); uploadFiles(e.dataTransfer.files); }}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => { if (e.target.files) uploadFiles(e.target.files); e.target.value = ""; }}
          />
          <div className="flex flex-col items-center gap-3">
            {uploading ? (
              <div className="flex items-center gap-3 text-gold">
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span className="text-sm font-bold uppercase tracking-widest">Uploading…</span>
              </div>
            ) : (
              <>
                <p className="text-sm text-zinc-300">Drag & drop images or videos here</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-6 py-2 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-gold transition-colors"
                >
                  Select Files
                </button>
              </>
            )}
          </div>
        </div>

        {/* Media grid */}
        {loading ? (
          <div className="text-center text-zinc-500 py-12">Loading…</div>
        ) : items.length === 0 ? (
          <div className="text-center text-zinc-600 py-12 border border-white/5 bg-zinc-900/30">
            No media yet. Upload files above.
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={items.map((i) => i.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {items.map((item) => {
                  const previewUrl = item.thumbnailUrl || item.url;
                  return (
                    <SortableMediaItem
                      key={item.id}
                      item={item}
                      project={project}
                      saving={savingIds.has(item.id)}
                      previewUrl={previewUrl}
                      isCover={project.coverUrl === previewUrl || project.coverUrl === item.url}
                      onTogglePublic={handleTogglePublic}
                      onSetCover={handleSetCover}
                      onDelete={handleDelete}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Create Project Modal
// ─────────────────────────────────────────────
function CreateProjectModal({ categories, onClose, onCreate }: {
  categories: Category[];
  onClose: () => void;
  onCreate: (project: Project) => void;
}) {
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !categoryId) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), categoryId, isPublic: false }),
      });
      const data = await res.json();
      if (res.ok) {
        onCreate(data.project);
        onClose();
      } else {
        setError(typeof data.error === "string" ? data.error : "Failed to create project");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-white/10 p-8 w-full max-w-md">
        <h3 className="font-editorial text-2xl uppercase tracking-widest mb-6 text-white">New Project</h3>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Project Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-black/50 border border-white/10 text-white px-4 py-3 text-sm font-sans focus:border-gold focus:outline-none"
              placeholder="e.g. Summer Collection 2024"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2">Category</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full bg-black/50 border border-white/10 text-white px-4 py-3 text-sm font-sans focus:border-gold focus:outline-none"
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-gold transition-colors disabled:opacity-50"
            >
              {loading ? "Creating…" : "Create Project"}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-white/20 text-zinc-400 text-xs font-bold uppercase tracking-widest hover:text-white hover:border-white/50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────
export default function AdminPortfolioManager({ categories, initialProjects }: Props) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [savingId, setSavingId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEndProject = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = projects.findIndex((p) => p.id === active.id);
    const newIndex = projects.findIndex((p) => p.id === over.id);

    const newProjects = arrayMove(projects, oldIndex, newIndex).map((p, index) => ({
      ...p,
      sortOrder: index,
    }));

    setProjects(newProjects);

    try {
      await fetch("/api/projects/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: newProjects.map((p) => ({ id: p.id, sortOrder: p.sortOrder })),
        }),
      });
      showToast("Projects reordered");
    } catch (err) {
      showToast("Reorder failed", "error");
    }
  };

  const showToast = (message: string, type: "success" | "error" = "success") =>
    setToast({ message, type });

  const handleTogglePublic = async (project: Project) => {
    setSavingId(project.id);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublic: !project.isPublic }),
      });
      const data = await res.json();
      if (res.ok) {
        setProjects((prev) => prev.map((p) => p.id === project.id ? data.project : p));
        showToast(data.project.isPublic ? "Project published" : "Project hidden");
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!confirm(`Delete project "${project.name}"? This will also remove all its media items.`)) return;
    setSavingId(project.id);
    try {
      // First set all media items projectId to null, then delete project
      const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== project.id));
        showToast("Project deleted");
      } else {
        showToast("Failed to delete", "error");
      }
    } finally {
      setSavingId(null);
    }
  };

  const handleProjectUpdate = (updatedProject: Project) => {
    setProjects((prev) => prev.map((p) => p.id === updatedProject.id ? updatedProject : p));
    if (selectedProject?.id === updatedProject.id) setSelectedProject(updatedProject);
  };

  const filteredProjects = filterCategory === "all"
    ? projects
    : projects.filter((p) => p.category.id === filterCategory);

  const grouped = categories.map((cat) => ({
    ...cat,
    projects: filteredProjects.filter((p) => p.category.id === cat.id),
  })).filter((cat) => filterCategory === "all" || cat.id === filterCategory);

  return (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onDone={() => setToast(null)} />}

      {selectedProject && (
        <ProjectMediaPanel
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onProjectUpdate={handleProjectUpdate}
        />
      )}

      {showCreateModal && (
        <CreateProjectModal
          categories={categories}
          onClose={() => setShowCreateModal(false)}
          onCreate={(project) => {
            setProjects((prev) => [project, ...prev]);
            showToast("Project created!");
          }}
        />
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">Filter:</span>
          <button
            onClick={() => setFilterCategory("all")}
            className={`px-4 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors ${filterCategory === "all" ? "bg-white text-black" : "border border-white/20 text-zinc-400 hover:text-white hover:border-white/50"
              }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id)}
              className={`px-4 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors ${filterCategory === cat.id ? "bg-white text-black" : "border border-white/20 text-zinc-400 hover:text-white hover:border-white/50"
                }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-gold text-black text-xs font-bold uppercase tracking-widest hover:bg-[#b8912a] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Project
        </button>
      </div>

      {/* Project cards grouped by category */}
      {projects.length === 0 ? (
        <div className="border border-white/5 bg-zinc-900/30 p-16 text-center">
          <p className="text-zinc-500 mb-6">No projects yet. Create your first project to get started.</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-8 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-gold transition-colors"
          >
            Create First Project
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {grouped.map((cat) => (
            cat.projects.length > 0 && (
              <div key={cat.id}>
                <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-zinc-500 mb-4 pb-3 border-b border-white/10">
                  {cat.name} · {cat.projects.length} project{cat.projects.length !== 1 ? "s" : ""}
                </h3>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEndProject}>
                  <SortableContext items={cat.projects.map(p => p.id)} strategy={rectSortingStrategy}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {cat.projects.map((project) => (
                        <SortableProjectCard
                          key={project.id}
                          project={project}
                          saving={savingId === project.id}
                          onSelect={setSelectedProject}
                          onTogglePublic={handleTogglePublic}
                          onDelete={handleDelete}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              </div>
            )
          ))}
        </div>
      )}

      <p className="text-xs text-zinc-600 uppercase tracking-widest mt-8 text-center">
        Click a project card to manage its media · Toggle visibility with the eye icon · Drag to reorder
      </p>
    </>
  );
}
