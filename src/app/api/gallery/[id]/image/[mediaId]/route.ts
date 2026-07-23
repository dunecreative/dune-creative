import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getS3Client, bucketName } from "@/lib/s3";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string; mediaId: string }> }
) {
  const { id, mediaId } = await params;

  // 1. Verify gallery session cookie
  const cookieStore = await cookies();
  const token = cookieStore.get(`gallery_session_${id}`)?.value;

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return NextResponse.json({ error: "Server error" }, { status: 500 });
    const payload = jwt.verify(token, secret) as { galleryId: string };
    if (payload.galleryId !== id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Fetch the media item from DB to get the key
  const mediaItem = await prisma.mediaItem.findFirst({
    where: { id: mediaId, galleryId: id },
  });

  if (!mediaItem) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // 3. Extract the S3 key from the stored URL
  let key: string;
  try {
    const urlObj = new URL(mediaItem.url);
    key = urlObj.pathname.startsWith("/") ? urlObj.pathname.substring(1) : urlObj.pathname;
    // Strip bucket name prefix if present (path-style URLs: /bucket/key)
    const bucketPrefix = `${bucketName}/`;
    if (key.startsWith(bucketPrefix)) {
      key = key.slice(bucketPrefix.length);
    }
  } catch {
    return NextResponse.json({ error: "Invalid media URL" }, { status: 500 });
  }

  // 4. Stream the object from S3/MinIO
  try {
    const s3 = getS3Client();
    const command = new GetObjectCommand({ Bucket: bucketName, Key: key });
    const s3Response = await s3.send(command);

    const contentType = s3Response.ContentType || "application/octet-stream";
    const body = s3Response.Body;

    if (!body) {
      return NextResponse.json({ error: "Empty response from storage" }, { status: 500 });
    }

    // Convert the readable stream to a Web ReadableStream for Next.js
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
    console.error("Image proxy error:", error);
    return NextResponse.json({ error: "Failed to load image" }, { status: 500 });
  }
}
