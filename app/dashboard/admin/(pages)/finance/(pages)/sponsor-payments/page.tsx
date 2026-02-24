import { redirect } from "next/navigation";

// Sponsor payments removed – students are free. Income is donations only.
export default function SponsorPaymentsPage() {
  redirect("/dashboard/admin/finance");
}
