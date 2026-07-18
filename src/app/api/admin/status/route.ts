import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await requireAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const s3Configured = Boolean(
    process.env.S3_ENDPOINT &&
      process.env.S3_BUCKET_NAME
  );

  let databaseConnected = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    databaseConnected = true;
  } catch {
    databaseConnected = false;
  }

  const [portfolioCount, publicCount, categoryCount] = await Promise.all([
    prisma.mediaItem.count({ where: { galleryId: null } }),
    prisma.mediaItem.count({ where: { galleryId: null, isPublic: true } }),
    prisma.portfolioCategory.count(),
  ]);

  return NextResponse.json({
    s3Configured,
    databaseConnected,
    portfolioCount,
    publicCount,
    categoryCount,
  });
}
