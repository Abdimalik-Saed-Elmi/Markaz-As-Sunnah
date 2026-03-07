"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { supportFormSchema, type SupportFormValues } from "@/app/validationSchema/supportFormSchema";
import { ArrowLeft, Loader2, ShieldCheck } from "lucide-react";
import toast from "react-hot-toast";
import SalaamSomaliBankLogo from "./SalaamSomaliBankLogo";

const colors = {
  navy: "#1D3B6C",
  green: "#2E7D32",
  cream: "#F5F7FA",
  white: "#FFFFFF",
  textMuted: "#5C6B7A",
};

const CREDIT_ACCOUNT = {
  accountName: "RIDWAN FOUNDATION",
  accountNumber: "37446405",
  purpose: "TAAKULEEYNTA MARKAZ SUNAH",
};

const NOTE_SO =
  "Please ensure you provide the correct account number. If you provide incorrect information, the payment may go to the wrong place.";

function getLastTwoDigits(value: string): string {
  const digits = (value || "").replace(/\D/g, "");
  return digits.slice(-2);
}

export default function SupportForm() {
  const router = useRouter();
  const form = useForm<SupportFormValues>({
    resolver: zodResolver(supportFormSchema),
    defaultValues: {
      branch: "HQ",
      debitAccountName: "",
      debitAccountNumber: "",
      debitMobileNumber: "",
      amountInFigures: "",
      amountInWords: "",
      frequency: "monthly",
      startDate: "",
      endDate: "",
      creditAccountName: CREDIT_ACCOUNT.accountName,
      creditAccountNumber: CREDIT_ACCOUNT.accountNumber,
      creditPurposeOfPayment: CREDIT_ACCOUNT.purpose,
    },
  });

  const frequency = form.watch("frequency");
  const isOpen = frequency === "open";

  const onSubmit = async (values: SupportFormValues) => {
    try {
      // Simulate submit; in production call API then redirect
      await new Promise((r) => setTimeout(r, 800));
      const lastTwo = getLastTwoDigits(values.debitMobileNumber) || getLastTwoDigits(values.debitAccountNumber) || "**";
      router.push(`/support/verify?to=${encodeURIComponent(lastTwo)}`);
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.cream }}>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium mb-6 hover:opacity-80 transition-opacity"
          style={{ color: colors.navy }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        {/* Markaz header */}
        <div className="flex items-center gap-4 mb-6">
          <Image src="/logo.jpeg" alt="RIDWAN FOUNDATION" width={56} height={56} className="rounded-xl" />
          <div>
            <h1 className="text-xl font-bold" style={{ color: colors.navy }}>
              RIDWAN FOUNDATION
            </h1>
            <p className="text-sm mt-0.5" style={{ color: colors.textMuted }}>
              Standing Order / Support Form
            </p>
          </div>
        </div>

        {/* Primary: Direct payment via EVC Plus */}
        <div className="mb-6 p-4 rounded-2xl border-2" style={{ borderColor: colors.green, backgroundColor: "rgba(46, 125, 50, 0.08)" }}>
          <p className="text-sm font-medium mb-3" style={{ color: colors.navy }}>
            Prefer to pay directly? Use EVC Plus for instant transfer.
          </p>
          <Link
            href="/support/payment"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors hover:opacity-90"
            style={{ backgroundColor: colors.green, color: colors.white }}
          >
            Pay via EVC Plus (Hormuud)
          </Link>
        </div>

        {/* Bank partner strip – builds trust */}
        <div
          className="rounded-2xl border-2 mb-8 p-6 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 min-w-0"
          style={{
            backgroundColor: colors.white,
            borderColor: "#0EA5E9",
            boxShadow: "0 8px 24px rgba(14, 165, 233, 0.18)",
          }}
        >
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 sm:gap-6 min-w-0 flex-1 sm:flex-initial w-full sm:w-auto">
            <SalaamSomaliBankLogo height={80} blockOnMobile className="flex-shrink-0" />
            <div className="hidden sm:block w-px self-stretch min-h-14 bg-gray-200 flex-shrink-0" />
          </div>
          <div className="flex items-center justify-center sm:justify-end gap-3 text-base font-semibold shrink-0" style={{ color: colors.navy }}>
            <ShieldCheck className="h-6 w-6 shrink-0" style={{ color: colors.green }} />
            <span>Pay securely via Salaam Somali Bank</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 sm:p-8 space-y-8">
              {/* Debit Account */}
              <section>
                <div
                  className="rounded-t-lg -mx-6 sm:-mx-8 -mt-6 sm:-mt-8 px-6 sm:px-8 py-3 mb-6"
                  style={{ backgroundColor: colors.navy }}
                >
                  <h2 className="text-base font-semibold" style={{ color: colors.white }}>
                    Details of Debit Account (Payer)
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-1">
                  <FormField
                    control={form.control}
                    name="debitAccountName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Name (Magaca Koontada)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your full name as on account"
                            className="rounded-xl border-gray-200"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="debitAccountNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Account Number (Lambarka Koontada)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. 12345678"
                            className="rounded-xl border-gray-200 font-mono"
                            inputMode="numeric"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="debitMobileNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mobile Number (Taleefan Lambar)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. +252 61 1234567"
                            className="rounded-xl border-gray-200"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              {/* Payment Details */}
              <section>
                <div
                  className="rounded-t-lg -mx-6 sm:-mx-8 px-6 sm:px-8 py-3 mb-6"
                  style={{ backgroundColor: colors.navy }}
                >
                  <h2 className="text-base font-semibold" style={{ color: colors.white }}>
                    Payment Details (Faahfaahinta Lacag Bixinta)
                  </h2>
                </div>
                <div className="grid gap-4 sm:grid-cols-1">
                  <FormField
                    control={form.control}
                    name="amountInFigures"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount in Figures (Lacagta oo Tiro ah)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={1}
                            step={1}
                            placeholder="0"
                            className="rounded-xl border-gray-200 font-mono"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="amountInWords"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Amount in Words (Lacagta oo Qoraal ah)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. One hundred US dollars only"
                            className="rounded-xl border-gray-200"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              {/* Payment Method */}
              <section>
                <div
                  className="rounded-t-lg -mx-6 sm:-mx-8 px-6 sm:px-8 py-3 mb-6"
                  style={{ backgroundColor: colors.navy }}
                >
                  <h2 className="text-base font-semibold" style={{ color: colors.white }}>
                    Payment Method (Habka Lacag Bixinta)
                  </h2>
                </div>
                <FormField
                  control={form.control}
                  name="frequency"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Frequency</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          value={field.value}
                          className="flex flex-wrap gap-4"
                        >
                          <div className="flex items-center gap-2">
                            <RadioGroupItem value="monthly" id="monthly" />
                            <label htmlFor="monthly" className="text-sm font-medium cursor-pointer">
                              Monthly (Bille)
                            </label>
                          </div>
                          <div className="flex items-center gap-2">
                            <RadioGroupItem value="annually" id="annually" />
                            <label htmlFor="annually" className="text-sm font-medium cursor-pointer">
                              Annually (Sanadle)
                            </label>
                          </div>
                          <div className="flex items-center gap-2">
                            <RadioGroupItem value="open" id="open" />
                            <label htmlFor="open" className="text-sm font-medium cursor-pointer">
                              Open (Furan)
                            </label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-4 sm:grid-cols-2 mt-4">
                  <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date (Taariikhda Bilawga)</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            className="rounded-xl border-gray-200"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {!isOpen && (
                    <FormField
                      control={form.control}
                      name="endDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Date (Taariikhda Dhamaadka)</FormLabel>
                          <FormControl>
                            <Input
                              type="date"
                              className="rounded-xl border-gray-200"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>
              </section>

              {/* Credit Account (Recipient) – editable inputs, then read-only reference */}
              <section>
                <div
                  className="rounded-t-lg -mx-6 sm:-mx-8 px-6 sm:px-8 py-3 mb-6"
                  style={{ backgroundColor: colors.navy }}
                >
                  <h2 className="text-base font-semibold" style={{ color: colors.white }}>
                    Details of Credit Account (Recipient)
                  </h2>
                </div>
                <div className="rounded-xl border-2 overflow-hidden" style={{ borderColor: "#E0F2FE", backgroundColor: "#F0F9FF" }}>
                  <div className="p-4 sm:p-8 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between flex-wrap gap-4" style={{ borderColor: "#BAE6FD", backgroundColor: "rgba(255,255,255,0.6)" }}>
                    <SalaamSomaliBankLogo height={64} blockOnMobile className="flex-shrink-0" />
                    <span className="text-sm font-semibold uppercase tracking-wider text-center sm:text-left" style={{ color: colors.green }}>
                      Enter recipient account (or keep Markaz default)
                    </span>
                  </div>
                  <div className="grid gap-4 p-6 sm:p-8 sm:grid-cols-1">
                    <FormField
                      control={form.control}
                      name="creditAccountName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Account Name (Magaca Koontada)
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder={CREDIT_ACCOUNT.accountName}
                              className="rounded-xl border-gray-200 bg-white font-medium"
                              style={{ color: colors.navy }}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="creditAccountNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Account Number (Lambarka Koontada)
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder={CREDIT_ACCOUNT.accountNumber}
                              className="rounded-xl border-gray-200 bg-white font-mono font-medium"
                              style={{ color: colors.navy }}
                              inputMode="numeric"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="creditPurposeOfPayment"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-medium uppercase tracking-wider text-gray-500">
                            Purpose of Payment (Ujeedada Lacag Bixinta)
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder={CREDIT_ACCOUNT.purpose}
                              className="rounded-xl border-gray-200 bg-white font-medium"
                              style={{ color: colors.navy }}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {/* Read-only official Markaz account – always visible so user can see correct account if they fail or are unsure */}
                  <div className="border-t p-4 sm:p-6" style={{ borderColor: "#BAE6FD", backgroundColor: "rgba(255,255,255,0.8)" }}>
                    <p className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: colors.green }}>
                      Official Markaz account (read-only reference)
                    </p>
                    <div className="grid gap-3 rounded-lg border border-gray-200 bg-gray-50/80 p-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500 mb-0.5">Account Name</p>
                        <p className="font-medium text-sm" style={{ color: colors.navy }}>{CREDIT_ACCOUNT.accountName}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500 mb-0.5">Account Number</p>
                        <p className="font-mono font-medium text-sm" style={{ color: colors.navy }}>{CREDIT_ACCOUNT.accountNumber}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-gray-500 mb-0.5">Purpose of Payment</p>
                        <p className="font-medium text-sm" style={{ color: colors.navy }}>{CREDIT_ACCOUNT.purpose}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Note */}
              <div
                className="rounded-xl border px-4 py-3 text-sm"
                style={{ backgroundColor: "#FFFBEB", borderColor: "#FDE68A", color: "#92400E" }}
              >
                <p className="font-medium mb-1">Note</p>
                <p>{NOTE_SO}</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <Button
                  type="submit"
                  disabled={form.formState.isSubmitting}
                  className="flex-1 sm:flex-none font-semibold rounded-xl shadow-md hover:shadow-lg transition-all"
                  style={{ backgroundColor: colors.green, color: colors.white }}
                >
                  {form.formState.isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Standing Order"
                  )}
                </Button>
                <Link href="/" className="sm:order-first">
                  <Button type="button" variant="outline" className="w-full sm:w-auto rounded-xl">
                    Cancel
                  </Button>
                </Link>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
