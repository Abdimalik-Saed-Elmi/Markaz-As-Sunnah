import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { getDashboardForRole } from "@/lib/dashboardRoutes";

export default async function DashboardRootPage() {
  const session = await getServerSession(AuthOptions);
  if (!session?.user) {
    redirect("/auth/sign-in");
  }
  const role = (session.user as { role?: string }).role;
  redirect(getDashboardForRole(role, session));
}
