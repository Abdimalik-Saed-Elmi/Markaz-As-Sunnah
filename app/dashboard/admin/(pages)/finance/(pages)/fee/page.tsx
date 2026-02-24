import { redirect } from "next/navigation";

// Fees removed – students are free. Finance is donations + expenses only.
export default function FeePage() {
  redirect("/dashboard/admin/finance");
}
