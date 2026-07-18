import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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
      return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    }

    return NextResponse.json({ gallery });
  } catch (error) {
    console.error("Gallery fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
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

    const updateData: Record<string, unknown> = {};
    const allowedFields = [
      "title",
      "clientName",
      "isActive",
      "downloadPermission",
      "resolutionLock",
      "watermarkEnabled",
      "expiryDate",
    ] as const;

    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        if (key === "expiryDate") {
          updateData[key] = body[key] ? new Date(body[key]) : null;
        } else {
          updateData[key] = body[key];
        }
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json({ error: "No fields to update" }, { status: 400 });
    }

    const gallery = await prisma.gallery.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ success: true, gallery }, { status: 200 });
  } catch (error) {
    console.error("Gallery update error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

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
    await prisma.gallery.delete({ where: { id } });

    // Note: Since cascade delete is enabled for MediaItems, they will be deleted from DB.
    // However, deleting from Cloudinary needs manual handling if desired, similar to single media delete.
    // For now, keeping it simple as per original portfolio category delete pattern.

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Gallery delete error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
