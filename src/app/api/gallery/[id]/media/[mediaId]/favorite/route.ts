import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { z } from "zod";

const favoriteSchema = z.object({
  isFavorited: z.boolean(),
});

export async function POST(
  req: Request,
  props: { params: Promise<{ id: string; mediaId: string }> }
) {
  const { id, mediaId } = await props.params;

  try {
    // 1. Verify JWT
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

    // 2. Re-validate gallery is still active and not expired (catches mid-session deactivation)
    const gallery = await prisma.gallery.findUnique({
      where: { id },
      select: { isActive: true, expiryDate: true },
    });

    if (!gallery) {
      return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    }
    if (!gallery.isActive) {
      return NextResponse.json({ error: "Gallery is no longer active" }, { status: 403 });
    }
    if (gallery.expiryDate && gallery.expiryDate < new Date()) {
      return NextResponse.json({ error: "Gallery has expired" }, { status: 403 });
    }

    // 3. Validate request body
    const body = await req.json();
    const parsed = favoriteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    // 4. Update the media item
    const updatedMedia = await prisma.mediaItem.update({
      where: { id: mediaId, galleryId: id },
      data: { isFavorited: parsed.data.isFavorited },
    });

    // 5. Log the action
    try {
      const headersList = await headers();
      const ip = headersList.get("x-forwarded-for") || "127.0.0.1";
      await prisma.accessLog.create({
        data: {
          galleryId: id,
          action: parsed.data.isFavorited ? "FAVORITE" : "UNFAVORITE",
          ipAddress: ip,
        },
      });
    } catch (e) {
      console.error("Failed to log favorite action", e);
    }

    return NextResponse.json({ success: true, isFavorited: updatedMedia.isFavorited });
  } catch (error) {
    console.error("Favorite toggle error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
