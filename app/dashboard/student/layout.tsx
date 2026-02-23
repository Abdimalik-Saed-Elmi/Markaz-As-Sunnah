import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import Layout from "@/app/dashboard/_components/Layout";
import { getDashboardForRole } from "@/lib/dashboardRoutes";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(AuthOptions);

  if (!session) {
    redirect("/auth/sign-in");
  }

  const role = session.user?.role as string;
  if (role !== "student") {
    redirect(getDashboardForRole(role));
  }

  return <Layout>{children}</Layout>;
}
