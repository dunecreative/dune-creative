import type { Metadata } from "next";
import React from "react";
import HeaderWrapper from "@/components/HeaderWrapper";
import ContactPageClient from "@/components/ContactPageClient";
import {
  DEFAULT_CONTENT,
  getSectionContent,
  type ContactFormContent,
  type ContactInfoContent,
  type SeoContent,
  type SocialLinksContent,
} from "@/lib/page-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSectionContent<SeoContent>(
    "contact",
    "seo",
    DEFAULT_CONTENT.contact.seo
  );
  return { title: seo.title, description: seo.description };
}

export default async function ContactPage() {
  const [info, form, social] = await Promise.all([
    getSectionContent<ContactInfoContent>("contact", "info", DEFAULT_CONTENT.contact.info),
    getSectionContent<ContactFormContent>("contact", "form", DEFAULT_CONTENT.contact.form),
    getSectionContent<SocialLinksContent>("site", "social", DEFAULT_CONTENT.site.social),
  ]);

  return (
    <main className="relative min-h-screen bg-black select-none text-white overflow-hidden">
      <HeaderWrapper />
      <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-zinc-800/20 rounded-full blur-[120px] pointer-events-none" />
      <ContactPageClient info={info} form={form} social={social} />
    </main>
  );
}
