import { z } from "zod";

/** EVC Plus phone suffix: 9 or 10 digits (full number is +252 + suffix). */
export const phoneSuffixSchema = z
  .string()
  .regex(/^\d{9,10}$/, "Enter 9 or 10 digits (EVC Plus number without +252)");

const MAX_DECIMAL_PLACES = 4;

/** Amount as string: optional decimal, must parse to a positive number, max 4 decimal places. */
export const amountUsdSchema = z
  .string()
  .min(1, "Amount is required")
  .refine(
    (v) => {
      const n = parseFloat(v);
      return !Number.isNaN(n) && n > 0;
    },
    { message: "Amount must be greater than 0" }
  )
  .refine(
    (v) => {
      const dot = v.indexOf(".");
      if (dot === -1) return true;
      const afterDot = v.slice(dot + 1);
      return afterDot.length <= MAX_DECIMAL_PLACES;
    },
    { message: `Amount can have at most ${MAX_DECIMAL_PLACES} digits after the decimal (e.g. 0.9999)` }
  );

export const localPaymentFormSchema = z.object({
  phoneSuffix: phoneSuffixSchema,
  amount: amountUsdSchema,
});

export type LocalPaymentFormValues = z.infer<typeof localPaymentFormSchema>;
