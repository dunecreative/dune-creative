"use client";

import React, { useState } from "react";
import Link from "next/link";
import AdminGalleryManager from "@/components/admin/AdminGalleryManager";

export default function GalleryDetailClient({ initialGallery }: { initialGallery: any }) {
  const [gallery, setGallery] = useState(initialGallery);
  const [activeTab, setActiveTab] = useState<"settings" | "media" | "analytics">("media");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [customPassword, setCustomPassword] = useState("");

  const [formData, setFormData] = useState({
    title: gallery.title,
    clientName: gallery.clientName,
    isActive: gallery.isActive,
    downloadPermission: gallery.downloadPermission,
    resolutionLock: gallery.resolutionLock,
    watermarkEnabled: gallery.watermarkEnabled,
    expiryDate: gallery.expiryDate ? new Date(gallery.expiryDate).toISOString().split("T")[0] : "",
  });

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/galleries/${gallery.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setGallery((prev: any) => ({ ...prev, ...data.gallery }));
        showMessage("success", "Settings updated successfully");
      } else {
        showMessage("error", data.error || "Failed to update settings");
      }
    } catch (err) {
      showMessage("error", "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleRegeneratePassword = async (useCustom?: boolean) => {
    if (!confirm("Are you sure? Any clients currently using the old password will be logged out.")) return;
    
    if (useCustom && (!customPassword || customPassword.length < 4)) {
      showMessage("error", "Custom password must be at least 4 characters.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/galleries/${gallery.id}/password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: useCustom ? JSON.stringify({ plainPassword: customPassword }) : "{}",
      });
      const data = await res.json();
      if (res.ok) {
        setGallery((prev: any) => ({ ...prev, plainPassword: data.plainPassword }));
        setCustomPassword("");
        alert(`PASSWORD CHANGED SUCCESSFULLY!\n\nNew Password: ${data.plainPassword}\n\nPlease share this with the client.`);
      } else {
        showMessage("error", data.error || "Failed to regenerate password");
      }
    } catch (err) {
      showMessage("error", "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full bg-black/50 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-gold transition-colors text-white font-sans disabled:opacity-50";
  const selectClass = "w-full bg-black/50 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-gold transition-colors text-white font-sans appearance-none disabled:opacity-50";

  return (
    <div className="p-8 lg:p-12">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
        <div>
          <Link href="/admin/galleries" className="text-zinc-500 hover:text-white text-xs font-bold uppercase tracking-widest mb-4 inline-block">
            ← Back to Galleries
          </Link>
          <div className="flex items-center gap-4 mb-2">
            <h1 className="font-editorial text-4xl tracking-wide uppercase">
              {gallery.title}
            </h1>
            <span
              className={`px-3 py-1 text-[10px] font-bold tracking-widest uppercase rounded-sm ${
                gallery.isActive ? "bg-green-950/50 text-green-400" : "bg-red-950/50 text-red-400"
              }`}
            >
              {gallery.isActive ? "Active" : "Inactive"}
            </span>
          </div>
          <p className="text-zinc-400 font-sans text-sm flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Client: <span className="text-white">{gallery.clientName}</span></span>
            <span className="text-zinc-600">|</span>
            <span className="flex items-center gap-2">
              Code: <span className="font-mono text-gold">{gallery.galleryCode}</span>
              <button
                title="Copy Share Link"
                onClick={() => {
                  const link = `${window.location.origin}/gallery-access?id=${gallery.galleryCode}`;
                  navigator.clipboard.writeText(link);
                  const el = document.getElementById("link-copy-label");
                  if (el) { el.textContent = "Copied!"; setTimeout(() => { el.textContent = "Share Link"; }, 1500); }
                }}
                className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-500 px-2 py-0.5 transition-colors"
              >
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <span id="link-copy-label">Share Link</span>
              </button>
            </span>
            <span className="text-zinc-600">|</span>
            <span className="flex items-center gap-2">
              Password:{" "}
              <span className="font-mono text-blue-400 bg-blue-950/30 px-2 py-0.5 rounded text-xs border border-blue-900/40">
                {gallery.plainPassword || <span className="text-zinc-500 italic">not stored (pre-existing)</span>}
              </span>
              {gallery.plainPassword && (
                <button
                  title="Copy password"
                  onClick={() => {
                    navigator.clipboard.writeText(gallery.plainPassword);
                    const el = document.getElementById("pw-copy-label");
                    if (el) { el.textContent = "Copied!"; setTimeout(() => { el.textContent = "Copy"; }, 1500); }
                  }}
                  className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 hover:border-zinc-500 px-2 py-0.5 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span id="pw-copy-label">Copy</span>
                </button>
              )}
            </span>
          </p>
        </div>
      </header>

      {message && (
        <div className={`mb-8 p-4 border text-sm font-sans ${
          message.type === "success" ? "bg-green-950/50 border-green-900 text-green-200" : "bg-red-950/50 border-red-900 text-red-200"
        }`}>
          {message.text}
        </div>
      )}

      <div className="flex gap-1 border-b border-white/10 mb-8">
        {(["media", "settings", "analytics"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-xs font-bold uppercase tracking-widest transition-colors ${
              activeTab === tab
                ? "border-b-2 border-gold text-white"
                : "border-b-2 border-transparent text-zinc-500 hover:text-zinc-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "media" && (
        <AdminGalleryManager galleryId={gallery.id} initialItems={gallery.mediaItems} />
      )}

      {activeTab === "settings" && (
        <div className="max-w-2xl bg-zinc-900/50 border border-white/10 p-8 space-y-8">
          <form onSubmit={handleUpdateSettings} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">Title</label>
                <input type="text" className={inputClass} value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required disabled={loading} />
              </div>
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">Client Name</label>
                <input type="text" className={inputClass} value={formData.clientName} onChange={(e) => setFormData({ ...formData, clientName: e.target.value })} required disabled={loading} />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">Expiry Date</label>
              <input type="date" className={inputClass} value={formData.expiryDate} onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })} disabled={loading} />
            </div>

            <div className="pt-4 border-t border-white/10">
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-widest text-zinc-400">Download Permission</label>
                <select className={selectClass} value={formData.downloadPermission} onChange={(e) => setFormData({ ...formData, downloadPermission: e.target.value })} disabled={loading}>
                  <option value="NONE">View Only (No Download)</option>
                  <option value="FULL">View and Download (All or Selected)</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between">
              <label className="flex items-center gap-3 text-sm font-sans text-white cursor-pointer select-none">
                <input type="checkbox" className="w-4 h-4 accent-gold bg-black/50 border-white/10" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} disabled={loading} />
                Gallery Active
              </label>
            </div>

            <div className="pt-6">
              <button type="submit" disabled={loading} className="w-full px-6 py-4 bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-gold transition-colors disabled:opacity-50">
                Save Settings
              </button>
            </div>
          </form>

          <div className="border-t border-white/10 pt-8 mt-8">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-300 mb-4">Pre-generate Download ZIP</h3>
            <p className="text-zinc-500 text-sm font-sans mb-4">
              Generate or regenerate the ZIP file for clients to use the "Download All" feature. 
              {gallery.zipGeneratedAt && ` Last generated: ${new Date(gallery.zipGeneratedAt).toLocaleString()}`}
            </p>
            <button
              type="button"
              onClick={async () => {
                if (!confirm("Generate a new ZIP archive? This may take a few moments.")) return;
                setLoading(true);
                try {
                  const res = await fetch(`/api/admin/galleries/${gallery.id}/generate-zip`, { method: "POST" });
                  const data = await res.json();
                  if (res.ok) {
                    alert("ZIP generated successfully!");
                    window.location.reload();
                  } else {
                    alert(data.error || "Failed to generate zip");
                  }
                } catch (e: any) {
                  alert(e.message);
                } finally {
                  setLoading(false);
                }
              }}
              disabled={loading}
              className="px-6 py-3 bg-gold text-white text-xs font-bold uppercase tracking-widest hover:bg-[#b0902c] transition-colors disabled:opacity-50"
            >
              Generate ZIP Archive
            </button>
          </div>

          <div className="border-t border-white/10 pt-8 mt-8">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-300 mb-4">Security</h3>
            <p className="text-zinc-500 text-sm font-sans mb-4">
              If a client loses their password, or you need to revoke access immediately, change the password here.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center mt-6">
              <input 
                type="text" 
                placeholder="New Custom Password" 
                className={inputClass + " max-w-[250px] py-3"} 
                value={customPassword} 
                onChange={(e) => setCustomPassword(e.target.value)} 
                disabled={loading} 
              />
              <button 
                onClick={() => handleRegeneratePassword(true)} 
                disabled={loading || customPassword.length < 4} 
                className="px-6 py-3 border border-white text-white text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-colors disabled:opacity-50"
              >
                Save Custom Password
              </button>
              <span className="text-zinc-600 text-sm italic hidden sm:inline">or</span>
              <button 
                onClick={() => handleRegeneratePassword()} 
                disabled={loading} 
                className="px-6 py-3 border border-red-500/50 text-red-400 text-xs font-bold uppercase tracking-widest hover:bg-red-500 hover:text-white transition-colors disabled:opacity-50"
              >
                Generate Random Password
              </button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "analytics" && (
        <div className="bg-zinc-900/50 border border-white/10 p-8 space-y-8">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-300 mb-2">Gallery Analytics</h3>
            <p className="text-zinc-500 text-sm font-sans">
              Overview of client engagement and activity for this gallery.
            </p>
          </div>

          {gallery.accessLogs.length === 0 ? (
            <p className="text-zinc-600 text-sm font-sans italic">No activity recorded yet.</p>
          ) : (
            <>
              {/* Metrics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Total Views", count: gallery.accessLogs.filter((l: any) => l.action === "VIEW").length },
                  { label: "Downloads", count: gallery.accessLogs.filter((l: any) => l.action.startsWith("DOWNLOAD")).length },
                  { label: "Favorites", count: gallery.accessLogs.filter((l: any) => l.action === "FAVORITE").length },
                  { label: "Logins", count: gallery.accessLogs.filter((l: any) => l.action === "LOGIN").length },
                ].map((metric) => (
                  <div key={metric.label} className="bg-black/50 border border-white/5 p-6 rounded-lg text-center">
                    <div className="text-3xl font-light text-gold mb-1">{metric.count}</div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{metric.label}</div>
                  </div>
                ))}
              </div>

              {/* Recent Activity Log */}
              <div className="border-t border-white/10 pt-8 mt-8">
                <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-300 mb-4">Recent Activity (Last 50)</h3>
                <div className="space-y-2 max-h-96 overflow-y-auto pr-4">
                  {gallery.accessLogs.slice(0, 50).map((log: any) => (
                    <div key={log.id} className="text-xs font-sans text-zinc-400 border-b border-white/5 pb-2 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${
                          log.action === "VIEW" ? "bg-blue-500" :
                          log.action.startsWith("DOWNLOAD") ? "bg-green-500" :
                          log.action === "FAVORITE" ? "bg-red-500" :
                          "bg-zinc-500"
                        }`} />
                        <span className="text-white font-bold">{log.action}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                        <span className="text-[10px] text-zinc-600">{log.ipAddress}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
