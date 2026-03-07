"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, AlertCircle, Smartphone, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import evcPlusLogo from "./image.png";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { localPaymentFormSchema } from "@/app/validationSchema/localPaymentSchema";
import toast from "react-hot-toast";

const colors = {
  navy: "#1D3B6C",
  green: "#2E7D32",
  cream: "#F5F7FA",
  white: "#FFFFFF",
  textMuted: "#5C6B7A",
  border: "#E2E8F0",
  borderActive: "#2E7D32",
};

type PaymentType = "local" | "online";
type LocalProvider = "zaad" | "evc" | "sahal";
type PaymentStatus = "waiting" | "success" | "rejected";

const EVC_PREFIX = "+252 ";

export default function LocalPaymentForm() {
  const [paymentType, setPaymentType] = useState<PaymentType>("local");
  const [provider, setProvider] = useState<LocalProvider>("evc");
  const [phoneSuffix, setPhoneSuffix] = useState("");
  const [amount, setAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("waiting");

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "");
    if (raw.length <= 10) setPhoneSuffix(raw);
  };

  const MAX_DECIMAL_PLACES = 4;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value.replace(/[^\d.]/g, "");
    // Only one decimal point: keep first, drop rest
    const idx = v.indexOf(".");
    if (idx !== -1) v = v.slice(0, idx + 1) + v.slice(idx + 1).replace(/\./g, "");
    // After a leading 0, only . is allowed before digits: 01 -> 0.1, 001 -> 0.01
    if (/^0+$/.test(v)) v = "0";
    else if (/^0+([1-9]\d*)$/.test(v)) v = "0." + v.replace(/^0+/, "").slice(0, MAX_DECIMAL_PLACES);
    // Always cap decimal part to 4 digits (0.9999 valid, 0.12349 → 0.1234)
    const dotIdx = v.indexOf(".");
    if (dotIdx !== -1) {
      const whole = v.slice(0, dotIdx);
      const dec = v.slice(dotIdx + 1, dotIdx + 1 + MAX_DECIMAL_PLACES);
      v = dec.length > 0 ? `${whole}.${dec}` : whole || "0";
    }
    setAmount(v);
  };

  const fullPhone = EVC_PREFIX + phoneSuffix;
  const validation = localPaymentFormSchema.safeParse({ phoneSuffix, amount });
  const isValid = validation.success;

  const handlePayNow = async () => {
    const submitValidation = localPaymentFormSchema.safeParse({ phoneSuffix, amount });
    if (!submitValidation.success) return;
    setIsSubmitting(true);
    setPaymentStatus("waiting");
    setDialogOpen(true);
    const phone = "252" + phoneSuffix;
    const amountNum = parseFloat(amount);
    try {
      const res = await fetch("/api/local", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, amount: amountNum }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data?.error || "Payment failed. Please try again.");
        setDialogOpen(false);
        return;
      }
      const desc = (data?.params?.description || "").toLowerCase();
      const code = (data?.params?.responseCode || data?.params?.resultCode || data?.params?.status || "").toLowerCase();
      const isRejected =
        /reject|cancel|fail|denied|declined/.test(desc) ||
        /reject|cancel|fail|denied|declined/.test(code);
      if (isRejected) {
        setPaymentStatus("rejected");
        toast.error(data?.params?.description || "Payment was rejected.");
      } else {
        setPaymentStatus("success");
        toast.success(data?.params?.description || "Payment request sent. Confirm on your phone.");
      }
    } catch {
      toast.error("Network error. Please try again.");
      setDialogOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    if (paymentStatus === "success") {
      setPhoneSuffix("");
      setAmount("");
    }
  };

  const handleUserRejectedOrCancelled = () => {
    setPaymentStatus("rejected");
    setIsSubmitting(false);
  };

  const isEVC = provider === "evc";
  const isNotIntegrated = provider === "zaad" || provider === "sahal";

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.cream }}>
      <div className="max-w-lg mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium hover:opacity-80 transition-opacity"
            style={{ color: colors.navy }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <Image src="/logo.jpeg" alt="RIDWAN FOUNDATION" width={56} height={56} className="rounded-xl" />
          <div>
            <h1 className="text-xl font-bold" style={{ color: colors.navy }}>
              Payments
            </h1>
            <p className="text-sm mt-0.5" style={{ color: colors.textMuted }}>
              Support RIDWAN FOUNDATION
            </p>
          </div>
        </div>

        {/* Payment type toggle */}
        <div className="flex rounded-xl overflow-hidden border" style={{ borderColor: colors.border }}>
          <button
            type="button"
            onClick={() => setPaymentType("local")}
            className={cn(
              "flex-1 py-3 px-4 text-sm font-semibold transition-colors",
              paymentType === "local"
                ? "text-white"
                : "bg-white text-gray-500 hover:bg-gray-50"
            )}
            style={paymentType === "local" ? { backgroundColor: colors.green } : {}}
          >
            Local Payment
          </button>
          <button
            type="button"
            onClick={() => setPaymentType("online")}
            className={cn(
              "flex-1 py-3 px-4 text-sm font-semibold transition-colors",
              paymentType === "online"
                ? "text-white"
                : "bg-white text-gray-500 hover:bg-gray-50"
            )}
            style={paymentType === "online" ? { backgroundColor: colors.green } : {}}
          >
            Online Payment
          </button>
        </div>

        {paymentType === "local" && (
          <div
            className="mt-6 rounded-2xl p-6 sm:p-8 border"
            style={{ backgroundColor: colors.white, borderColor: colors.border }}
          >
            <h2 className="text-base font-semibold mb-4" style={{ color: colors.navy }}>
              Local Payment Options
            </h2>

            {/* Provider selection */}
            <div className="space-y-2 mb-6">
              {(["zaad", "evc", "sahal"] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setProvider(p)}
                  className={cn(
                    "w-full py-3 px-4 rounded-lg text-left text-sm font-medium transition-all border-2",
                    provider === p
                      ? "border-green-600 bg-green-50"
                      : "border-gray-200 bg-white hover:border-gray-300"
                  )}
                  style={
                    provider === p
                      ? { borderColor: colors.borderActive, backgroundColor: "rgba(46, 125, 50, 0.06)" }
                      : {}
                  }
                >
                  <span className="capitalize">{p === "evc" ? "EVC Plus (Hormuud)" : p}</span>
                </button>
              ))}
            </div>

            {/* EVC Plus: logo, phone + amount + Pay now */}
            {isEVC && (
              <div className="space-y-5">
                {/* EVC Plus branding – fits card, shows text clearly */}
                <div
                  className="rounded-xl flex items-center justify-center overflow-hidden border"
                  style={{
                    backgroundColor: colors.cream,
                    borderColor: colors.border,
                    padding: "0.875rem 1.25rem",
                  }}
                >
                  <div
                    className="overflow-hidden flex items-center justify-center"
                    style={{ width: "100%", maxWidth: 260, height: 48 }}
                  >
                    <Image
                      src={evcPlusLogo}
                      alt="EVC Plus Service"
                      width={520}
                      height={96}
                      className="object-cover object-left h-full w-full"
                      style={{
                        width: "200%",
                        maxWidth: "none",
                        objectPosition: "left center",
                      }}
                      priority
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.navy }}>
                    Enter your payment number
                  </label>
                  <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: colors.border }}>
                    <span
                      className="flex items-center px-3 text-sm font-medium shrink-0"
                      style={{ backgroundColor: "#f1f5f9", color: colors.textMuted }}
                    >
                      {EVC_PREFIX}
                    </span>
                    <Input
                      type="tel"
                      placeholder="123456789"
                      value={phoneSuffix}
                      onChange={handlePhoneChange}
                      minLength={9}
                      maxLength={10}
                      className="border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                  <p className="text-xs mt-1" style={{ color: colors.textMuted }}>
                    EVC Plus numbers start with +252
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: colors.navy }}>
                    Enter your amount (USD)
                  </label>
                  <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: colors.border }}>
                    <span
                      className="flex items-center pl-3 text-sm font-semibold shrink-0"
                      style={{ backgroundColor: "#f1f5f9", color: colors.textMuted }}
                    >
                      $
                    </span>
                    <Input
                      type="text"
                      placeholder="0.00"
                      value={amount}
                      onChange={handleAmountChange}
                      inputMode="decimal"
                      className="border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0"
                    />
                  </div>
                </div>

                {!isValid && (phoneSuffix !== "" || amount !== "") && (
                  <p
                    className="text-sm text-center py-2 px-3 rounded-lg"
                    style={{ backgroundColor: "rgba(29, 59, 108, 0.06)", color: colors.textMuted }}
                  >
                    Please enter a valid payment number (9–10 digits) and amount to continue.
                  </p>
                )}

                <Button
                  onClick={handlePayNow}
                  disabled={!isValid || isSubmitting}
                  className="w-full py-6 text-base font-semibold hover:opacity-95"
                  style={{ backgroundColor: colors.green, color: colors.white }}
                >
                  {isSubmitting ? (
                    <>
                      <span className="animate-pulse">Processing…</span>
                    </>
                  ) : (
                    "Pay now"
                  )}
                </Button>
              </div>
            )}

            {/* ZAAD / SAHAL: not integrated message */}
            {isNotIntegrated && (
              <div
                className="rounded-xl p-6 sm:p-8 text-center border"
                style={{
                  backgroundColor: "#FFFBEB",
                  borderColor: "#FCD34D",
                }}
              >
                <div className="flex justify-center mb-3">
                  <div
                    className="rounded-full p-3"
                    style={{ backgroundColor: "rgba(251, 191, 36, 0.3)" }}
                  >
                    <AlertCircle className="h-8 w-8" style={{ color: "#B45309" }} />
                  </div>
                </div>
                <h3 className="text-base font-semibold mb-2" style={{ color: colors.navy }}>
                  Coming soon
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: colors.textMuted }}>
                  Sorry, SAHAL or ZAAD payment is not yet integrated into the system.
                  Please use EVC Plus (Hormuud) for now.
                </p>
                <div className="mt-4 flex justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setProvider("evc")}
                    className="border-green-600 text-green-700 hover:bg-green-50"
                  >
                    <Smartphone className="h-4 w-4 mr-2" />
                    Switch to EVC Plus
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {paymentType === "online" && (
          <div
            className="mt-6 rounded-2xl p-6 sm:p-8 border text-center"
            style={{ backgroundColor: colors.white, borderColor: colors.border }}
          >
            <p className="text-sm" style={{ color: colors.textMuted }}>
              Online payment options will be available soon.
            </p>
          </div>
        )}
      </div>

      {/* Payment status dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => !open && handleCloseDialog()}>
        <DialogContent
          className="sm:max-w-md rounded-2xl border-0 shadow-2xl overflow-hidden p-0"
          onPointerDownOutside={(e) => paymentStatus === "waiting" && e.preventDefault()}
          onEscapeKeyDown={(e) => paymentStatus === "waiting" && e.preventDefault()}
        >
          <div className="p-6 sm:p-8">
            {paymentStatus === "waiting" ? (
              <>
                <div className="flex flex-col items-center text-center">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center mb-6 animate-pulse"
                    style={{ backgroundColor: "rgba(46, 125, 50, 0.15)" }}
                  >
                    <Loader2 className="w-10 h-10 animate-spin" style={{ color: colors.green }} />
                  </div>
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold" style={{ color: colors.navy }}>
                      Processing your payment
                    </DialogTitle>
                    <DialogDescription className="mt-2 text-base" style={{ color: colors.textMuted }}>
                      A payment request has been sent to <strong>{fullPhone}</strong> for{" "}
                      <strong>${amount} USD</strong>.
                    </DialogDescription>
                  </DialogHeader>
                  <p className="mt-4 text-sm" style={{ color: colors.textMuted }}>
                    Confirm the payment on your phone. You may receive an OTP to complete the transaction.
                  </p>
                  <button
                    type="button"
                    onClick={handleUserRejectedOrCancelled}
                    className="mt-6 text-sm font-medium underline hover:no-underline"
                    style={{ color: colors.textMuted }}
                  >
                    I cancelled or the payment was rejected on my phone
                  </button>
                </div>
              </>
            ) : paymentStatus === "rejected" ? (
              <>
                <div className="flex flex-col items-center text-center">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                    style={{ backgroundColor: "rgba(185, 28, 28, 0.1)" }}
                  >
                    <XCircle className="w-12 h-12" style={{ color: "#B91C1C" }} />
                  </div>
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold" style={{ color: "#B91C1C" }}>
                      Payment was not successfully sent
                    </DialogTitle>
                    <DialogDescription className="mt-2 text-base" style={{ color: colors.textMuted }}>
                      The payment to <strong>{fullPhone}</strong> for <strong>${amount} USD</strong> was cancelled or
                      rejected. No amount was deducted. You can try again when you are ready.
                    </DialogDescription>
                  </DialogHeader>
                </div>
                <div className="mt-8 flex justify-center">
                  <Button
                    onClick={handleCloseDialog}
                    className="px-8 py-6 text-base font-semibold rounded-xl"
                    style={{ backgroundColor: colors.navy, color: colors.white }}
                  >
                    Close
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="flex flex-col items-center text-center">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center mb-6 animate-in zoom-in-95 duration-300"
                    style={{ backgroundColor: "rgba(46, 125, 50, 0.15)" }}
                  >
                    <CheckCircle2 className="w-12 h-12" style={{ color: colors.green }} />
                  </div>
                  <DialogHeader>
                    <DialogTitle className="text-xl font-bold" style={{ color: colors.green }}>
                      Payment successfully sent
                    </DialogTitle>
                    <DialogDescription className="mt-2 text-base" style={{ color: colors.textMuted }}>
                      Your donation of <strong>${amount} USD</strong> has been received. Jazakumullahu khayran for
                      supporting the Markaz.
                    </DialogDescription>
                  </DialogHeader>
                  <p className="mt-4 text-sm" style={{ color: colors.textMuted }}>
                    May Allah accept your charity and bless the students.
                  </p>
                </div>
                <div className="mt-8 flex justify-center">
                  <Button
                    onClick={handleCloseDialog}
                    className="px-8 py-6 text-base font-semibold rounded-xl"
                    style={{ backgroundColor: colors.green, color: colors.white }}
                  >
                    Done
                  </Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
