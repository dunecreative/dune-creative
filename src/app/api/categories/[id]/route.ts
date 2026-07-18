import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { revalidatePortfolioPages } from "@/lib/revalidate";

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

    const category = await prisma.portfolioCategory.findUnique({
      where: { id },
      include: { _count: { select: { mediaItems: true } } },
    });

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    if (category._count.mediaItems > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${category.name}" — ${category._count.mediaItems} media item(s) are assigned to it. Reassign or delete them first.`,
        },
        { status: 409 }
      );
    }

    await prisma.portfolioCategory.delete({ where: { id } });
    await revalidatePortfolioPages();

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error("Category delete error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
