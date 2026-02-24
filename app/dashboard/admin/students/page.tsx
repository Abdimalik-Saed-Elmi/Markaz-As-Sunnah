import { redirect } from "next/navigation";

/**
 * Redirect legacy /dashboard/admin/students (plural) to correct route /dashboard/admin/student.
 * Prevents 404s from cached links or external references.
 */
export default function AdminStudentsRedirect() {
  redirect("/dashboard/admin/student");
}
