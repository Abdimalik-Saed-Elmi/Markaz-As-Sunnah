import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { createParentSchema } from "@/app/validationSchema/parentSchema";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// POST: Create a new parent
export async function POST(request: NextRequest) {
  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const validation = createParentSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.format() },
        { status: 400 }
      );
    }

    const d = validation.data;
    const parent = await prisma.parent.create({
      data: {
        firstName: d.firstName,
        lastName: d.lastName,
        email: (d.email && d.email.trim()) ? d.email : null,
        phone: d.phone,
        occupation: d.occupation ?? null,
      },
    });

    if (!hasPayload(parent)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(parent, { status: 201 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// GET: Fetch all parents
export async function GET() {
  try {
    const parents = await prisma.parent.findMany({
      include: { students: true },
    });
    return NextResponse.json(parents, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}
