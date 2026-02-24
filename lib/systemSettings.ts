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

/** Message returned when tuition-based finance is removed (donations + expenses only). */
export const FEES_DISABLED_MESSAGE = "Feature disabled: tuition-based finance removed.";

/** Message for 410 Gone – paid finance removed. */
export const PAID_FINANCE_GONE_MESSAGE = "Disabled: students are free.";

/**
 * Return 410 Gone for removed paid-finance APIs (fee, invoice, assign, sponsor payments, etc.).
 * Use in all fee/invoice/assign/category/financial-summary/sponsor-payments routes.
 */
export function paidFinanceGoneResponse() {
  return {
    json: { success: false, message: PAID_FINANCE_GONE_MESSAGE },
    status: 410 as const,
  };
}

/**
 * Return 403 JSON response when fees are disabled. Use in fee/invoice routes.
 */
export function feesDisabledResponse() {
  return {
    json: { error: FEES_DISABLED_MESSAGE, code: "FEES_DISABLED" },
    status: 403 as const,
  };
}

/** Always return 410 Gone for fee routes (system is donations-only). */
export function alwaysFeesDisabledResponse() {
  return paidFinanceGoneResponse();
}

/** Return 200 with disabled payload for GET so UI can show message instead of error. */
export function feesDisabled200Response() {
  return {
    json: { code: "FEES_DISABLED" as const, message: FEES_DISABLED_MESSAGE, data: [] },
    status: 200 as const,
  };
}
