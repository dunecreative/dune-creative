"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export default function GalleryLoginForm() {
  const searchParams = useSearchParams();
  const idFromUrl = searchParams.get("id");

  const [galleryCode, setGalleryCode] = useState(idFromUrl || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/gallery/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ galleryCode, password }),
      });

      const data = await res.json();

      if (data.success) {
        router.push(`/gallery/${data.galleryId}`);
      } else {
        setError(data.error || "Failed to access gallery");
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background aesthetics */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gold rounded-full blur-[150px]" />
        <div className="absolute bottom-0 right-1/4 w-[30rem] h-[30rem] bg-zinc-600 rounded-full blur-[150px]" />
      </div>

      <div className="z-10 w-full max-w-md bg-black/60 backdrop-blur-xl border border-white/10 p-10 rounded-2xl shadow-2xl relative">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-light tracking-[0.2em] uppercase mb-2">
            Client <span className="font-bold text-gold">Access</span>
          </h1>
          <p className="text-zinc-400 text-sm tracking-wider">
            Enter your gallery credentials to continue
          </p>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-500/50 text-red-200 p-4 rounded mb-6 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {!idFromUrl && (
            <div className="flex flex-col gap-2">
              <label className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">
                Gallery ID
              </label>
              <input
                type="text"
                value={galleryCode}
                onChange={(e) => setGalleryCode(e.target.value)}
                className="bg-transparent border-b border-white/20 p-2 text-white outline-none focus:border-gold transition-colors"
                placeholder="e.g. WED-2026-AB"
                required
              />
            </div>
          )}

          <div className="flex flex-col gap-2">
            <label className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-transparent border-b border-white/20 p-2 text-white outline-none focus:border-gold transition-colors"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full bg-white text-black py-4 font-bold uppercase tracking-widest text-xs hover:bg-gold hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Authenticating..." : "View Gallery"}
          </button>
        </form>
      </div>
    </div>
  );
}
