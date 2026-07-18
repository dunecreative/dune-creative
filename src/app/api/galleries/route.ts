import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";

const galleryCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(200).trim(),
  clientName: z.string().min(1, "Client name is required").max(200).trim(),
  expiryDate: z.coerce.date().nullable().optional(),
  downloadPermission: z.enum(["NONE", "SELECTIVE", "FULL"]).optional(),
  resolutionLock: z.enum(["WEB", "FULL"]).optional(),
  watermarkEnabled: z.boolean().optional(),
});

function generateCode(title: string) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const suffix = crypto.randomBytes(2).toString("hex");
  return `${slug}-${suffix}`;
}

function generatePassword() {
  return crypto.randomBytes(6).toString("base64").replace(/[+/=]/g, "").slice(0, 8);
}

export async function GET() {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const galleries = await prisma.gallery.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { mediaItems: true, accessLogs: true },
        },
      },
    });

    return NextResponse.json({ galleries });
  } catch (error) {
    console.error("Galleries fetch error:", error);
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
    const parsed = galleryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { title, clientName, expiryDate, downloadPermission, resolutionLock, watermarkEnabled } = parsed.data;

    const galleryCode = generateCode(title);
    const plainPassword = generatePassword();
    const passwordHash = await bcrypt.hash(plainPassword, 10);

    const gallery = await prisma.gallery.create({
      data: {
        title,
        clientName,
        galleryCode,
        passwordHash,
        plainPassword,
        downloadPermission: downloadPermission || "NONE",
        resolutionLock: resolutionLock || "WEB",
        watermarkEnabled: watermarkEnabled !== undefined ? watermarkEnabled : true,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
      },
    });

    return NextResponse.json({ success: true, gallery, plainPassword }, { status: 201 });
  } catch (error) {
    console.error("Gallery create error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
