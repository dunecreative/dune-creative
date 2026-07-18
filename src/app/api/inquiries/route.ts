import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/mail";
import { requireAdmin } from "@/lib/admin-auth";
import { z } from "zod";

const inquirySchema = z.object({
  name: z.string().min(1, "Name is required").max(100).trim(),
  email: z.string().email("Invalid email address").max(200),
  subject: z.string().max(200).optional(),
  message: z.string().min(1, "Message is required").max(5000).trim(),
});

export async function GET() {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const inquiries = await prisma.inquiry.findMany({
      orderBy: { submittedAt: "desc" },
    });

    return NextResponse.json({ inquiries });
  } catch (error) {
    console.error("Inquiries fetch error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = inquirySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid form data", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, email, subject, message } = parsed.data;

    const fullMessage = subject?.trim()
      ? `Subject: ${subject.trim()}\n\n${message}`
      : message;

    await prisma.inquiry.create({
      data: { name, email, message: fullMessage },
    });

    // Send email notification (fire and forget)
    sendEmail({
      subject: `New Inquiry from ${name}`,
      html: `
        <h2>New Contact Inquiry</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject?.trim() || "No Subject"}</p>
        <br />
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap;">${message}</p>
      `,
    }).catch((e) => console.error("Failed to send inquiry email notification:", e));

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Inquiry error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
