import LocalPaymentForm from "./_components/LocalPaymentForm";

export const metadata = {
  title: "Local Payment | Support Markaz As-Sunnah",
  description: "Pay via EVC Plus (Hormuud), ZAAD, or SAHAL to support Markaz As-Sunnah.",
};

export default function PaymentPage() {
  return <LocalPaymentForm />;
}
