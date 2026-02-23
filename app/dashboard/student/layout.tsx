import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import Layout from "@/app/dashboard/_components/Layout";

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(AuthOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  if ((session.user.role as string) !== "student") {
    redirect("/dashboard");
  }

  return <Layout>{children}</Layout>;
}
