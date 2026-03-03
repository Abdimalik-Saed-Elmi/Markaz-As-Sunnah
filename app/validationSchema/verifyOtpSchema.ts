import { z } from "zod";

const OTP_LENGTH = 6;

export const verifyOtpSchema = z.object({
  otpCode: z
    .string()
    .length(OTP_LENGTH, `Code must be ${OTP_LENGTH} digits`)
    .regex(/^\d+$/, "Code must contain only digits"),
});

export type VerifyOtpValues = z.infer<typeof verifyOtpSchema>;
