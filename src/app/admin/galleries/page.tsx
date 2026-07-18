"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Gallery {
  id: string;
  galleryCode: string;
  title: string;
  clientName: string;
  isActive: boolean;
  createdAt: string;
  _count: {
    mediaItems: number;
    accessLogs: number;
  };
}

export default function AdminGalleriesPage() {
  const [galleries, setGalleries] = useState<Gallery[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchGalleries();
  }, []);

  const fetchGalleries = async () => {
    try {
      const res = await fetch("/api/galleries");
      const data = await res.json();
      if (data.galleries) {
        setGalleries(data.galleries);
      }
    } catch (err) {
      console.error("Failed to fetch galleries", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete the gallery "${title}"? This cannot be undone.`)) return;
    
    try {
      const res = await fetch(`/api/galleries/${id}`, { method: "DELETE" });
      if (res.ok) {
        setGalleries((prev) => prev.filter((g) => g.id !== id));
      } else {
        alert("Failed to delete gallery");
      }
    } catch (err) {
      console.error("Delete error", err);
      alert("Error deleting gallery");
    }
  };

  return (
    <div className="p-8 lg:p-12">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-2">
            Phase 6
          </p>
          <h1 className="font-editorial text-4xl tracking-wide uppercase mb-2">
            Private Galleries
          </h1>
          <p className="text-zinc-400 font-sans leading-relaxed max-w-2xl">
            Manage private client galleries with secure access codes, passwords, and custom download permissions.
          </p>
        </div>
        <Link
          href="/admin/galleries/new"
          className="inline-block px-6 py-3 bg-white text-black text-xs font-bold tracking-widest uppercase hover:bg-gold transition-colors whitespace-nowrap"
        >
          + Create Gallery
        </Link>
      </header>

      {loading ? (
        <div className="text-zinc-500 text-sm font-sans">Loading galleries...</div>
      ) : galleries.length === 0 ? (
        <div className="bg-zinc-900/50 border border-white/10 p-12 text-center">
          <p className="text-zinc-500 font-sans mb-6">No private galleries have been created yet.</p>
          <Link
            href="/admin/galleries/new"
            className="inline-block px-6 py-3 border border-white/20 text-white text-xs font-bold tracking-widest uppercase hover:bg-white hover:text-black transition-colors"
          >
            Create Your First Gallery
          </Link>
        </div>
      ) : (
        <div className="bg-zinc-900/50 border border-white/10 overflow-x-auto">
          <table className="w-full text-left text-sm font-sans">
            <thead className="bg-black/50 border-b border-white/10">
              <tr>
                <th className="px-6 py-4 font-semibold text-zinc-300">Status</th>
                <th className="px-6 py-4 font-semibold text-zinc-300">Title</th>
                <th className="px-6 py-4 font-semibold text-zinc-300">Client</th>
                <th className="px-6 py-4 font-semibold text-zinc-300">Code</th>
                <th className="px-6 py-4 font-semibold text-zinc-300">Items</th>
                <th className="px-6 py-4 font-semibold text-zinc-300">Created</th>
                <th className="px-6 py-4 font-semibold text-zinc-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {galleries.map((gallery) => (
                <tr key={gallery.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-2 py-1 text-[10px] font-bold tracking-widest uppercase rounded-sm ${
                        gallery.isActive ? "bg-green-950/50 text-green-400" : "bg-red-950/50 text-red-400"
                      }`}
                    >
                      {gallery.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-medium text-white">{gallery.title}</td>
                  <td className="px-6 py-4 text-zinc-400">{gallery.clientName}</td>
                  <td className="px-6 py-4 font-mono text-xs text-gold">{gallery.galleryCode}</td>
                  <td className="px-6 py-4 text-zinc-400">{gallery._count.mediaItems}</td>
                  <td className="px-6 py-4 text-zinc-500 text-xs">
                    {new Date(gallery.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => router.push(`/admin/galleries/${gallery.id}`)}
                        className="text-xs font-bold uppercase tracking-widest text-zinc-400 hover:text-white transition-colors"
                      >
                        Manage
                      </button>
                      <button
                        onClick={() => handleDelete(gallery.id, gallery.title)}
                        className="text-xs font-bold uppercase tracking-widest text-red-500/70 hover:text-red-500 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
