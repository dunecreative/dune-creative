import { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import GalleryViewerClient from "@/components/gallery/GalleryViewerClient";


export const metadata: Metadata = {
  title: "Private Client Gallery | Dune Creative",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PrivateGalleryPage(props: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await props.params;

  // 1. Verify Authentication
  const cookieStore = await cookies();
  const token = cookieStore.get(`gallery_session_${id}`)?.value;

  if (!token) {
    redirect("/gallery-access");
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) redirect("/gallery-access");
    const payload = jwt.verify(token, secret!) as { galleryId: string };
    
    if (payload.galleryId !== id) {
      redirect("/gallery-access");
    }
  } catch (error) {
    redirect("/gallery-access");
  }

  // 2. Fetch Gallery
  const gallery = await prisma.gallery.findUnique({
    where: { id },
    include: {
      mediaItems: {
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!gallery || !gallery.isActive || (gallery.expiryDate && gallery.expiryDate < new Date())) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center p-4">
        <p className="text-zinc-500 tracking-widest uppercase">
          Gallery is no longer available.
        </p>
      </div>
    );
  }

  // 3. Log View
  try {
    const headersList = await headers();
    const ip = headersList.get("x-forwarded-for") || "127.0.0.1";
    await prisma.accessLog.create({
      data: {
        galleryId: id,
        action: "VIEW",
        ipAddress: ip,
      },
    });
  } catch (e) {
    // Ignore logging errors so it doesn't break the page
    console.error("Failed to log view", e);
  }

  // 4. Build proxy URLs (browser fetches images via our authenticated API route)
  const mediaItemsWithUrls = gallery.mediaItems.map((item) => {
    const proxyUrl = `/api/gallery/${id}/image/${item.id}`;
    return {
      id: item.id,
      url: proxyUrl,
      type: item.type,
      publicId: item.id,
      isFavorited: item.isFavorited,
      signedUrl: proxyUrl,
    };
  });


  // 5. Render Gallery
  return (
    <div className="min-h-screen bg-[#050505] text-white">
      <header className="py-12 px-4 text-center border-b border-white/10">
        <h1 className="text-3xl font-light tracking-[0.2em] uppercase mb-4">
          {gallery.title}
        </h1>
        <p className="text-zinc-400 tracking-wider">
          {gallery.clientName}
        </p>
      </header>

      <main className="max-w-7xl mx-auto pb-10">
        {mediaItemsWithUrls.length === 0 ? (
          <div className="text-center py-20 text-zinc-500 uppercase tracking-widest text-sm">
            No media available in this gallery yet.
          </div>
        ) : (
          <GalleryViewerClient
            galleryId={gallery.id}
            downloadPermission={gallery.downloadPermission}
            expiryDate={gallery.expiryDate?.toISOString() || null}
            mediaItems={mediaItemsWithUrls}
          />
        )}
      </main>
    </div>
  );
}
