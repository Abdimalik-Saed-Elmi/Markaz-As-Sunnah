import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { teacherSchema } from "@/app/validationSchema/teacherSchema";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { parseJsonBody, handlePrismaError, hasPayload } from "@/lib/apiHelpers";

// POST: Create a new teacher
export async function POST(request: NextRequest) {
  const session = await getServerSession(AuthOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = await parseJsonBody(request);
  if ("response" in parsed) return parsed.response;
  const body = parsed.body;

  try {
    const validation = teacherSchema.safeParse(body);
    if (!validation.success) return NextResponse.json(validation.error.format(), { status: 400 });

    const data = validation.data;
    const teacher = await prisma.teacher.create({
      data: {
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        address: data.address,
        hireDate: data.hireDate,
        phone: data.phone ?? undefined,
        email: data.email ?? undefined,
        employmentType: data.employmentType,
        addressRegion: data.addressRegion ?? null,
        addressDistrict: data.addressDistrict ?? null,
        addressNeighborhood: data.addressNeighborhood ?? null,
        clanName: data.clanName ?? null,
        clanSub: data.clanSub ?? null,
        clanLineage: data.clanLineage ?? null,
        hasGuarantor: data.hasGuarantor ?? false,
        guarantorName: data.guarantorName ?? null,
        guarantorPhone: data.guarantorPhone ?? null,
        guarantorRelationship: data.guarantorRelationship ?? null,
        guarantorAddress: data.guarantorAddress ?? null,
        guarantorIdNumber: data.guarantorIdNumber ?? null,
        medicalCertificateUrl: data.medicalCertificateUrl ?? null,
        identityDocUrl: data.identityDocUrl ?? null,
        identityDocType: data.identityDocType ?? null,
      },
    });

    if (!hasPayload(teacher)) {
      return NextResponse.json(
        { error: "No data returned from server." },
        { status: 500 }
      );
    }
    return NextResponse.json(teacher, { status: 201 });
  } catch (error) {
    return handlePrismaError(error);
  }
}

// GET: Fetch all teachers
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const teachers = await prisma.teacher.findMany({
      include: { users: true },
    });

    return NextResponse.json(teachers, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}
