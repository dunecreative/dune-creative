import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendEmail } from "@/lib/mail";

// Simple in-memory rate limiter (max 5 attempts per 15 minutes per IP + galleryCode)
const rateLimitMap = new Map<string, { count: number; expiresAt: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip: string, galleryCode: string): boolean {
  const key = `${ip}:${galleryCode}`;
  const now = Date.now();

  const record = rateLimitMap.get(key);
  if (record) {
    if (now > record.expiresAt) {
      rateLimitMap.set(key, { count: 1, expiresAt: now + WINDOW_MS });
      return true;
    }
    if (record.count >= MAX_ATTEMPTS) {
      return false;
    }
    record.count += 1;
    return true;
  }
  
  rateLimitMap.set(key, { count: 1, expiresAt: now + WINDOW_MS });
  return true;
}

function resetRateLimit(ip: string, galleryCode: string) {
  rateLimitMap.delete(`${ip}:${galleryCode}`);
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const body = await req.json();
    const { galleryCode, password } = body;

    if (!galleryCode || !password) {
      return NextResponse.json({ error: "Gallery Code and Password are required" }, { status: 400 });
    }

    if (!checkRateLimit(ip, galleryCode)) {
      return NextResponse.json({ error: "Too many failed attempts. Try again in 15 minutes." }, { status: 429 });
    }

    const gallery = await prisma.gallery.findUnique({
      where: { galleryCode },
    });

    if (!gallery) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    if (!gallery.isActive) {
      return NextResponse.json({ error: "This gallery is currently inactive." }, { status: 403 });
    }

    if (gallery.expiryDate && gallery.expiryDate < new Date()) {
      return NextResponse.json({ error: "This gallery has expired." }, { status: 403 });
    }

    const isValidPassword = await bcrypt.compare(password, gallery.passwordHash);

    if (!isValidPassword) {
      await prisma.accessLog.create({
        data: {
          galleryId: gallery.id,
          ipAddress: ip,
          action: "LOGIN_FAILED",
        },
      });
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    resetRateLimit(ip, galleryCode);

    await prisma.accessLog.create({
      data: {
        galleryId: gallery.id,
        ipAddress: ip,
        action: "LOGIN",
      },
    });

    if (!gallery.firstViewedAt) {
      await prisma.gallery.update({
        where: { id: gallery.id },
        data: { firstViewedAt: new Date() },
      });

      sendEmail({
        subject: `Gallery Accessed: ${gallery.title}`,
        html: `
          <h2>Gallery Accessed for the First Time!</h2>
          <p>The client has just logged into their private gallery: <strong>${gallery.title}</strong> (${gallery.clientName})</p>
          <p><strong>Gallery Code:</strong> ${gallery.galleryCode}</p>
          <p><strong>IP Address:</strong> ${ip}</p>
        `,
      }).catch((e) => console.error("Failed to send gallery access email:", e));
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error("JWT_SECRET is not configured");
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 });
    }
    const token = jwt.sign({ galleryId: gallery.id }, jwtSecret, { expiresIn: "4h" });

    const cookieStore = await cookies();
    cookieStore.set(`gallery_session_${gallery.id}`, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 4 * 60 * 60, // 4 hours
      path: "/",
    });

    return NextResponse.json({ success: true, galleryId: gallery.id });
  } catch (error) {
    console.error("Gallery login error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
