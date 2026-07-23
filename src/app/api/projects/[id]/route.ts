import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1).max(200).trim().optional(),
  categoryId: z.string().min(1).optional(),
  isPublic: z.boolean().optional(),
  sortOrder: z.number().optional(),
  coverUrl: z.string().nullable().optional(),
});

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const project = await prisma.portfolioProject.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        mediaItems: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ project });
  } catch (error) {
    console.error("Project fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = await req.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data: Record<string, unknown> = { ...parsed.data };

    // Regenerate slug if name changed
    if (parsed.data.name) {
      const newSlug = slugify(parsed.data.name);
      if (newSlug) {
        const conflict = await prisma.portfolioProject.findFirst({
          where: { slug: newSlug, NOT: { id } },
        });
        data.slug = conflict ? `${newSlug}-${Date.now()}` : newSlug;
      }
    }

    const project = await prisma.portfolioProject.update({
      where: { id },
      data,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { mediaItems: true } },
      },
    });

    return NextResponse.json({ success: true, project });
  } catch (error) {
    console.error("Project update error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    await prisma.portfolioProject.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Project delete error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
