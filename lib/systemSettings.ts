import prisma from "@/prisma/client";

export type SystemSettingsResult = {
  educationMode: "FREE" | "PAID";
  feesEnabled: boolean;
};

const DEFAULT_SETTINGS: SystemSettingsResult = {
  educationMode: "FREE",
  feesEnabled: false,
};

/**
 * Get system settings. Ensures a single record exists (creates with defaults if none).
 */
export async function getSystemSettings(): Promise<SystemSettingsResult> {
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
  return {
    educationMode: settings.educationMode as "FREE" | "PAID",
    feesEnabled: settings.feesEnabled,
  };
}

/** Message returned when fees module is disabled (education is free). */
export const FEES_DISABLED_MESSAGE = "Education is free. Fees module is disabled.";

/**
 * Return 403 JSON response when fees are disabled. Use in fee/invoice routes.
 */
export function feesDisabledResponse() {
  return {
    json: { error: FEES_DISABLED_MESSAGE, code: "FEES_DISABLED" },
    status: 403 as const,
  };
}

/** Always return 403 for fee routes (system is donations-only). Use for POST. */
export function alwaysFeesDisabledResponse() {
  return {
    json: { error: FEES_DISABLED_MESSAGE, code: "FEES_DISABLED" },
    status: 403 as const,
  };
}

/** Return 200 with disabled payload for GET so UI can show message instead of error. */
export function feesDisabled200Response() {
  return {
    json: { code: "FEES_DISABLED" as const, message: FEES_DISABLED_MESSAGE, data: [] },
    status: 200 as const,
  };
}
