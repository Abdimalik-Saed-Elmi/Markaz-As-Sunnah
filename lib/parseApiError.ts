/**
 * Normalize API error responses into user-friendly messages.
 * Use for toasts and form errors (no raw stack traces or generic "server error").
 */
export function parseApiError(error: unknown): string {
  if (error == null) return "Something went wrong. Please try again.";

  const err = error as {
    response?: { data?: { message?: string; error?: string }; status?: number };
    message?: string;
  };

  const body = err.response?.data;
  const message =
    typeof body?.message === "string"
      ? body.message
      : typeof body?.error === "string"
        ? body.error
        : typeof err.message === "string"
          ? err.message
          : "";

  const lower = message.toLowerCase();

  // Duplicate / unique constraint (Prisma P2002 or common phrases)
  if (
    lower.includes("already exists") ||
    lower.includes("unique constraint") ||
    lower.includes("p2002") ||
    lower.includes("duplicate")
  ) {
    return "This name already exists. Please choose a different name.";
  }

  if (message) return message;
  return "Something went wrong. Please try again.";
}
