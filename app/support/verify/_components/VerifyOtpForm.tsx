"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import { verifyOtpSchema } from "@/app/validationSchema/verifyOtpSchema";

const OTP_STORAGE_KEY = "support_otp_code";
const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

function generateOtp(): string {
  return Array.from({ length: OTP_LENGTH }, () => Math.floor(Math.random() * 10)).join("");
}

export default function VerifyOtpForm({ lastTwoDigits = "" }: { lastTwoDigits?: string }) {
  const router = useRouter();
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [currentCode, setCurrentCode] = useState("");
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const storedOtpRef = useRef<string>("");

  const storeOtpAndStartTimer = useCallback(() => {
    const code = generateOtp();
    storedOtpRef.current = code;
    setCurrentCode(code);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(OTP_STORAGE_KEY, code);
    }
    setSecondsLeft(RESEND_SECONDS);
  }, []);

  useEffect(() => {
    storeOtpAndStartTimer();
  }, [storeOtpAndStartTimer]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [secondsLeft]);

  const handleResend = async () => {
    if (secondsLeft > 0) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 600));
    storeOtpAndStartTimer();
    setOtp(Array(OTP_LENGTH).fill(""));
    inputRefs.current[0]?.focus();
    setSending(false);
    toast.success("A new code has been sent.");
  };

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const next = [...otp];
    next[index] = value.slice(-1);
    setOtp(next);
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const next = [...otp];
    pasted.split("").forEach((char, i) => (next[i] = char));
    setOtp(next);
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  const otpString = otp.join("");
  const isComplete = otpString.length === OTP_LENGTH;

  useEffect(() => {
    if (!isComplete) return;
    const parsed = verifyOtpSchema.safeParse({ otpCode: otpString });
    if (!parsed.success) return;

    const stored = typeof window !== "undefined" ? sessionStorage.getItem(OTP_STORAGE_KEY) : storedOtpRef.current;
    const codeToCheck = stored || storedOtpRef.current;
    if (!codeToCheck) return;

    setVerifying(true);
    const timer = setTimeout(() => {
      if (otpString === codeToCheck) {
        if (typeof window !== "undefined") sessionStorage.removeItem(OTP_STORAGE_KEY);
        toast.success(
          "Perfect! Your code is verified and your standing order request is on its way. Jazakumullahu khayran for supporting the Markaz.",
          { duration: 5500 }
        );
        router.push("/support/success");
      } else {
        toast.error("Invalid code. Please check and try again.");
        setOtp(Array(OTP_LENGTH).fill(""));
        inputRefs.current[0]?.focus();
      }
      setVerifying(false);
    }, 400);
    return () => clearTimeout(timer);
  }, [isComplete, otpString, router]);

  const displaySuffix = lastTwoDigits.slice(-2) || "**";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ backgroundColor: "#F5F7FA" }}>
      <div className="w-full max-w-md">
        <Link
          href="/support"
          className="inline-flex items-center gap-2 text-sm font-medium mb-8 hover:opacity-80 transition-opacity"
          style={{ color: "#1D3B6C" }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to form
        </Link>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8 sm:p-10 text-center" style={{ backgroundColor: "#1D3B6C" }}>
            <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Verify your identity</h1>
            <p className="text-white/90 text-sm mt-2">
              We sent a 6-digit code to your number ending in <strong>••{displaySuffix}</strong>
            </p>
          </div>

          <div className="p-8 sm:p-10">
            <p className="text-sm text-gray-500 text-center mb-6">Enter the code below</p>

            <div
              className="flex justify-center gap-2 sm:gap-3 mb-8"
              onPaste={handlePaste}
            >
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={(el) => { inputRefs.current[i] = el; }}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(i, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(i, e)}
                  disabled={verifying}
                  className="w-11 h-14 sm:w-12 sm:h-14 text-center text-xl font-bold rounded-xl border-2 bg-gray-50 focus:bg-white focus:border-[#2E7D32] focus:ring-2 focus:ring-[#2E7D32]/20 outline-none transition-all"
                  style={{ borderColor: digit ? "#2E7D32" : "#E5E7EB" }}
                />
              ))}
            </div>

            {verifying && (
              <div className="flex justify-center mb-6">
                <Loader2 className="w-6 h-6 animate-spin text-[#2E7D32]" />
              </div>
            )}

            <div className="text-center">
              <p className="text-sm text-gray-500 mb-2">
                {secondsLeft > 0 ? (
                  <>Resend code in <span className="font-semibold text-[#1D3B6C]">{secondsLeft}s</span></>
                ) : (
                  "Didn't receive the code?"
                )}
              </p>
              <Button
                type="button"
                variant="ghost"
                disabled={secondsLeft > 0 || sending}
                onClick={handleResend}
                className="font-semibold text-[#2E7D32] hover:bg-[#2E7D32]/10"
              >
                {sending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    Sending...
                  </>
                ) : (
                  "Resend code"
                )}
              </Button>
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-6">
          For security, this code expires after 10 minutes.
        </p>

        {process.env.NODE_ENV === "development" && currentCode && (
          <p className="text-center text-xs text-amber-600 mt-4 font-mono">
            Dev: Your code is <strong>{currentCode}</strong>
          </p>
        )}
      </div>
    </div>
  );
}
