import { redirect } from "next/navigation";

// Student fee assignment removed – students are free. Finance is donations + expenses only.
export default function AssignPage() {
  redirect("/dashboard/admin/finance");
}
