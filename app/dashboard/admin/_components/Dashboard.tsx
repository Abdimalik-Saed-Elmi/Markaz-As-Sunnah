"use client";
import { API } from "@/lib/config";
import React, { useEffect, useState } from "react";
import {
  FiUsers,
  FiPackage,
  FiTruck,
  FiDollarSign,
  FiBell,
  FiSettings,
  FiSearch,
  FiArrowUp,
  FiArrowDown,
  FiMoreHorizontal,
} from "react-icons/fi";
import axios from "axios";
import Link from "next/link";
import {
  Anchor,
  Building,
  FlagIcon,
  LucideBanknote,
  PaperclipIcon,
  Pill,
  Ship,
  User2,
  UserCheck,
  Users,
} from "lucide-react";
import { FaFileInvoiceDollar } from "react-icons/fa";
import { Button } from "@/components/ui/button";

// Define types for our data
interface DashboardData {
  totalCustomers: number;
  totalInvoices: number;
  totalVoyages: number;
  totalRevenue: number;
  totalDebt: number; 
  voyagesCompleted: string;
  voyagesInProgress: string;
  latestInvoices: Invoice[];
  topCustomers: Customer[];
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  shipperId: string;
  consigneeId: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

interface Customer {
  id: string;
  phone: string;
  name: string;
  email: string;
  shippedInvoices: Invoice[];
  receivedInvoices: Invoice[];
  totalInvoicedAmount: number;
}

const navMain = [
  {
    title: "Employees",
    url: "/dashboard/admin/employees",
    icon: Users,
    items: [
      { title: "Manage Employees", url: "/dashboard/admin/employees" },
      { title: "Archive Employees", url: "/dashboard/admin/employees/deleted" },
    ],
  },
  {
    title: "Users",
    url: "/dashboard/admin/users",
    icon: User2,
    items: [
      { title: "Manage Users", url: "/dashboard/admin/users" },
      { title: "Archive Users", url: "/dashboard/admin/users/deleted" },
    ],
  },
  {
    title: "Customers",
    url: "/dashboard/admin/customers",
    icon: UserCheck,
    items: [
      { title: "Manage Customers", url: "/dashboard/admin/customers" },
      { title: "Archive Customers", url: "/dashboard/admin/customers/deleted" },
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
    icon: PaperclipIcon,
    items: [
      { title: "Manage Voyages", url: "/dashboard/admin/voyages" },
      { title: "Deleted Voyages", url: "/dashboard/admin/voyages/deleted" },
    ],
  },
  {
    title: "Invoices",
    url: "/dashboard/admin/invoices",
    icon: Pill,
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
    icon: FaFileInvoiceDollar,
    items: [
      { title: "Manage Expenses", url: "/dashboard/admin/expenses" },
      { title: "Deleted Expenses", url: "/dashboard/admin/expenses/deleted" },
    ],
  },
  {
    title: "Reports",
    url: "/dashboard/admin/reports",
    icon: FaFileInvoiceDollar,
    items: [
      {
        title: "Customer Reports",
        url: "/dashboard/admin/reports/customer-report",
      },
      {
        title: "Employee Reports",
        url: "/dashboard/admin/reports/employee-report",
      },
      {
        title: "Financial Reports",
        url: "/dashboard/admin/reports/financial-report",
      },
      {
        title: "Vendor Reports",
        url: "/dashboard/admin/reports/vendor-report",
      },
    ],
  },
];

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API}/admin/dashboard`);
        setDashboardData(response.data);
        console.log("dashboard", response.data);
      } catch (error) {
        console.error("Error fetching dashboard data", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredNavItems = navMain.filter(
    (item) =>
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.items.some((subItem) =>
        subItem.title.toLowerCase().includes(searchTerm.toLowerCase())
      )
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-md px-6 py-5 flex items-center justify-between sticky top-0 z-10 transition-all duration-300">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-500 h-8 w-1 rounded-full"></div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FiSearch className="text-gray-400 group-hover:text-blue-500 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Search modules..."
              className="w-64 pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500/50 shadow-sm hover:border-blue-300 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                onClick={() => setSearchTerm("")}
              >
                &times;
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Search Results with animation */}
      {searchTerm && (
        <div className="px-6 pt-4 pb-2 animate-fadeIn">
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100 hover:shadow-lg transition-all">
            <div className="flex items-center mb-4">
              <FiSearch className="text-blue-500 mr-2" />
              <h2 className="text-lg font-semibold text-gray-800">
                Search Results for "
                <span className="text-blue-500">{searchTerm}</span>"
              </h2>
            </div>

            {filteredNavItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredNavItems.map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-lg bg-gray-50 hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-center mb-2">
                      <div className="p-2 rounded-full bg-blue-100 mr-3">
                        {React.createElement(item.icon, {
                          className: "text-blue-500",
                          size: 18,
                        })}
                      </div>
                      <h3 className="text-md font-semibold text-gray-800">
                        {item.title}
                      </h3>
                    </div>
                    <ul className="ml-2 space-y-1">
                      {item.items
                        .filter((subItem) =>
                          subItem.title
                            .toLowerCase()
                            .includes(searchTerm.toLowerCase())
                        )
                        .map((subItem) => (
                          <li
                            key={subItem.title}
                            className="pl-2 border-l-2 border-blue-200"
                          >
                            <Link href={subItem.url}>
                              <div className="text-blue-600 hover:text-blue-800 hover:underline text-sm py-1 transition-colors">
                                {subItem.title}
                              </div>
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-6">
                <div className="text-gray-400 text-5xl mb-4">🔍</div>
                <p className="text-gray-500">
                  No results found for your search.
                </p>
                <p className="text-gray-400 text-sm mt-1">
                  Try different keywords or check the navigation menu.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="px-6 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {loading ? (
            <>
              <SkeletonStatsCard />
              <SkeletonStatsCard />
              <SkeletonStatsCard />
              <SkeletonStatsCard />
            </>
          ) : (
            <>
              <StatsCard
                title="Total Customers"
                value={dashboardData?.totalCustomers || 0}
                // change="+12.5%"
                icon={<FiUsers className="text-blue-500" size={24} />}
                // trend="up"
                bgColor="bg-blue-50"
              />
              <StatsCard
                title="Total Invoices"
                value={dashboardData?.totalInvoices || 0}
                // change="+8.2%"
                icon={<FiPackage className="text-green-500" size={24} />}
                // trend="up"
                bgColor="bg-green-50"
              />
              <StatsCard
                title="Total Voyages"
                value={dashboardData?.totalVoyages || 0}
                // change="-3.1%"
                icon={<FiTruck className="text-yellow-500" size={24} />}
                // trend="down"
                bgColor="bg-yellow-50"
              />
              <StatsCard
                title="Total Revenue"
                value={`$${dashboardData?.totalRevenue.toLocaleString() || 0}`}
                // change="+14.6%"
                icon={<FiDollarSign className="text-purple-500" size={24} />}
                // trend="up"
                bgColor="bg-purple-50"
              />
              <StatsCard
                title="Total Debt (Unpaid Amount)"
                value={`$${dashboardData?.totalDebt.toLocaleString() || 0}`}
                icon={<FiDollarSign className="text-red-500" size={24} />}
                bgColor="bg-red-50"
              />
               <StatsCard
                title="Voyages in Progress"
                value={dashboardData?.voyagesInProgress || 0}
                icon={<FiTruck className="text-blue-500" size={24} />}
                bgColor="bg-blue-50"
               
              />
              
              <StatsCard
                title="Voyages Completed"
                value={dashboardData?.voyagesCompleted || 0}
                icon={<FiTruck className="text-green-500" size={24} />}
                bgColor="bg-green-50"
              />
               <Link href="/dashboard/admin/voyages">
                <Button>
                  View All Voyages <FiMoreHorizontal className="ml-1" />
                </Button>
              </Link>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Best Customers */}
          <div className="bg-white rounded-xl shadow-sm lg:col-span-2 overflow-hidden transition-all hover:shadow-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-800">
                Best Customers
              </h2>

              <Link href="/dashboard/admin/reports/customer-report/customers">
                <Button>
                  View All <FiMoreHorizontal className="ml-1" />
                </Button>
              </Link>
            </div>
            <div className="p-6">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Phone</th>
                    {/* <th className="pb-3">Email</th> */}
                    <th className="pb-3">Total Invoiced</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {loading
                    ? Array(4)
                        .fill(null)
                        .map((_, index) => <SkeletonTableRow key={index} />)
                    : dashboardData?.topCustomers.map((customer) => (
                        <tr
                          key={customer.id}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="py-3 text-sm text-gray-600">
                            {customer.name}
                          </td>
                          <td className="py-3 text-sm font-medium text-gray-800">
                            {customer.phone}
                          </td>
                          {/* <td className="py-3 text-sm text-gray-600">
                            {customer.email}
                          </td> */}
                          <td className="py-3 text-sm text-gray-600">
                            <span className="font-medium bg-green-50 text-green-700 py-1 px-2 rounded-full">
                              $
                              {customer?.totalInvoicedAmount?.toLocaleString() ||
                                "0.00"}
                            </span>
                          </td>
                        </tr>
                      )) || []}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activities */}
          <div className="bg-white rounded-xl shadow-sm transition-all hover:shadow-md">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-800">
                Recent Activities
              </h2>
            </div>
            <div className="p-6">
              <div className="space-y-5">
                {loading
                  ? Array(4)
                      .fill(null)
                      .map((_, index) => <SkeletonActivity key={index} />)
                  : dashboardData?.latestInvoices
                      .slice(0, 4)
                      .map((invoice) => (
                        <ActivityItem
                          key={invoice.id}
                          invoiceNumber={invoice.invoiceNumber}
                          amount={invoice.totalAmount}
                          status={invoice.status}
                          date={new Date(invoice.createdAt).toLocaleString()}
                        />
                      )) || []}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper components
// trend: waa remove gareeyay
const StatsCard = ({
  title,
  value,
  change,
  icon,
  bgColor = "bg-gray-100",
}: any) => (
  <div className="bg-white rounded-xl shadow-sm p-6 flex items-center hover:shadow-md transition-all">
    <div className={`${bgColor} p-3 rounded-lg mr-4`}>{icon}</div>
    <div className="flex-1">
      <p className="text-sm text-gray-500">{title}</p>
      <p className="text-2xl font-semibold text-gray-800">{value}</p>
      <div className="flex items-center mt-1"></div>
      {/* <span className={`text-xs font-medium flex items-center ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                {trend === 'up' ? <FiArrowUp className="mr-1" size={12} /> : <FiArrowDown className="mr-1" size={12} />}
                {change}
            </span> */}
      {/* <span className="text-xs text-gray-500 ml-1">vs last month</span> */}
    </div>
  </div>
);

const ActivityItem = ({
  invoiceNumber = "INV-000",
  amount = 0,
  status = "pending",
  date = "2 minutes ago",
}: any) => (
  <div className="flex hover:bg-gray-50 p-2 rounded-lg transition-colors">
    <div className="mr-4">
      <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
        <FiPackage className="text-blue-500" />
      </div>
    </div>
    <div className="flex-1">
      <div className="flex justify-between">
        <p className="text-sm font-medium text-gray-800">
          New invoice received
        </p>
        <StatusBadge status={status} />
      </div>
      <p className="text-xs text-gray-500">
        {invoiceNumber} - ${amount.toLocaleString()}
      </p>
      <p className="text-xs text-gray-400 mt-1">{date}</p>
    </div>
  </div>
);

const StatusBadge = ({ status }: any) => {
  let classes = "px-2 py-1 text-xs rounded-full font-medium ";

  if (status === "paid") classes += "bg-green-100 text-green-700";
  else if (status === "processing") classes += "bg-blue-100 text-blue-700";
  else if (status === "pending") classes += "bg-yellow-100 text-yellow-700";
  else classes += "bg-gray-100 text-gray-700";

  return <span className={classes}>{status}</span>;
};

// Skeleton components for loading states
const SkeletonStatsCard = () => (
  <div className="bg-white rounded-xl shadow-sm p-6 flex items-center">
    <div className="bg-gray-200 p-3 rounded-lg mr-4 h-12 w-12 animate-pulse"></div>
    <div className="w-full">
      <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
      <div className="h-6 bg-gray-200 rounded w-16 mb-2 animate-pulse"></div>
      <div className="h-3 bg-gray-200 rounded w-32 animate-pulse"></div>
    </div>
  </div>
);

const SkeletonActivity = () => (
  <div className="flex p-2 rounded-lg">
    <div className="mr-4">
      <div className="h-10 w-10 rounded-full bg-gray-200 animate-pulse"></div>
    </div>
    <div className="w-full">
      <div className="flex justify-between">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2 animate-pulse"></div>
        <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
      </div>
      <div className="h-3 bg-gray-200 rounded w-1/2 mb-2 animate-pulse"></div>
      <div className="h-3 bg-gray-200 rounded w-1/4 animate-pulse"></div>
    </div>
  </div>
);

const SkeletonTableRow = () => (
  <tr>
    <td className="py-3">
      <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
    </td>
    <td className="py-3">
      <div className="h-4 bg-gray-200 rounded w-20 animate-pulse"></div>
    </td>
    <td className="py-3">
      <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
    </td>
    <td className="py-3">
      <div className="h-5 bg-gray-200 rounded-full w-12 animate-pulse"></div>
    </td>
  </tr>
);

export default Dashboard;
