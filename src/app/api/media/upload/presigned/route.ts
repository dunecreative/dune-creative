import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { generatePresignedPutUrl } from "@/lib/s3";
import { v4 as uuidv4 } from "uuid";

export async function POST(req: Request) {
  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { filename, contentType } = await req.json();

    if (!filename || !contentType) {
      return NextResponse.json({ error: "Filename and contentType are required" }, { status: 400 });
    }

    const extension = filename.split('.').pop();
    const uniqueFilename = `${uuidv4()}.${extension}`;
    const key = `dune_creative/portfolio/${uniqueFilename}`;

    const presignedUrl = await generatePresignedPutUrl(key, contentType);

    return NextResponse.json({ presignedUrl, key });
  } catch (error) {
    console.error("Presigned URL generation error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
