import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { DEFAULT_CONTENT } from "@/lib/page-content-defaults";
import { getAllPageContent } from "@/lib/page-content";
import { revalidateContentPages } from "@/lib/revalidate";

const ALLOWED_PAGES = new Set(Object.keys(DEFAULT_CONTENT));

export async function GET() {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const content = await getAllPageContent();
    return NextResponse.json({ content });
  } catch (error) {
    console.error("Content fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { pageKey, sectionKey, content } = body;

    if (!pageKey || !sectionKey || content === undefined) {
      return NextResponse.json(
        { error: "pageKey, sectionKey, and content are required" },
        { status: 400 }
      );
    }

    if (!ALLOWED_PAGES.has(pageKey)) {
      return NextResponse.json({ error: "Invalid pageKey" }, { status: 400 });
    }

    const defaults = (DEFAULT_CONTENT as Record<string, Record<string, unknown>>)[
      pageKey
    ];
    if (!defaults || !(sectionKey in defaults)) {
      return NextResponse.json({ error: "Invalid sectionKey" }, { status: 400 });
    }

    if (typeof content !== "object" || content === null) {
      return NextResponse.json({ error: "content must be a JSON object" }, { status: 400 });
    }

    const saved = await prisma.pageContent.upsert({
      where: { pageKey_sectionKey: { pageKey, sectionKey } },
      update: { content },
      create: { pageKey, sectionKey, content },
    });

    revalidateContentPages();

    return NextResponse.json({ success: true, section: saved });
  } catch (error) {
    console.error("Content save error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
