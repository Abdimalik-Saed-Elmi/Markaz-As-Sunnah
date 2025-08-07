"use client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, DollarSign, Receipt, Users, FileBarChart, Wallet, PieChart, Calendar, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { API } from "@/lib/config";
import axios from "axios";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { format } from "date-fns";

export default function FinanceDashboard() {
  const { data: summary, isLoading } = useQuery({
    queryKey: ["finance-summary"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/finance/reports?type=summary`);
      return response.data;
    },
    staleTime: 60 * 1000,
  });

  const { data: feeDistribution, isLoading: feeDistributionLoading } = useQuery({
    queryKey: ["fee-distribution"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/finance/reports?type=fee-distribution`);
      return response.data;
    },
    staleTime: 60 * 1000,
  });

  const { data: paymentActivity, isLoading: paymentActivityLoading } = useQuery({
    queryKey: ["payment-activity"],
    queryFn: async () => {
      const response = await axios.get(`${API}/admin/finance/reports?type=payment-activity`);
      return response.data;
    },
    staleTime: 60 * 1000,
  });

  const statsCards = [
    {
      title: "Total Assigned Fees",
      value: summary?.fees?.total?.amount || 0,
      description: `${summary?.fees?.total?.count || 0} fee records`,
      icon: <DollarSign className="h-6 w-6 text-emerald-600" />,
      change: "+4.3%",
      format: true,
    },
    {
      title: "Collected Fees",
      value: summary?.fees?.paid?.amount || 0,
      description: `${summary?.fees?.collectionRate?.toFixed(1) || 0}% collection rate`,
      icon: <Receipt className="h-6 w-6 text-blue-600" />,
      change: "+2.1%",
      format: true,
    },
    {
      title: "Sponsor Payments",
      value: summary?.sponsorPayments?.completed?.amount || 0,
      description: `${summary?.sponsorPayments?.completed?.count || 0} payments received`,
      icon: <Users className="h-6 w-6 text-green-600" />,
      change: "+12.5%",
      format: true,
    },
    {
      title: "Outstanding Fees",
      value: summary?.fees?.unpaid?.amount || 0,
      description: `${summary?.fees?.unpaid?.count || 0} unpaid fees`,
      icon: <CreditCard className="h-6 w-6 text-amber-600" />,
      change: "-0.8%",
      format: true,
    },
  ];

  // Chart colors for fee distribution
  const chartColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
    '#06B6D4', '#84CC16', '#F97316', '#EC4899', '#6366F1'
  ];

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Finance Management</h1>
          <p className="text-gray-500">Manage school finances, fees, invoices and payments</p>
        </div>
        <div className="flex gap-4">
          <Link href="/dashboard/admin/finance/fee/add">
            <Button variant="default" className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700">
              <DollarSign className="mr-2 h-4 w-4" />
              Assign Fees
            </Button>
          </Link>
          <Link href="/dashboard/admin/finance/sponsor-payments/add">
            <Button variant="default" className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700">
              <Users className="mr-2 h-4 w-4" />
              Record Sponsor Payment
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((card, index) => (
          <Card key={index} className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
            <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-gray-600 text-sm font-medium">{card.title}</CardTitle>
                <div className="p-2 rounded-full bg-gray-50">{card.icon}</div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-800">
                {card.format ? `$${Number(card.value).toLocaleString()}` : Number(card.value).toLocaleString()}
              </div>
              <p className="text-sm text-gray-500 mt-1">{card.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Sponsor Information */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-green-500 to-emerald-500"></div>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-gray-600 text-sm font-medium">Active Sponsorships</CardTitle>
              <div className="p-2 rounded-full bg-green-50">
                <Users className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              {summary?.sponsorPayments?.activeSponsorships || 0}
            </div>
            <p className="text-sm text-gray-500 mt-1">Current active sponsorships</p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-yellow-500 to-orange-500"></div>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-gray-600 text-sm font-medium">Pending Payments</CardTitle>
              <div className="p-2 rounded-full bg-yellow-50">
                <Clock className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              ${Number(summary?.sponsorPayments?.pending?.amount || 0).toLocaleString()}
            </div>
            <p className="text-sm text-gray-500 mt-1">{summary?.sponsorPayments?.pending?.count || 0} pending payments</p>
          </CardContent>
        </Card>

        <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-gray-600 text-sm font-medium">Total Sponsor Revenue</CardTitle>
              <div className="p-2 rounded-full bg-purple-50">
                <DollarSign className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              ${Number(summary?.sponsorPayments?.total?.amount || 0).toLocaleString()}
            </div>
            <p className="text-sm text-gray-500 mt-1">All time sponsor payments</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Activity & Fee Distribution Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
          <CardHeader>
            <CardTitle className="flex items-center text-gray-700">
              <Calendar className="mr-2 h-5 w-5 text-emerald-500" />
              Recent Payment Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {paymentActivityLoading ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Loading payment activity...</p>
              </div>
            ) : paymentActivity?.data && paymentActivity.data.length > 0 ? (
              <div className="space-y-4">
                <div className="flex justify-between text-sm text-gray-600 mb-4">
                  <span>Last 14 Days</span>
                  <span>Total: ${Number(paymentActivity.data.reduce((sum: number, day: any) => sum + day.totalAmount, 0)).toLocaleString()}</span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {paymentActivity.data.slice(-7).map((day: any, index: number) => (
                    <div key={day.date} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }}></div>
                        <span className="text-sm font-medium text-gray-700">
                          {format(new Date(day.date), "MMM d")}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-gray-800">
                          ${Number(day.totalAmount).toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {day.paymentCount} payments
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No payment activity data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden transition-all duration-300 hover:shadow-lg border-0 shadow-md">
          <div className="h-2 bg-gradient-to-r from-violet-500 to-purple-500"></div>
          <CardHeader>
            <CardTitle className="flex items-center text-gray-700">
              <PieChart className="mr-2 h-5 w-5 text-violet-500" />
              Fee Distribution by Category
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            {feeDistributionLoading ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">Loading fee distribution data...</p>
              </div>
            ) : feeDistribution?.data && feeDistribution.data.length > 0 ? (
              <div className="space-y-4">
                <div className="flex justify-between text-sm text-gray-600 mb-4">
                  <span>Categories</span>
                  <span>Total: ${Number(feeDistribution.total).toLocaleString()}</span>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {feeDistribution.data.map((category: any, index: number) => (
                    <div key={category.category} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: chartColors[index % chartColors.length] }}></div>
                        <span className="text-sm font-medium text-gray-700">
                          {category.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-semibold text-gray-800">
                          ${Number(category.amount).toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {category.percentage.toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500">No fee distribution data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link href="/dashboard/admin/finance/fee">
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex items-center space-x-4 border-l-4 border-blue-500">
            <div className="bg-blue-50 p-3 rounded-full">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-700">Fee Management</h3>
              <p className="text-sm text-gray-500">Manage student fees</p>
            </div>
          </div>
        </Link>
        
        <Link href="/dashboard/admin/finance/sponsor-payments">
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex items-center space-x-4 border-l-4 border-green-500">
            <div className="bg-green-50 p-3 rounded-full">
              <Users className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-700">Sponsor Payments</h3>
              <p className="text-sm text-gray-500">Track sponsor payments</p>
            </div>
          </div>
        </Link>
        
        <Link href="/dashboard/admin/finance/invoice">
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex items-center space-x-4 border-l-4 border-emerald-500">
            <div className="bg-emerald-50 p-3 rounded-full">
              <Receipt className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-700">Invoices</h3>
              <p className="text-sm text-gray-500">Create & manage invoices</p>
            </div>
          </div>
        </Link>
        
        <Link href="/dashboard/admin/finance/payment">
          <div className="bg-white p-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 flex items-center space-x-4 border-l-4 border-purple-500">
            <div className="bg-purple-50 p-3 rounded-full">
              <Wallet className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-700">Payment Records</h3>
              <p className="text-sm text-gray-500">Track & process payments</p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}