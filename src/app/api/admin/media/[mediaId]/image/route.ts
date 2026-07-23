import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getS3Client, bucketName } from "@/lib/s3";

/**
 * Admin-only image proxy. Streams media from S3/MinIO through Next.js
 * so the admin browser can view images even when MinIO is only accessible server-side.
 * Route: GET /api/admin/media/[mediaId]/image
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ mediaId: string }> }
) {
  const { mediaId } = await params;

  // 1. Require admin session
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Fetch media item from DB
  const mediaItem = await prisma.mediaItem.findUnique({ where: { id: mediaId } });
  if (!mediaItem) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // 3. Extract S3 key from stored URL
  let key: string;
  try {
    const urlObj = new URL(mediaItem.thumbnailUrl || mediaItem.url);
    key = urlObj.pathname.startsWith("/") ? urlObj.pathname.substring(1) : urlObj.pathname;
    const bucketPrefix = `${bucketName}/`;
    if (key.startsWith(bucketPrefix)) {
      key = key.slice(bucketPrefix.length);
    }
  } catch {
    return NextResponse.json({ error: "Invalid media URL" }, { status: 500 });
  }

  // 4. Stream from S3/MinIO
  try {
    const s3 = getS3Client();
    const command = new GetObjectCommand({ Bucket: bucketName, Key: key });
    const s3Response = await s3.send(command);

    const contentType = s3Response.ContentType || "application/octet-stream";
    const body = s3Response.Body;
    if (!body) {
      return NextResponse.json({ error: "Empty response from storage" }, { status: 500 });
    }

    const stream = body.transformToWebStream();
    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=3600",
        ...(s3Response.ContentLength
          ? { "Content-Length": String(s3Response.ContentLength) }
          : {}),
      },
    });
  } catch (error) {
    console.error("Admin image proxy error:", error);
    return NextResponse.json({ error: "Failed to load image" }, { status: 500 });
  }
}
