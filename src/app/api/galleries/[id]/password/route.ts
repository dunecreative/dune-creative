import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";

function generatePassword() {
  return crypto.randomBytes(6).toString("base64").replace(/[+/=]/g, "").slice(0, 8);
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const gallery = await prisma.gallery.findUnique({ where: { id } });

    if (!gallery) {
      return NextResponse.json({ error: "Gallery not found" }, { status: 404 });
    }

    let customPassword = "";
    try {
      const body = await req.json();
      if (body && body.plainPassword) {
        customPassword = body.plainPassword;
      }
    } catch (e) {
      // Ignore JSON parse errors for empty body
    }

    const plainPassword = customPassword || generatePassword();
    const passwordHash = await bcrypt.hash(plainPassword, 10);

    await prisma.gallery.update({
      where: { id },
      data: { passwordHash, plainPassword },
    });

    return NextResponse.json({ success: true, plainPassword }, { status: 200 });
  } catch (error) {
    console.error("Password regenerate error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
