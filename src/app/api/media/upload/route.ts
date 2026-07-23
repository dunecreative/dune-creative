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
      galleryId,
      projectId,
    } = body;

    if (!key || !type || !fileSize) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const bucketName = process.env.S3_BUCKET_NAME;
    const endpoint = process.env.S3_ENDPOINT;
    const url = `${endpoint}/${bucketName}/${key}`;

    const mediaItem = await prisma.mediaItem.create({
      data: {
        url,
        thumbnailUrl: type === "IMAGE" ? url : null,
        type,
        fileSize,
        isFeatured: Boolean(isFeatured),
        isPublic: Boolean(isPublic),
        sortOrder: Number(sortOrder) || 0,
        portfolioCategoryId: portfolioCategoryId || null,
        galleryId: galleryId || null,
        projectId: projectId || null,
      },
      include: {
        portfolioCategory: { select: { id: true, name: true, slug: true } },
        project: { select: { id: true, name: true, slug: true } },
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
