import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { addZipGenerationJob } from "@/lib/queue";

export async function POST(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await props.params;

    const gallery = await prisma.gallery.findUnique({
      where: { id },
      include: { mediaItems: true },
    });

    if (!gallery) {
      return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    }

    if (gallery.mediaItems.length === 0) {
      return NextResponse.json({ error: "No media to zip" }, { status: 400 });
    }

    // Add job to BullMQ
    await addZipGenerationJob(id);

    return NextResponse.json({ success: true, message: "ZIP generation started" }, { status: 202 });
  } catch (error) {
    console.error("ZIP Queue error:", error);
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
