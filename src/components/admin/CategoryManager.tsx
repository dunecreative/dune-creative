"use client";

import React, { useState } from "react";

interface Category {
  id: string;
  name: string;
  slug: string;
  _count?: { mediaItems: number };
}

interface Props {
  categories: Category[];
  onCategoriesChange: (categories: Category[]) => void;
  onNotify: (message: string, type: "success" | "error") => void;
}

export default function CategoryManager({
  categories,
  onCategoriesChange,
  onNotify,
}: Props) {
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        onNotify(data.error || "Failed to create category", "error");
        return;
      }

      onCategoriesChange([...categories, data.category].sort((a, b) => a.name.localeCompare(b.name)));
      setNewName("");
      onNotify(`Category "${data.category.name}" created`, "success");
    } catch {
      onNotify("Failed to create category", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (category: Category) => {
    const count = category._count?.mediaItems ?? 0;
    if (count > 0) {
      onNotify(
        `Cannot delete "${category.name}" — ${count} item(s) assigned. Reassign them first.`,
        "error"
      );
      return;
    }

    if (!confirm(`Delete category "${category.name}"?`)) return;

    try {
      const res = await fetch(`/api/categories/${category.id}`, { method: "DELETE" });
      const data = await res.json();

      if (!res.ok) {
        onNotify(data.error || "Failed to delete category", "error");
        return;
      }

      onCategoriesChange(categories.filter((c) => c.id !== category.id));
      onNotify(`Category "${category.name}" deleted`, "success");
    } catch {
      onNotify("Failed to delete category", "error");
    }
  };

  return (
    <div className="mb-10 bg-zinc-900/50 border border-white/10 rounded-xl overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-4 text-left hover:bg-white/5 transition-colors"
      >
        <div>
          <h3 className="font-editorial text-lg uppercase tracking-widest">Categories</h3>
          <p className="text-zinc-500 text-xs mt-1">
            {categories.length} categor{categories.length === 1 ? "y" : "ies"} — used for portfolio filtering
          </p>
        </div>
        <span className="text-zinc-400 text-sm">{expanded ? "▲" : "▼"}</span>
      </button>

      {expanded && (
        <div className="px-6 pb-6 border-t border-white/10 pt-4">
          <form onSubmit={handleCreate} className="flex gap-3 mb-4">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="New category name (e.g. Weddings)"
              className="flex-1 bg-black border border-white/10 px-4 py-2 text-sm text-white outline-none focus:border-gold"
              minLength={2}
              maxLength={50}
            />
            <button
              type="submit"
              disabled={loading || newName.trim().length < 2}
              className="px-5 py-2 bg-white text-black text-xs font-bold tracking-widest uppercase hover:bg-gold transition-colors disabled:opacity-40"
            >
              {loading ? "Adding..." : "Add"}
            </button>
          </form>

          {categories.length === 0 ? (
            <p className="text-zinc-500 text-sm">No categories yet. Run `npm run seed-categories` or add one above.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <li
                  key={cat.id}
                  className="flex items-center gap-2 bg-black border border-white/10 px-3 py-1.5 text-xs"
                >
                  <span className="text-white font-medium">{cat.name}</span>
                  <span className="text-zinc-600">/{cat.slug}</span>
                  {cat._count && (
                    <span className="text-zinc-500">({cat._count.mediaItems})</span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    className="text-red-500/70 hover:text-red-400 ml-1"
                    title="Delete category"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
