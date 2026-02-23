import { Separator } from "@/components/ui/separator";
import { AppSidebar } from "../shadcn_components/app-sidebar";
import { redirect } from "next/navigation";

import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { BilingualText } from "@/app/dashboard/_components/BilingualText";
import { t } from "@/lib/i18n/bilingual";
import {
    SidebarInset,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { getServerSession } from "next-auth";
import AuthOptions from "@/app/api/auth/[...nextauth]/AuthOptions";

const Layout = async ({ children }: { children: React.ReactNode }) => {
    const session = await getServerSession(AuthOptions);
    if (!session) redirect("/auth/sign-in");

    return (
        <SidebarProvider>
            <AppSidebar user={session.user?.email!} />
            <SidebarInset>
                <header className="flex h-16 shrink-0 items-center gap-2">
                    <div className="flex items-center gap-2 px-4 flex-1">
                        <SidebarTrigger className="-ml-1" />
                        <Separator orientation="vertical" className="mr-2 h-4" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden md:block">
                                    <BreadcrumbLink href="#">
                                        {session.user?.email}
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="hidden md:block" />
                                <BreadcrumbItem>
                                    <BreadcrumbPage>
                                        <BilingualText {...t.pages.dataFetching} as="span" />
                                    </BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </header>
                <div className="flex flex-1 flex-col gap-4 p-4 pt-0">

                    <div className="min-h-[100vh] flex-1 rounded-xl  md:min-h-min" >
                        {children}</div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
};

export default Layout;