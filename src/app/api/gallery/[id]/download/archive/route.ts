import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { generatePresignedGetUrl } from "@/lib/s3";
import { Zip, ZipPassThrough } from "fflate";

export const maxDuration = 60;

export async function GET(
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
    if (!secret) return NextResponse.json({ error: "Server config error" }, { status: 500 });

    try {
      const payload = jwt.verify(token, secret) as { galleryId: string };
      if (payload.galleryId !== id) throw new Error();
    } catch {
      return NextResponse.json({ error: "Session expired" }, { status: 401 });
    }

    const url = new URL(req.url);
    const all = url.searchParams.get("all") === "true";
    const idsParam = url.searchParams.get("ids");
    const mediaIds = idsParam ? idsParam.split(",") : [];

    const gallery = await prisma.gallery.findUnique({
      where: { id },
      include: { mediaItems: true },
    });

    if (!gallery || !gallery.isActive || (gallery.expiryDate && gallery.expiryDate < new Date())) {
      return NextResponse.json({ error: "Gallery unavailable" }, { status: 403 });
    }

    if (gallery.downloadPermission === "NONE") {
      return NextResponse.json({ error: "Downloads not permitted" }, { status: 403 });
    }

    const itemsToDownload = all
      ? gallery.mediaItems
      : gallery.mediaItems.filter((m) => mediaIds.includes(m.id));

    if (itemsToDownload.length === 0) {
      return NextResponse.json({ error: "No media selected" }, { status: 400 });
    }

    const getKeyFromUrl = (fileUrl: string) => {
      const urlObj = new URL(fileUrl);
      const bucketName = process.env.S3_BUCKET_NAME || "";
      let key = urlObj.pathname.startsWith("/") ? urlObj.pathname.substring(1) : urlObj.pathname;
      if (key.startsWith(`${bucketName}/`)) {
        key = key.replace(`${bucketName}/`, "");
      }
      return key;
    };

    const galleryTitle = gallery.title.replace(/[^a-z0-9]/gi, "_").toLowerCase();

    // Build a streaming ReadableStream using fflate's Zip
    const stream = new ReadableStream({
      async start(controller) {
        const zip = new Zip((chunk, final) => {
          controller.enqueue(chunk);
          if (final) controller.close();
        });

        for (let i = 0; i < itemsToDownload.length; i++) {
          const item = itemsToDownload[i];
          try {
            const key = getKeyFromUrl(item.url);
            const presignedGet = await generatePresignedGetUrl(key, 3600, "attachment");
            const res = await fetch(presignedGet);
            if (!res.ok || !res.body) continue;

            const ext = item.type === "VIDEO" ? "mp4" : "jpg";
            const filename = `photo_${i + 1}.${ext}`;

            const file = new ZipPassThrough(filename);
            zip.add(file);

            const reader = res.body.getReader();
            while (true) {
              const { done, value } = await reader.read();
              if (done) {
                file.push(new Uint8Array(0), true);
                break;
              }
              file.push(value);
            }
          } catch (e) {
            console.warn("Skipping file due to error:", e);
          }
        }

        zip.end();
      },
    });

    return new NextResponse(stream, {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${galleryTitle}_photos.zip"`,
        "Transfer-Encoding": "chunked",
      },
    });

  } catch (error) {
    console.error("ZIP Streaming Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
