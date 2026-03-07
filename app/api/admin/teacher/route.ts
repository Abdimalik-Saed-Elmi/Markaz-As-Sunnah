import { NextRequest, NextResponse } from "next/server";
import prisma from "@/prisma/client";
import { teacherSchema } from "@/app/validationSchema/teacherSchema";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { parseJsonBody, handlePrismaError, hasPayload, getEffectiveBranchId, apiJson } from "@/lib/apiHelpers";
import type { SessionWithBranch } from "@/lib/branchContext";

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
    const branchId = getEffectiveBranchId(request, session as SessionWithBranch) ?? undefined;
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
        otherAttachments: Array.isArray(data.otherAttachments) ? data.otherAttachments : null,
        ...(branchId && { branchId }),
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

// GET: Fetch teachers with optional pagination (?page=1&limit=20) and branch scope (session or active-institution cookie)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(AuthOptions);
    if (!session?.user?.id) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

    const branchId = getEffectiveBranchId(request, session as SessionWithBranch);
    const where = { ...(branchId && { branchId }) };
    const { searchParams } = new URL(request.url);
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const usePagination = pageParam != null || limitParam != null;
    const page = Math.max(1, parseInt(pageParam ?? "1", 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(limitParam ?? "20", 10) || 20));
    const skip = (page - 1) * limit;

    if (usePagination) {
      const [teachers, total] = await Promise.all([
        prisma.teacher.findMany({
          where,
          include: { users: true },
          orderBy: { createdAt: "desc" },
          skip,
          take: limit,
        }),
        prisma.teacher.count({ where }),
      ]);
      return apiJson({ items: teachers, total, page, limit });
    }

    const teachers = await prisma.teacher.findMany({
      where,
      include: { users: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(teachers, { status: 200 });
  } catch (error) {
    return handlePrismaError(error);
  }
}
