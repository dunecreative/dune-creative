import React from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import GalleryDetailClient from "./GalleryDetailClient";

export const dynamic = "force-dynamic";

export default async function GalleryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireAdmin();
  if (!session) {
    redirect("/admin/login");
  }

  const { id } = await params;

  const gallery = await prisma.gallery.findUnique({
    where: { id },
    include: {
      mediaItems: {
        orderBy: { sortOrder: "asc" },
      },
      accessLogs: {
        orderBy: { timestamp: "desc" },
        take: 50,
      },
    },
  });

  if (!gallery) {
    redirect("/admin/galleries");
  }

  return <GalleryDetailClient initialGallery={gallery} />;
}
