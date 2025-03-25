"use client";

import * as React from "react";
import { useSession } from "next-auth/react"; 
import { LucideIcon, Users, User2, UserCheck, FlagIcon, Building, Anchor, Ship, PaperclipIcon, LucideBanknote, Banknote, Activity, PenTool, Receipt, VaultIcon } from "lucide-react";
import { FaFileInvoiceDollar, FaMoneyCheck } from "react-icons/fa"; 

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";
import { TeamSwitcher } from "./team-switcher";
import { NavMain } from "./nav-main";
import { NavUser } from "./nav-user";
import { User } from "@prisma/client";

type NavigationItem = {
  title: string;
  url: string;
  icon?: LucideIcon;
  items?: { title: string; url: string }[];
};

const superAdminNav: NavigationItem[] = [
  {
    title: "Shareholders",
    url: "/dashboard/admin/shareholders",
    icon: Banknote,
    items: [
      { title: "Manage Shareholders", url: "/dashboard/admin/shareholders" },
      { title: "Deleted Shareholders", url: "/dashboard/admin/shareholders/deleted" },
    ],
  },
  {
    title: "Employees",
    url: "/dashboard/admin/employees",
    icon: Users,
    items: [
      { title: "Manage Employees", url: "/dashboard/admin/employees" },
      { title: "Deleted Employees", url: "/dashboard/admin/employees/deleted" },
    ],
  },
  {
    title: "Users",
    url: "/dashboard/admin/users",
    icon: User2,
    items: [
      { title: "Manage Users", url: "/dashboard/admin/users" },
      { title: "Deleted Users", url: "/dashboard/admin/users/deleted" },
    ],
  },
  {
    title: "Countries",
    url: "/dashboard/admin/countries",
    icon: FlagIcon,
    items: [
      { title: "Manage Countries", url: "/dashboard/admin/countries" },
      { title: "Deleted Countries", url: "/dashboard/admin/countries/deleted" },
    ],
  },
  {
    title: "Cities",
    url: "/dashboard/admin/cities",
    icon: Building,
    items: [
      { title: "Manage Cities", url: "/dashboard/admin/cities" },
      { title: "Deleted Cities", url: "/dashboard/admin/cities/deleted" },
    ],
  },
  {
    title: "Ports",
    url: "/dashboard/admin/ports",
    icon: Anchor,
    items: [
      { title: "Manage Ports", url: "/dashboard/admin/ports" },
      { title: "Deleted Ports", url: "/dashboard/admin/ports/deleted" },
    ],
  },
  {
    title: "Vessels",
    url: "/dashboard/admin/vessels",
    icon: Ship,
    items: [
      { title: "Manage Vessels", url: "/dashboard/admin/vessels" },
      { title: "Deleted Vessels", url: "/dashboard/admin/vessels/deleted" },
    ],
  },
  {
    title: "Voyages",
    url: "/dashboard/admin/voyages",
    icon: Ship,
    items: [
      { title: "Manage Voyages", url: "/dashboard/admin/voyages" },
      { title: "Deleted Voyages", url: "/dashboard/admin/voyages/deleted" },
    ],
  },
  {
    title: "Invoices",
    url: "/dashboard/admin/invoices",
    icon: Receipt,
    items: [
      { title: "Manage Invoices", url: "/dashboard/admin/invoices" },
      { title: "Deleted Invoices", url: "/dashboard/admin/invoices/deleted" },
    ],
  },
  {
    title: "Payments",
    url: "/dashboard/admin/payments",
    icon: LucideBanknote,
    items: [
      { title: "Manage Payments", url: "/dashboard/admin/payments" },
      { title: "Deleted Payments", url: "/dashboard/admin/payments/deleted" },
    ],
  },
  {
    title: "Expenses",
    url: "/dashboard/admin/expenses",
    icon: FaFileInvoiceDollar as LucideIcon,
    items: [
      { title: "Manage Expenses", url: "/dashboard/admin/expenses" },
      { title: "Deleted Expenses", url: "/dashboard/admin/expenses/deleted" },
    ],
  },
  {
    title: "Reports",
    url: "/dashboard/admin/reports",
    icon: PenTool,
    items: [
      { title: "Customer Reports", url: "/dashboard/admin/reports/customer-report/customers" },
      { title: "Financial Reports", url: "/dashboard/admin/reports/financial-report" },
      { title: "Vendor Reports", url: "/dashboard/admin/reports/vendor-report" },
      { title: "Expense Reports", url: "/dashboard/admin/reports/expense-report" },
      { title: "Transaction Reports", url: "/dashboard/admin/reports/transaction-report" },
      { title: "Accounting Reports", url: "/dashboard/admin/reports/accounting-report" },
    ],
  },
  {
    title: "Activity-log",
    url: "/dashboard/admin/activity-log",
    icon: Activity,
    items: [
      { title: "Manage Activity-log", url: "/dashboard/admin/activity-log" },
    ],
  },
];

const adminNav: NavigationItem[] = [
  {
    title: "Shareholders",
    url: "/dashboard/admin/shareholders",
    icon: Banknote,
    items: [
      { title: "Manage Shareholders", url: "/dashboard/admin/shareholders" },
      { title: "Deleted Shareholders", url: "/dashboard/admin/shareholders/deleted" },
    ],
  },
  {
    title: "Employees",
    url: "/dashboard/admin/employees",
    icon: Users,
    items: [
      { title: "Manage Employees", url: "/dashboard/admin/employees" },
      { title: "Deleted Employees", url: "/dashboard/admin/employees/deleted" },
    ],
  },
  {
    title: "Users",
    url: "/dashboard/admin/users",
    icon: User2,
    items: [
      { title: "Manage Users", url: "/dashboard/admin/users" },
      { title: "Deleted Users", url: "/dashboard/admin/users/deleted" },
    ],
  },
  {
    title: "Countries",
    url: "/dashboard/admin/countries",
    icon: FlagIcon,
    items: [
      { title: "Manage Countries", url: "/dashboard/admin/countries" },
      { title: "Deleted Countries", url: "/dashboard/admin/countries/deleted" },
    ],
  },
  {
    title: "Cities",
    url: "/dashboard/admin/cities",
    icon: Building,
    items: [
      { title: "Manage Cities", url: "/dashboard/admin/cities" },
      { title: "Deleted Cities", url: "/dashboard/admin/cities/deleted" },
    ],
  },
  {
    title: "Ports",
    url: "/dashboard/admin/ports",
    icon: Anchor,
    items: [
      { title: "Manage Ports", url: "/dashboard/admin/ports" },
      { title: "Deleted Ports", url: "/dashboard/admin/ports/deleted" },
    ],
  },
  {
    title: "Vessels",
    url: "/dashboard/admin/vessels",
    icon: Ship,
    items: [
      { title: "Manage Vessels", url: "/dashboard/admin/vessels" },
      { title: "Deleted Vessels", url: "/dashboard/admin/vessels/deleted" },
    ],
  },
  {
    title: "Voyages",
    url: "/dashboard/admin/voyages",
    icon: Ship,
    items: [
      { title: "Manage Voyages", url: "/dashboard/admin/voyages" },
      { title: "Deleted Voyages", url: "/dashboard/admin/voyages/deleted" },
    ],
  },
  {
    title: "Invoices",
    url: "/dashboard/admin/invoices",
    icon: Receipt,
    items: [
      { title: "Manage Invoices", url: "/dashboard/admin/invoices" },
      { title: "Deleted Invoices", url: "/dashboard/admin/invoices/deleted" },
    ],
  },
  {
    title: "Payments",
    url: "/dashboard/admin/payments",
    icon: LucideBanknote,
    items: [
      { title: "Manage Payments", url: "/dashboard/admin/payments" },
      { title: "Deleted Payments", url: "/dashboard/admin/payments/deleted" },
    ],
  },
  {
    title: "Expenses",
    url: "/dashboard/admin/expenses",
    icon: FaFileInvoiceDollar as LucideIcon,
    items: [
      { title: "Manage Expenses", url: "/dashboard/admin/expenses" },
      { title: "Deleted Expenses", url: "/dashboard/admin/expenses/deleted" },
    ],
  },
  {
    title: "Reports",
    url: "/dashboard/admin/reports",
    icon: PenTool,
    items: [
      { title: "Customer Reports", url: "/dashboard/admin/reports/customer-report/customers" },
      { title: "Financial Reports", url: "/dashboard/admin/reports/financial-report" },
      { title: "Vendor Reports", url: "/dashboard/admin/reports/vendor-report" },
      { title: "Expense Reports", url: "/dashboard/admin/reports/expense-report" },
      { title: "Transaction Reports", url: "/dashboard/admin/reports/transaction-report" },
      { title: "Accounting Reports", url: "/dashboard/admin/reports/accounting-report" },
    ],
  },
  {
    title: "Activity-log",
    url: "/dashboard/admin/activity-log",
    icon: Activity,
    items: [
      { title: "Manage Activity-log", url: "/dashboard/admin/activity-log" },
    ],
  },
];


const financeNav: NavigationItem[] = [
  {
    title: "Payments",
    url: "/dashboard/admin/payments",
    icon: LucideBanknote,
    items: [
      { title: "Manage Payments", url: "/dashboard/admin/payments" },
      { title: "Deleted Payments", url: "/dashboard/admin/payments/deleted" },
    ],
  },
  {
    title: "Expenses",
    url: "/dashboard/admin/finance-manager/expenses",
    icon: FaFileInvoiceDollar as LucideIcon,
    items: [
      { title: "Manage Expenses", url: "/dashboard/admin/finance-manager/expenses" },
      { title: "Deleted Expenses", url: "/dashboard/admin/finance-manager/expenses/deleted" },
    ],
  },
  

];

const employeeNav: NavigationItem[] = [
  {
    title: "Invoices",
    url: "/dashboard/admin/invoices",
    icon: Receipt,
    items: [
      { title: "Manage Invoices", url: "/dashboard/admin/invoices" },
      // { title: "Deleted Invoices", url: "/dashboard/admin/invoices/deleted" },
    ],
  },
  {
    title: "Vendor Reports",
    url: "/dashboard/admin/reports/vendor-report",
    icon: VaultIcon,
    items: [
      { title: "Vendor Reports", url: "/dashboard/admin/reports/vendor-report" },
    ],
  },
  {
    title: "Voyages",
    url: "/dashboard/admin/voyages",
    icon: Ship,
    items: [
      { title: "Manage Voyages", url: "/dashboard/admin/voyages" },

    ],
  },
];
const getNavigationItems = (role: string): NavigationItem[] => {
  let navItems: NavigationItem[] = [];

  if (role === "superAdmin") {
    //  SuperAdmin has full access to all pages
    navItems = [...superAdminNav];
  } else if (role === "admin") {
    //  Admin has access to all pages EXCEPT "Users" and "Deleted" items
    navItems = [...adminNav, ...financeNav]
      .filter((item) => item.title !== "Users") // Remove "Users" from adminNav
      .map((item) => ({
        ...item,
        items: item.items?.filter((subItem) => !subItem.url.includes("/deleted")) || [],
      }));
  } else if (role === "finance_manager") {
    //  Hide "Deleted Payments" and "Deleted Expenses"
    navItems = financeNav.map((item) => ({
      ...item,
      items: item.items?.filter((subItem) => !subItem.url.includes("/deleted")) || [],
    }));
  } else if (role === "employee") {
    //  Hide "Deleted Invoices" for Employees
    navItems = employeeNav.map((item) => ({
      ...item,
      items: item.items?.filter((subItem) => !subItem.url.includes("/deleted")) || [],
    }));
  }

  return navItems;
};




export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession();
  const role = session?.user.role || "guest"; 

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={[{ name: "Dashboard", logo: FlagIcon, plan: "Dashboard" }]} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={getNavigationItems(role)} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser
          user={{
            name: props.user?.split("@")[0] ?? "defaultName",
            email: props.user ?? "default@example.com",
            avatar: props.user ? props.user.charAt(0).toLowerCase() : "defaultAvatar",
          }}
        />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
