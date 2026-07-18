import React from "react";
import { getAllPageContent } from "@/lib/page-content";
import ContentEditor from "@/components/admin/ContentEditor";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const content = await getAllPageContent();

  return (
    <div className="p-8 lg:p-12">
      <header className="mb-8 border-b border-white/10 pb-6">
        <h1 className="font-editorial text-4xl tracking-wide uppercase mb-2">Site Content</h1>
        <p className="text-zinc-400 font-sans">
          Manage all public site text — navigation, social links, page copy, packages, contact
          info, portfolio headers, and SEO. Media uploads stay in{" "}
          <a href="/admin/portfolios" className="text-gold hover:underline">
            Public Portfolios
          </a>
          .
        </p>
      </header>

      <ContentEditor initialContent={content} />
    </div>
  );
}
