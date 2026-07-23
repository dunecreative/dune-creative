import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getS3Client, bucketName } from "@/lib/s3";
import { zipSync } from "fflate";
import path from "path";

export const maxDuration = 120; // 2 min timeout for large galleries

/** Extract the S3 object key from a stored URL (handles path-style MinIO and R2/S3) */
function getKeyFromUrl(fileUrl: string): string {
  try {
    const urlObj = new URL(fileUrl);
    let key = urlObj.pathname.startsWith("/") ? urlObj.pathname.substring(1) : urlObj.pathname;
    // Path-style: /bucket/key → strip bucket prefix
    const prefix = `${bucketName}/`;
    if (key.startsWith(prefix)) {
      key = key.slice(prefix.length);
    }
    return key;
  } catch {
    return fileUrl;
  }
}

/** Preserve original file extension from URL */
function getExtension(fileUrl: string, type: string): string {
  try {
    const basename = path.basename(new URL(fileUrl).pathname);
    const ext = path.extname(basename);
    if (ext) return ext;
  } catch {}
  return type === "VIDEO" ? ".mp4" : ".jpg";
}

export async function GET(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  const { id } = await props.params;

  // 1. Auth
  const cookieStore = await cookies();
  const token = cookieStore.get(`gallery_session_${id}`)?.value;
  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    return NextResponse.json({ error: "Server config error" }, { status: 500 });
  }

  try {
    const payload = jwt.verify(token, secret) as { galleryId: string };
    if (payload.galleryId !== id) throw new Error("gallery mismatch");
  } catch {
    return NextResponse.json({ error: "Session expired" }, { status: 401 });
  }

  // 2. Parse params
  const reqUrl = new URL(req.url);
  const all = reqUrl.searchParams.get("all") === "true";
  const idsParam = reqUrl.searchParams.get("ids");
  const mediaIds = idsParam ? idsParam.split(",").filter(Boolean) : [];

  // 3. Fetch gallery
  const gallery = await prisma.gallery.findUnique({
    where: { id },
    include: { mediaItems: { orderBy: { sortOrder: "asc" } } },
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
    return NextResponse.json({ error: "No items to download" }, { status: 400 });
  }

  const galleryTitle = gallery.title.replace(/[^a-z0-9]/gi, "_").toLowerCase();
  const s3 = getS3Client();

  // 4. Fetch all files from S3 in parallel
  const fileEntries = await Promise.all(
    itemsToDownload.map(async (item, i) => {
      try {
        const key = getKeyFromUrl(item.url);
        const ext = getExtension(item.url, item.type);
        const filename = `photo_${String(i + 1).padStart(3, "0")}${ext}`;

        console.log(`[ZIP] Fetching key: "${key}" for item ${item.id}`);

        const command = new GetObjectCommand({ Bucket: bucketName, Key: key });
        const s3Resp = await s3.send(command);

        if (!s3Resp.Body) {
          console.warn(`[ZIP] Empty body for key: ${key}`);
          return null;
        }

        // transformToByteArray() gives us a Uint8Array directly — no streaming needed
        const bytes = await s3Resp.Body.transformToByteArray();
        console.log(`[ZIP] Got ${bytes.length} bytes for ${filename}`);

        return { filename, bytes };
      } catch (err) {
        console.error(`[ZIP] Failed to fetch item ${item.id}:`, err);
        return null;
      }
    })
  );

  // 5. Build the zip map
  const filesMap: any = {};
  let count = 0;
  for (const entry of fileEntries) {
    if (!entry) continue;
    // level: 0 = STORE mode (no compression). Images are already compressed (JPEG/PNG),
    // re-compressing wastes CPU with zero size benefit.
    filesMap[entry.filename] = [entry.bytes, { level: 0 as const }];
    count++;
  }

  if (count === 0) {
    console.error("[ZIP] No files were fetched — all items failed.");
    return NextResponse.json(
      { error: "Failed to fetch any files from storage. Check server logs." },
      { status: 500 }
    );
  }

  console.log(`[ZIP] Building ZIP with ${count} files…`);

  // 6. Build ZIP synchronously (zipSync is fast — just packaging, no compression)
  const zippedBytes = zipSync(filesMap);

  console.log(`[ZIP] Done. Total ZIP size: ${(zippedBytes.length / 1024 / 1024).toFixed(2)} MB`);

  return new Response(zippedBytes, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${galleryTitle}_photos.zip"`,
      "Content-Length": String(zippedBytes.length),
      "Cache-Control": "no-store",
    },
  });
}
