import { NextRequest, NextResponse } from "next/server";
import { MongoClient, ObjectId } from "mongodb";
import prisma from "@/prisma/client";
import { uploadImage, deleteImage } from "@/lib/cloudinary";

const MONGODB_URI = process.env.DATABASE_URL;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    let body: { image?: string | null } | null = null;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    if (body == null || typeof body !== "object") {
      return NextResponse.json({ error: "Body must be an object" }, { status: 400 });
    }
    const image = body.image;
    if (image == null || typeof image !== "string" || image.length === 0) {
      return NextResponse.json({ error: "Image data is required (base64 string)" }, { status: 400 });
    }

    const teacher = await prisma.teacher.findUnique({
      where: { id },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const teacherWithPic = teacher as { profilePicture?: string | null; profilePictureId?: string | null };
    if (teacherWithPic.profilePicture?.includes("cloudinary") && teacherWithPic.profilePictureId) {
      await deleteImage(teacherWithPic.profilePictureId);
    }

    const uploadResult = await uploadImage(image, `teachers/${id}`);
    if (!uploadResult?.url || !uploadResult?.publicId) {
      return NextResponse.json({ error: "Upload did not return a valid URL" }, { status: 500 });
    }

    // Update Teacher document with MongoDB driver so profile picture saves even when Prisma client is out of date
    if (!MONGODB_URI) {
      return NextResponse.json({ error: "Server misconfiguration" }, { status: 500 });
    }
    const client = new MongoClient(MONGODB_URI);
    try {
      await client.connect();
      const db = client.db();
      const result = await db.collection("Teacher").updateOne(
        { _id: new ObjectId(id) },
        { $set: { profilePicture: uploadResult.url, profilePictureId: uploadResult.publicId } }
      );
      if (result.matchedCount === 0) {
        return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
      }
    } finally {
      await client.close();
    }

    return NextResponse.json(
      {
        message: "Profile picture updated successfully",
        profilePicture: uploadResult.url,
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("Error uploading teacher image:", message);
    return NextResponse.json(
      { error: "Failed to upload teacher image" },
      { status: 500 }
    );
  }
}
