"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function NewGalleryPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{ id: string; code: string; pass: string } | null>(null);

  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [downloadPermission, setDownloadPermission] = useState("NONE");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/galleries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          clientName,
          expiryDate: expiryDate || null,
          downloadPermission,
          resolutionLock: "FULL",
          watermarkEnabled: false,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        // Show the generated password in a modal
        setSuccessData({
          id: data.gallery.id,
          code: data.gallery.galleryCode,
          pass: data.plainPassword,
        });
      } else {
        setError(data.error || "Failed to create gallery");
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full bg-black/50 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-gold transition-colors text-white font-sans";
  const selectClass = "w-full bg-black/50 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-gold transition-colors text-white font-sans appearance-none";

  return (
    <div className="p-8 lg:p-12 max-w-3xl mx-auto">
      <header className="mb-10 border-b border-white/10 pb-6">
        <Link href="/admin/galleries" className="text-zinc-500 hover:text-white text-xs font-bold uppercase tracking-widest mb-4 inline-block">
          ← Back to Galleries
        </Link>
        <h1 className="font-editorial text-4xl tracking-wide uppercase">
          Create Private Gallery
        </h1>
      </header>

      {error && (
        <div className="mb-8 p-4 bg-red-950/50 border border-red-900 text-red-200 text-sm font-sans">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 bg-zinc-900/50 border border-white/10 p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">
              Gallery Title *
            </label>
            <input
              required
              type="text"
              className={inputClass}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Vogue Summer Campaign"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">
              Client Name *
            </label>
            <input
              required
              type="text"
              className={inputClass}
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Vogue India"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">
            Expiry Date (Optional)
          </label>
          <input
            type="date"
            className={inputClass}
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
          <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1">
            Leave blank for no expiration
          </p>
        </div>

        <div className="pt-4 border-t border-white/10">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">
              Download Permission
            </label>
            <select
              className={selectClass}
              value={downloadPermission}
              onChange={(e) => setDownloadPermission(e.target.value)}
            >
              <option value="NONE">View Only (No Download)</option>
              <option value="FULL">View and Download (All or Selected)</option>
            </select>
          </div>
        </div>

        <div className="pt-8 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-4 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating..." : "Create Gallery"}
          </button>
        </div>
      </form>

      {/* Success Modal */}
      {successData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-gold/30 p-8 max-w-lg w-full text-center space-y-8 shadow-2xl relative">
            <div>
              <h2 className="text-2xl font-editorial tracking-widest text-gold uppercase mb-2">
                Gallery Created
              </h2>
              <p className="text-zinc-400 text-sm font-sans">
                Please save these credentials now. The password will <strong className="text-white">never</strong> be shown in plain text again.
              </p>
            </div>

            <div className="space-y-4 text-left font-sans">
              <div className="bg-black/50 border border-white/10 p-4">
                <p className="text-xs text-zinc-500 uppercase tracking-widest mb-1 font-bold">Gallery Code</p>
                <div className="flex justify-between items-center">
                  <span className="text-white font-mono text-lg">{successData.code}</span>
                  <button
                    onClick={() => navigator.clipboard.writeText(successData.code)}
                    className="text-gold text-xs font-bold uppercase tracking-widest hover:text-white transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="bg-black/50 border border-white/10 p-4">
                <p className="text-xs text-zinc-500 uppercase tracking-widest mb-1 font-bold">Password</p>
                <div className="flex justify-between items-center">
                  <span className="text-white font-mono text-lg">{successData.pass}</span>
                  <button
                    onClick={() => navigator.clipboard.writeText(successData.pass)}
                    className="text-gold text-xs font-bold uppercase tracking-widest hover:text-white transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>

            <button
              onClick={() => router.push(`/admin/galleries/${successData.id}`)}
              className="w-full py-4 bg-gold text-black text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors"
            >
              Continue to Gallery
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
