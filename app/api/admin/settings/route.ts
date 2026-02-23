import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { isAdminSession } from "@/lib/auth";
import { getSystemSettings } from "@/lib/systemSettings";
import { z } from "zod";

const updateSettingsSchema = z.object({
  educationMode: z.enum(["FREE", "PAID"]).optional(),
  feesEnabled: z.boolean().optional(),
});

// GET: Fetch system settings (admin only)
export async function GET() {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const settings = await getSystemSettings();
    return NextResponse.json({ success: true, data: settings });
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// PUT: Update system settings (admin only)
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session || !isAdminSession(session)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validation = updateSettingsSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(validation.error.format(), { status: 400 });
    }

    let settings = await prisma.systemSettings.findFirst({
      orderBy: { createdAt: "asc" },
    });
    if (!settings) {
      settings = await prisma.systemSettings.create({
        data: {
          educationMode: "FREE",
          feesEnabled: false,
        },
      });
    }

    const updated = await prisma.systemSettings.update({
      where: { id: settings.id },
      data: {
        ...(validation.data.educationMode !== undefined && {
          educationMode: validation.data.educationMode,
        }),
        ...(validation.data.feesEnabled !== undefined && {
          feesEnabled: validation.data.feesEnabled,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        educationMode: updated.educationMode,
        feesEnabled: updated.feesEnabled,
      },
      message: "Settings updated successfully",
    });
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}
