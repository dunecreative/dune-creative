import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { revalidatePortfolioPages } from "@/lib/revalidate";

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { 
      key, 
      type, 
      fileSize, 
      isPublic, 
      isFeatured, 
      sortOrder, 
      portfolioCategoryId, 
      galleryId 
    } = body;

    if (!key || !type || !fileSize) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const bucketName = process.env.S3_BUCKET_NAME;
    const endpoint = process.env.S3_ENDPOINT;
    
    // For R2/S3, public URL construction depends on whether you have a public domain
    // If not, you should store the key and generate presigned GET urls, or configure a public bucket.
    // For Dune Creative, we'll assume the bucket is public or we serve via a specific URL.
    // Let's store just the key as the URL (we can fetch it later) or the raw endpoint URL
    const url = `${endpoint}/${bucketName}/${key}`;

    const mediaItem = await prisma.mediaItem.create({
      data: {
        url,
        // Since we don't have automatic video thumbnails in S3, we leave it null 
        // or set to the same url to let the video tag handle it.
        thumbnailUrl: type === "IMAGE" ? url : null,
        type,
        fileSize,
        isFeatured: Boolean(isFeatured),
        isPublic: Boolean(isPublic),
        sortOrder: Number(sortOrder) || 0,
        portfolioCategoryId: portfolioCategoryId || null,
        galleryId: galleryId || null,
      },
      include: {
        portfolioCategory: { select: { id: true, name: true, slug: true } },
      },
    });

    await revalidatePortfolioPages();

    return NextResponse.json({ success: true, mediaItem }, { status: 201 });
  } catch (error) {
    console.error("Upload error:", error);
    const message =
      error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
