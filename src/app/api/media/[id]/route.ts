import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { revalidatePortfolioPages } from "@/lib/revalidate";
import { deleteS3Object } from "@/lib/s3";

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const mediaItem = await prisma.mediaItem.findUnique({ where: { id } });
    if (!mediaItem) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // Extract S3 key from URL
    const urlObj = new URL(mediaItem.url);
    const bucketName = process.env.S3_BUCKET_NAME || "";
    let key = urlObj.pathname.startsWith('/') ? urlObj.pathname.substring(1) : urlObj.pathname;
    if (key.startsWith(`${bucketName}/`)) {
      key = key.replace(`${bucketName}/`, "");
    }

    if (key) {
      try {
        await deleteS3Object(key);
      } catch (err) {
        console.warn("Failed to delete from S3:", err);
      }
    }

    await prisma.mediaItem.delete({ where: { id } });
    await revalidatePortfolioPages();

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Delete error:", error);
    const message =
      error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await req.json();

    const allowedFields = [
      "isFeatured",
      "isPublic",
      "sortOrder",
      "portfolioCategoryId",
      "projectId",
    ] as const;
    const updateData: Record<string, unknown> = {};

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        updateData[key] = body[key] === "" ? null : body[key];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const updatedItem = await prisma.mediaItem.update({
      where: { id },
      data: updateData,
      include: {
        portfolioCategory: { select: { id: true, name: true, slug: true } },
        project: { select: { id: true, name: true, slug: true } },
      },
    });

    await revalidatePortfolioPages();

    return NextResponse.json({ success: true, mediaItem: updatedItem }, { status: 200 });
  } catch (error) {
    console.error("Update error:", error);
    const message =
      error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
