import { NextRequest, NextResponse } from "next/server";
import { isCloudinaryConfigured, uploadFile } from "@/lib/cloudinary";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * POST /api/upload
 * Accepts multipart/form-data with field "file".
 * If Cloudinary is not configured, returns 400 with { ok: false, error: "Upload not configured" }.
 * On success returns { ok: true, url, resourceType, filename }.
 */
export async function POST(request: NextRequest) {
  try {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        { ok: false, error: "Upload not configured" },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No file provided" },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { ok: false, error: "File type not allowed. Use PDF, JPG, PNG, GIF, or WebP." },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { ok: false, error: "File too large (max 10MB)" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    const result = await uploadFile(dataUri, "registration-docs");

    return NextResponse.json({
      ok: true,
      url: result.url,
      resourceType: result.resourceType,
      filename: file.name,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 }
    );
  }
}
