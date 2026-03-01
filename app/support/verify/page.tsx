import VerifyOtpForm from "./_components/VerifyOtpForm";

export const metadata = {
  title: "Verify OTP | Support the Markaz",
  description: "Enter the 6-digit code sent to your number.",
};

type Props = { searchParams: Promise<{ to?: string }> };

export default async function SupportVerifyPage({ searchParams }: Props) {
  const params = await searchParams;
  const lastTwoDigits = params.to ?? "";

  return <VerifyOtpForm lastTwoDigits={lastTwoDigits} />;
}
