import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { uploadImage, deleteImage } from "@/lib/cloudinary";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { image } = body;

    if (!image) {
      return NextResponse.json({ error: "Image data is required" }, { status: 400 });
    }

    // Check if student exists
    const student = await prisma.student.findUnique({
      where: { id },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // If student already has a profile picture stored with a public ID, delete it from Cloudinary
    if (student.profilePicture && student.profilePicture.includes('cloudinary') && student.profilePictureId) {
      await deleteImage(student.profilePictureId);
    }

    // Upload the new image to Cloudinary
    const uploadResult = await uploadImage(image, `students/${id}`);

    // Update the student's profile picture URL
    const updatedStudent = await prisma.student.update({
      where: { id },
      data: {
        profilePicture: uploadResult.url,
        profilePictureId: uploadResult.publicId,
      },
    });

    return NextResponse.json(
      { 
        message: "Profile picture updated successfully", 
        profilePicture: updatedStudent.profilePicture 
      }, 
      { status: 200 }
    );
  } catch (error) {
    console.error("Error uploading student image:", error);
    return NextResponse.json(
      { error: "Failed to upload student image" },
      { status: 500 }
    );
  }
}
