import { NextRequest, NextResponse } from "next/server";
import { getActiveBranchId } from "@/lib/branchContext";
import { ACTIVE_BRANCH_COOKIE } from "@/lib/branchContext";
import type { SessionWithBranch } from "@/lib/branchContext";

/**
 * Consistent API JSON format: { success, data, message? }.
 * Use for list endpoints and when clients expect this shape.
 */
export function apiJson<T>(
  data: T,
  options?: { status?: number; message?: string }
): NextResponse {
  const status = options?.status ?? 200;
  const body = { success: status >= 200 && status < 300, data, ...(options?.message && { message: options.message }) };
  return NextResponse.json(body, { status });
}

/** Roles that are scoped to a single branch; they must have branchId in session. */
const BRANCH_SCOPED_ROLES = ["BRANCH_ADMIN", "BRANCH_SUPER_ADMIN", "branchAdmin"] as const;

/**
 * Get session and optional branchId for branch-scoped queries.
 * When session.branchId is set, all branch-scoped Prisma queries must include where: { branchId: session.branchId }.
 * When session.branchId is not set (e.g. global admin), do not filter by branchId.
 */
export function getBranchIdFromSession(session: { user?: { branchId?: string | null; role?: string } } | null): string | null {
  return session?.user?.branchId ?? null;
}

/**
 * Get effective branch ID for admin list/create APIs: session.branchId for branch-scoped roles,
 * or activeBranchId cookie for global admins (so institution switcher scopes data).
 */
export function getEffectiveBranchId(
  request: NextRequest,
  session: SessionWithBranch | null
): string | null {
  const cookieValue = request.cookies.get(ACTIVE_BRANCH_COOKIE)?.value;
  return getActiveBranchId(session, cookieValue);
}

/**
 * For branch-scoped admin roles, branchId must exist in session.
 * Returns 403 response if role is branch-scoped and branchId is missing; otherwise null.
 */
export function requireBranchIdForRole(
  session: { user?: { id?: string; branchId?: string | null; role?: string } } | null
): NextResponse | null {
  if (!(session?.user && "id" in session.user && session.user.id)) return null;
  const role = (session.user as { role?: string }).role;
  const branchId = session.user?.branchId ?? null;
  if (role && (BRANCH_SCOPED_ROLES as readonly string[]).includes(role) && !branchId) {
    return NextResponse.json({ success: false, message: "Branch context required" }, { status: 403 });
  }
  return null;
}

/**
 * Ensure Prisma client has the Expense model (generated from schema).
 * Returns a 503 NextResponse if the expense delegate is missing (run: npx prisma generate, then restart dev server).
 */
export function requireExpenseDelegate(prisma: { expense?: unknown }): NextResponse | null {
  if (prisma.expense != null && typeof (prisma.expense as { findMany: unknown }).findMany === "function") {
    return null;
  }
  return NextResponse.json(
    {
      success: false,
      message: "Expense module not available. Run: npx prisma generate, then restart the dev server.",
    },
    { status: 503 }
  );
}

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

/**
 * MongoDB/Prisma "field is null or unset" helper.
 *
 * In Prisma+MongoDB, `{ field: null }` only matches documents where the field
 * **exists** and is null. Documents where the field was never written are NOT
 * matched. `{ isSet: false }` catches those. Combine both for safety.
 */
export function mongoNullOrUnset(field: string) {
  return { OR: [{ [field]: null }, { [field]: { isSet: false } }] };
}

/**
 * MongoDB/Prisma "not soft-deleted" filter for the Expense model.
 *
 * In MongoDB, a field that was never written to a document is NOT matched by
 * `{ deletedAt: null }` — Prisma translates that to `{ deletedAt: { $eq: null } }`
 * which only matches documents where the field **exists** and is null.
 * Documents where the field is absent (never set) are silently excluded.
 *
 * `{ isSet: false }` is the Prisma-MongoDB filter for "field does not exist on the document".
 * We combine both to safely cover:
 *   - legacy rows where the field was never written  →  isSet: false
 *   - rows explicitly un-deleted (deletedAt set back to null)  →  equals null
 */
export const EXPENSE_NOT_DELETED = {
  OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
} as const;
