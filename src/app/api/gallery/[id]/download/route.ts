import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { generatePresignedGetUrl } from "@/lib/s3";

export async function POST(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params;

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(`gallery_session_${id}`)?.value;

    if (!token) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error("JWT_SECRET is not configured");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }

    let payload: { galleryId: string };
    try {
      payload = jwt.verify(token, secret) as { galleryId: string };
    } catch {
      return NextResponse.json({ error: "Session expired" }, { status: 401 });
    }
    if (payload.galleryId !== id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { all, mediaIds } = (await req.json()) as {
      all: boolean;
      mediaIds: string[];
    };

    const gallery = await prisma.gallery.findUnique({
      where: { id },
      include: { mediaItems: true },
    });

    if (
      !gallery ||
      !gallery.isActive ||
      (gallery.expiryDate && gallery.expiryDate < new Date())
    ) {
      return NextResponse.json({ error: "Gallery unavailable" }, { status: 403 });
    }

    if (gallery.downloadPermission === "NONE") {
      return NextResponse.json({ error: "Downloads not permitted" }, { status: 403 });
    }
    if (gallery.downloadPermission === "SELECTIVE" && all) {
      return NextResponse.json(
        { error: "Full gallery download not permitted" },
        { status: 403 }
      );
    }

    // Helper: extract key from url
    const getKeyFromUrl = (url: string) => {
      const urlObj = new URL(url);
      const bucketName = process.env.S3_BUCKET_NAME || "";
      let key = urlObj.pathname.startsWith('/') ? urlObj.pathname.substring(1) : urlObj.pathname;
      if (key.startsWith(`${bucketName}/`)) {
        key = key.replace(`${bucketName}/`, "");
      }
      return key;
    };

    // ── DOWNLOAD ALL ──────────────────────────────────────────────
    if (all) {
      try {
        const headersList = await headers();
        const ip = headersList.get("x-forwarded-for") || "127.0.0.1";
        await prisma.accessLog.create({
          data: { galleryId: id, action: "DOWNLOAD_ALL", ipAddress: ip },
        });
      } catch (e) {
        console.error("Failed to log download", e);
      }

      if (gallery.zipUrl) {
        const key = getKeyFromUrl(gallery.zipUrl);
        const presignedUrl = await generatePresignedGetUrl(key, 3600, "attachment");
        return NextResponse.json({ downloadUrl: presignedUrl });
      } else {
        // Stream a ZIP on-the-fly via the archive endpoint
        return NextResponse.json({
          downloadUrl: `/api/gallery/${id}/download/archive?all=true`,
          isStream: true,
        });
      }
    }

    // ── DOWNLOAD SELECTED ─────────────────────────────────────────
    const itemsToDownload = gallery.mediaItems.filter((m) => mediaIds.includes(m.id));

    if (itemsToDownload.length === 0) {
      return NextResponse.json({ error: "No media selected" }, { status: 400 });
    }

    try {
      const headersList = await headers();
      const ip = headersList.get("x-forwarded-for") || "127.0.0.1";
      await prisma.accessLog.create({
        data: { galleryId: id, action: "DOWNLOAD_SELECTED", ipAddress: ip },
      });
    } catch (e) {
      console.error("Failed to log download", e);
    }

    // Stream a ZIP on-the-fly for selected items
    return NextResponse.json({
      downloadUrl: `/api/gallery/${id}/download/archive?ids=${mediaIds.join(",")}`,
      isStream: true,
    });

  } catch (error) {
    console.error("Download error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
