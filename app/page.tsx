import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { getDashboardForRole } from "@/lib/dashboardRoutes";
import LandingPage from "@/app/_components/LandingPage";

export default async function Home() {
  const session = await getServerSession(AuthOptions);
  if (session?.user) {
    const role = (session.user as { role?: string }).role;
    redirect(getDashboardForRole(role));
  }
  return <LandingPage />;
}
