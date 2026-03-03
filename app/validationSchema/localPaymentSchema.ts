import { z } from "zod";

/** EVC Plus phone suffix: 9 or 10 digits (full number is +252 + suffix). */
export const phoneSuffixSchema = z
  .string()
  .regex(/^\d{9,10}$/, "Enter 9 or 10 digits (EVC Plus number without +252)");

/** Amount as string: optional decimal, must parse to a positive number. */
export const amountUsdSchema = z
  .string()
  .min(1, "Amount is required")
  .refine(
    (v) => {
      const n = parseFloat(v);
      return !Number.isNaN(n) && n > 0;
    },
    { message: "Amount must be greater than 0" }
  );

export const localPaymentFormSchema = z.object({
  phoneSuffix: phoneSuffixSchema,
  amount: amountUsdSchema,
});

export type LocalPaymentFormValues = z.infer<typeof localPaymentFormSchema>;
