"use client";

import React, { useState } from "react";
import type { SiteSettingsContent, SocialLinksContent, SocialLink } from "@/lib/page-content-defaults";

export default function SettingsClient({
  initialSettings,
  initialSocial,
}: {
  initialSettings: SiteSettingsContent;
  initialSocial: SocialLinksContent;
}) {
  const [settings, setSettings] = useState(initialSettings);
  const [social, setSocial] = useState(initialSocial);
  const [loading, setLoading] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleSaveSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageKey: "site", sectionKey: "settings", content: settings }),
      });
      if (!res.ok) throw new Error("Failed to save settings");
      alert("Settings saved successfully!");
    } catch (error) {
      console.error(error);
      alert("Error saving settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSocial = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pageKey: "site", sectionKey: "social", content: social }),
      });
      if (!res.ok) throw new Error("Failed to save social links");
      alert("Social links saved successfully!");
    } catch (error) {
      console.error(error);
      alert("Error saving social links");
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("isPublic", "true");

    try {
      const res = await fetch("/api/media/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setSettings({ ...settings, logoUrl: data.mediaItem.url });
      } else {
        alert("Upload failed: " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    } finally {
      setUploadingLogo(false);
      e.target.value = "";
    }
  };

  const addSocialLink = () => {
    const newLink: SocialLink = {
      id: `social-${Date.now()}`,
      label: "New Link",
      href: "",
      platform: "custom",
    };
    setSocial({ links: [...social.links, newLink] });
  };

  const updateSocialLink = (index: number, field: keyof SocialLink, value: string) => {
    const newLinks = [...social.links];
    newLinks[index] = { ...newLinks[index], [field]: value };
    setSocial({ links: newLinks });
  };

  const removeSocialLink = (index: number) => {
    const newLinks = [...social.links];
    newLinks.splice(index, 1);
    setSocial({ links: newLinks });
  };

  return (
    <div className="space-y-12">
      {/* BRANDING */}
      <section className="space-y-6">
        <h2 className="text-lg font-bold uppercase tracking-widest border-b border-white/10 pb-2">Branding</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Logo Type</label>
            <select
              value={settings.logoType}
              onChange={(e) => setSettings({ ...settings, logoType: e.target.value as "text" | "image" })}
              className="w-full bg-black/50 border border-white/10 rounded-none p-3 text-sm focus:border-gold outline-none"
            >
              <option value="text">Text Based</option>
              <option value="image">Image Based</option>
            </select>
          </div>
          
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Theme Accent Color</label>
            <div className="flex gap-4">
              <input
                type="color"
                value={settings.accentColor}
                onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                className="w-12 h-12 bg-black/50 border border-white/10 cursor-pointer"
              />
              <input
                type="text"
                value={settings.accentColor}
                onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                className="flex-1 bg-black/50 border border-white/10 rounded-none p-3 text-sm focus:border-gold outline-none font-mono"
              />
            </div>
          </div>
        </div>

        {settings.logoType === "text" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Logo Line 1</label>
              <input
                type="text"
                value={settings.logoLine1}
                onChange={(e) => setSettings({ ...settings, logoLine1: e.target.value })}
                className="w-full bg-black/50 border border-white/10 rounded-none p-3 text-sm focus:border-gold outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Logo Line 2</label>
              <input
                type="text"
                value={settings.logoLine2}
                onChange={(e) => setSettings({ ...settings, logoLine2: e.target.value })}
                className="w-full bg-black/50 border border-white/10 rounded-none p-3 text-sm focus:border-gold outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Upload Logo Image</label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                disabled={uploadingLogo}
                className="bg-black/50 border border-white/10 p-2 text-sm w-full md:w-1/2"
              />
              {uploadingLogo && <span className="text-xs text-zinc-400">Uploading...</span>}
            </div>
            {settings.logoUrl && (
              <div className="mt-4 p-4 bg-white/5 border border-white/10 inline-block">
                <img src={settings.logoUrl} alt="Logo Preview" className="h-12 object-contain" />
              </div>
            )}
          </div>
        )}

        <div className="space-y-2 pt-4">
          <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Global SEO Title</label>
          <input
            type="text"
            value={settings.defaultSeoTitle}
            onChange={(e) => setSettings({ ...settings, defaultSeoTitle: e.target.value })}
            className="w-full bg-black/50 border border-white/10 rounded-none p-3 text-sm focus:border-gold outline-none"
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">Global SEO Description</label>
          <textarea
            value={settings.defaultSeoDescription}
            onChange={(e) => setSettings({ ...settings, defaultSeoDescription: e.target.value })}
            rows={3}
            className="w-full bg-black/50 border border-white/10 rounded-none p-3 text-sm focus:border-gold outline-none"
          />
        </div>

        <button
          onClick={handleSaveSettings}
          disabled={loading}
          className="bg-white text-black text-xs font-bold uppercase tracking-widest px-8 py-3 hover:bg-gold transition-colors disabled:opacity-50"
        >
          Save Branding & SEO
        </button>
      </section>

      {/* SOCIAL LINKS */}
      <section className="space-y-6 pt-8 border-t border-white/10">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <h2 className="text-lg font-bold uppercase tracking-widest">Social Links</h2>
          <button
            onClick={addSocialLink}
            className="text-xs font-bold uppercase tracking-widest text-gold hover:text-white transition-colors"
          >
            + Add Link
          </button>
        </div>

        <div className="space-y-4">
          {social.links.map((link, index) => (
            <div key={link.id} className="flex flex-col md:flex-row gap-4 items-end bg-black/30 p-4 border border-white/5">
              <div className="space-y-1 w-full md:w-1/4">
                <label className="text-[10px] uppercase text-zinc-500">Label</label>
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => updateSocialLink(index, "label", e.target.value)}
                  className="w-full bg-transparent border-b border-white/20 p-2 text-sm focus:border-gold outline-none"
                />
              </div>
              <div className="space-y-1 w-full md:w-1/2">
                <label className="text-[10px] uppercase text-zinc-500">URL</label>
                <input
                  type="text"
                  value={link.href}
                  onChange={(e) => updateSocialLink(index, "href", e.target.value)}
                  className="w-full bg-transparent border-b border-white/20 p-2 text-sm focus:border-gold outline-none"
                />
              </div>
              <button
                onClick={() => removeSocialLink(index)}
                className="p-2 text-red-500/70 hover:text-red-500 text-xs font-bold uppercase tracking-widest transition-colors"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={handleSaveSocial}
          disabled={loading}
          className="bg-white text-black text-xs font-bold uppercase tracking-widest px-8 py-3 hover:bg-gold transition-colors disabled:opacity-50"
        >
          Save Social Links
        </button>
      </section>
    </div>
  );
}
