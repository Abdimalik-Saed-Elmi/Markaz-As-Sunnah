import { NextResponse } from "next/server";

/**
 * Safely parse request body as JSON. Use in API routes instead of raw request.json().
 * Returns null and does not send response if parsing succeeds and body is a non-array object.
 * Otherwise returns a NextResponse (400) that the route should return.
 */
export async function parseJsonBody(
  request: Request
): Promise<{ body: Record<string, unknown> } | { response: NextResponse }> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      response: NextResponse.json(
        { error: "Invalid JSON body." },
        { status: 400 }
      ),
    };
  }
  if (body == null || typeof body !== "object" || Array.isArray(body)) {
    return {
      response: NextResponse.json(
        { error: "Request body must be a JSON object." },
        { status: 400 }
      ),
    };
  }
  return { body: body as Record<string, unknown> };
}

/**
 * Handle Prisma errors in catch blocks. Returns NextResponse for 409 (P2002) or 500.
 * Use after catching in API routes: if (isPrismaError(error)) return handlePrismaError(error);
 */
export function handlePrismaError(error: unknown): NextResponse {
  const prismaError = error as { code?: string; meta?: { target?: string[] } };
  if (prismaError?.code === "P2002") {
    const target = prismaError.meta?.target;
    const field = Array.isArray(target) && target.length > 0 ? target[0] : null;
    const message =
      field === "email"
        ? "A record with this email already exists."
        : field === "phone"
          ? "A record with this phone number already exists."
          : "This record already exists (duplicate value).";
    return NextResponse.json({ error: message }, { status: 409 });
  }
  console.error("API error:", error);
  return NextResponse.json(
    { error: "An unexpected error occurred." },
    { status: 500 }
  );
}

/** Check payload is non-null before returning. Call before NextResponse.json(data). */
export function hasPayload(data: unknown): data is NonNullable<typeof data> {
  return data != null;
}
