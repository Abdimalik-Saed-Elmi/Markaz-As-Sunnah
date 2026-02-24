import { redirect } from "next/navigation";

// Fee categories removed – students are free. Finance is donations + expenses only.
export default function CategoryPage() {
  redirect("/dashboard/admin/finance");
}
