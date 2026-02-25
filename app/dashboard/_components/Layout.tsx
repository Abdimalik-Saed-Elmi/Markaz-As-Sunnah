import { AppSidebar } from "../shadcn_components/app-sidebar";
import { redirect } from "next/navigation";
import {
    SidebarInset,
    SidebarProvider,
} from "@/components/ui/sidebar";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";
import { SettingsDialogProvider } from "@/components/settings/SettingsDialogContext";
import { DashboardHeader } from "@/app/dashboard/_components/DashboardHeader";
const Layout = async ({ children }: { children: React.ReactNode }) => {
    const session = await getServerSession(AuthOptions);
    if (!session) redirect("/auth/sign-in");

    return (
        <SidebarProvider>
            <SettingsDialogProvider>
                <AppSidebar user={session.user?.email!} />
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