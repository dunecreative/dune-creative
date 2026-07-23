import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { z } from "zod";

const createSchema = z.object({
  name: z.string().min(1).max(200).trim(),
  categoryId: z.string().min(1),
  isPublic: z.boolean().optional().default(false),
});

export async function GET() {
  try {
    const session = await requireAdmin();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const projects = await prisma.portfolioProject.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { mediaItems: true } },
      },
    });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Projects list error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, categoryId, isPublic } = parsed.data;
    let slug = slugify(name);
    if (!slug) return NextResponse.json({ error: "Invalid project name" }, { status: 400 });

    // Ensure slug uniqueness
    const existing = await prisma.portfolioProject.findUnique({ where: { slug } });
    if (existing) slug = `${slug}-${Date.now()}`;

    const project = await prisma.portfolioProject.create({
      data: { name, slug, categoryId, isPublic },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        _count: { select: { mediaItems: true } },
      },
    });

    return NextResponse.json({ success: true, project }, { status: 201 });
  } catch (error) {
    console.error("Project create error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
