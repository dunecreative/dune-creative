import React from "react";
import { getSectionContent, DEFAULT_CONTENT, type SiteSettingsContent, type SocialLinksContent } from "@/lib/page-content";
import SettingsClient from "./SettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, social] = await Promise.all([
    getSectionContent<SiteSettingsContent>("site", "settings", DEFAULT_CONTENT.site.settings),
    getSectionContent<SocialLinksContent>("site", "social", DEFAULT_CONTENT.site.social),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light tracking-widest uppercase">Global Settings</h1>
          <p className="text-zinc-500 text-sm font-sans mt-1">Manage branding, SEO, and social links</p>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-white/10 rounded-xl p-6 md:p-8">
        <SettingsClient initialSettings={settings} initialSocial={social} />
      </div>
    </div>
  );
}
