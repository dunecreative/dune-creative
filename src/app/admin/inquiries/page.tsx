import React from "react";
import { prisma } from "@/lib/prisma";
import InquiriesClient from "./InquiriesClient";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  const inquiries = await prisma.inquiry.findMany({
    orderBy: { submittedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-light tracking-widest uppercase">Inquiries</h1>
          <p className="text-zinc-500 text-sm font-sans mt-1">Manage contact form submissions</p>
        </div>
      </div>

      <div className="bg-zinc-900/50 border border-white/10 rounded-xl overflow-hidden">
        <InquiriesClient initialInquiries={inquiries} />
      </div>
    </div>
  );
}
