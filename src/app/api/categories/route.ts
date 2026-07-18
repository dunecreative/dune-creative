import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { revalidatePortfolioPages } from "@/lib/revalidate";
import { z } from "zod";

const categoryCreateSchema = z.object({
  name: z.string().min(2, "Category name must be at least 2 characters").max(100).trim(),
});

export async function GET() {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const categories = await prisma.portfolioCategory.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { mediaItems: true } } },
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Categories list error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = categoryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors.name?.[0] || "Invalid input" },
        { status: 400 }
      );
    }

    const { name } = parsed.data;
    const slug = slugify(name);
    if (!slug) {
      return NextResponse.json({ error: "Invalid category name" }, { status: 400 });
    }

    const existing = await prisma.portfolioCategory.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json(
        { error: `Category "${name}" already exists` },
        { status: 409 }
      );
    }

    const category = await prisma.portfolioCategory.create({
      data: { name, slug },
      include: { _count: { select: { mediaItems: true } } },
    });

    await revalidatePortfolioPages();

    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (error) {
    console.error("Category create error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
