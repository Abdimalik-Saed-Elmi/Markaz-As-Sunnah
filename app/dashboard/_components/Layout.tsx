import { AppSidebar } from "../shadcn_components/app-sidebar";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { SettingsDialogProvider } from "@/components/settings/SettingsDialogContext";
import { DashboardHeader } from "@/app/dashboard/_components/DashboardHeader";
import { getActiveBranchId } from "@/lib/branchContext";
import type { SessionWithBranch } from "@/lib/branchContext";
import { ACTIVE_BRANCH_COOKIE } from "@/lib/branchContext";

const Layout = async ({ children }: { children: React.ReactNode }) => {
    const session = await getServerSession(AuthOptions);
    if (!session) redirect("/auth/sign-in");

    const cookieStore = await cookies();
    const activeBranchId = getActiveBranchId(
        session as SessionWithBranch,
        cookieStore.get(ACTIVE_BRANCH_COOKIE)?.value
    );

    return (
        <SidebarProvider>
            <SettingsDialogProvider>
                <AppSidebar user={session.user?.email!} activeBranchId={activeBranchId ?? undefined} />
                <SidebarInset>
                    <DashboardHeader
                        email={session.user?.email}
                        breadcrumbLabelKey="pages.dataFetching"
                    />
                    <main className="flex flex-1 flex-col gap-6 p-6">
                        <div className="min-h-0 flex-1 rounded-xl">
                            {children}
                        </div>
                    </main>
                </SidebarInset>
            </SettingsDialogProvider>
        </SidebarProvider>
    );
};

export default Layout;