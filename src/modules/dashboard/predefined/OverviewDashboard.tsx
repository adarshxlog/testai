"use client";

import { useState, useEffect } from "react";
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  RefreshCcw,
  BarChart3,
  PiggyBank,
  Receipt,
  Banknote,
  TrendingDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { dashboardAPI, OverviewDashboardData } from "@/services/dashboard.api"


export default function OverviewDashboard() {
  const [dashboardData, setDashboardData] = useState<OverviewDashboardData | null>(null)
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null)


  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(
    currentDate.getMonth() + 1
  );
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getOverviewDashboard(selectedMonth, selectedYear)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data")
      console.error("Error fetching overview dashboard:", err)
    } finally {
      setLoading(false)
    }
  }


  const formatCurrency = (amount) => {
    return (Math.abs(amount) / 100000).toFixed(2);
  };

  const months = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
  ];

  const years = Array.from(
    { length: 11 },
    (_, i) => currentDate.getFullYear() - 5 + i
  );

 

  const handleRefresh = () => {
    fetchDashboardData();
  };

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonth, selectedYear]);

  

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-white/20 flex flex-col items-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 bg-gradient-to-br from-teal-400 to-teal-600 rounded-full flex items-center justify-center shadow-lg">
              <Loader2 className="h-8 w-8 animate-spin text-white" />
            </div>
            <div className="absolute inset-0 w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full animate-ping opacity-20"></div>
          </div>
          <div className="text-center">
            <h3 className="text-xl font-semibold bg-clip-text text mb-2">
              Loading Dashboard
            </h3>
        
          </div>
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
            <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
            <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="mb-4">
              <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingDown className="h-6 w-6 text-destructive" />
              </div>
              <p className="text-destructive font-medium mb-2">Error loading dashboard</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={fetchDashboardData} className="w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  const selectedMonthName = months.find((m) => m.value === selectedMonth)?.label || "Unknown"

  return (
    <div className="min-h-screen ">
      {/* Header */}
      
        <div className="max-w-7xl mx-auto px-6 py-8 bg-white shadow-md rounded-lg border border-gray-200">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-black tracking-tight mb-3 flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                  <BarChart3 className="h-6 w-6 text-white" />
                </div>
                Dashboard Overview
              </h1>
              <p className="text-black text-lg">
                Monitor your business performance for {selectedMonthName}{" "}
                {selectedYear}
              </p>
            </div>
            <div className="flex items-end gap-4">
              {/* Month Selector */}
              <div className="flex flex-col">
                <label className="text-xs text-black mb-2 font-medium">
                  Month
                </label>
                <Select
                  value={selectedMonth.toString()}
                  onValueChange={(value) => setSelectedMonth(parseInt(value))}
                >
                  <SelectTrigger className="w-36 bg-white/10 backdrop-blur border-white/20 text-black shadow-lg hover:bg-white/20 transition-all">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month) => (
                      <SelectItem
                        key={month.value}
                        value={month.value.toString()}
                      >
                        {month.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Year Selector */}
              <div className="flex flex-col">
                <label className="text-xs text-black mb-2 font-medium">
                  Year
                </label>
                <Select
                  value={selectedYear.toString()}
                  onValueChange={(value) => setSelectedYear(parseInt(value))}
                >
                  <SelectTrigger className="w-28 bg-white/10 backdrop-blur border-white/20 text-black shadow-lg hover:bg-white/20 transition-all">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {years.map((year) => (
                      <SelectItem key={year} value={year.toString()}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Refresh Button */}
              <div className="flex flex-col">
                <label className="text-xs text-black mb-2">.</label>
                <Button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="bg-white/10 backdrop-blur border-white/20 text-black hover:bg-white/20 shadow-lg transition-all flex items-center gap-2"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <RefreshCcw className="h-4 w-4" />
                      Refresh
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
    

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Revenue Card */}
          <Card className="border-0 bg-gradient-to-br from-emerald-200 to-teal-400 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-md font-bold text-white flex items-center gap-2">
                <DollarSign className="h-5 w-5 " />
                Revenue
              </CardTitle>
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-white mb-1">
                ₹{formatCurrency(dashboardData.revenue.current)}L
              </div>
              <p className="text-sm font-medium text-white">
                Total Revenue from Sales
              </p>
            </CardContent>
          </Card>

          {/* Profit/Loss Card */}
          <Card className="border-0 bg-gradient-to-br from-blue-300 to-indigo-400 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-md font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Profit / Loss
              </CardTitle>
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-white mb-1">
                ₹{formatCurrency(dashboardData.profitLoss.current)}L
              </div>
              <p className="text-sm font-medium text-white">Net Profit from P&L</p>
            </CardContent>
          </Card>

          {/* Net Receivables Card */}
          <Card className="border-0 bg-gradient-to-br from-purple-300 to-pink-400 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-md font-bold text-white flex items-center gap-2">
                <Receipt className="h-5 w-5" />
                Net Receivables
              </CardTitle>
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <Receipt className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-white mb-4">
                ₹{formatCurrency(dashboardData.netReceivables.current)}L
              </div>
              <div className="border-t border-white/20 pt-4">
                <div className="text-sm font-medium text-white">
                  Net Payables
                </div>
                <div className="text-xl font-bold text-yellow-200">
                  ₹{formatCurrency(dashboardData.netReceivables.netPayables)}L
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Collections Card */}
          <Card className="border-0 bg-gradient-to-br from-yellow-300 to-orange-400 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-md font-bold text-white flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Collections
              </CardTitle>
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <CreditCard className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-3xl font-bold text-white mb-1">
                ₹{formatCurrency(dashboardData.collections.current)}L
              </div>
              <p className="text-sm font-medium text-white">
                Total Collections Received
              </p>
            </CardContent>
          </Card>

          {/* Cash Flow Card */}
          <Card className="border-0 bg-gradient-to-br from-cyan-300 to-blue-400 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-md font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Cash Flow
              </CardTitle>
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="space-y-4">
                <div>
                  <div className="text-2xl font-bold text-white flex items-center gap-2 mb-1">
                    <ArrowUpRight className="h-5 w-5 bg-green-400 rounded-full p-1" />
                    ₹{formatCurrency(Math.abs(dashboardData.cashFlow.inflow))}L
                  </div>
                  <p className="text-sm font-medium text-white">Cash Inflow</p>
                </div>
                <div className="border-t border-white/20 pt-4">
                  <div className="text-xl font-bold text-pink-200 flex items-center gap-2 mb-1">
                    <ArrowDownRight className="h-5 w-5 bg-pink-400 rounded-full p-1" />
                    ₹{formatCurrency(Math.abs(dashboardData.cashFlow.outflow))}L
                  </div>
                  <p className="text-sm font-medium text-white">Cash Outflow</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cash Balance Card */}
          <Card className="border-0 bg-gradient-to-br from-purple-400 to-indigo-500 text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
              <CardTitle className="text-md font-bold text-white flex items-center gap-2">
                <PiggyBank className="h-5 w-5" />
                Cash Balance
              </CardTitle>
              <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center shadow-lg">
                <PiggyBank className="h-6 w-6 text-white" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="space-y-4">
                <div>
                  <div className="text-xl font-bold text-white mb-1">
                    ₹{formatCurrency(dashboardData.cashFlow.openingBalance)}L
                  </div>
                  <p className="text-sm font-medium text-white">Opening Balance</p>
                </div>
                <div className="border-t border-white/20 pt-4">
                  <div className="text-xl font-bold text-yellow-200 mb-1">
                    ₹{formatCurrency(dashboardData.cashFlow.closingBalance)}L
                  </div>
                  <p className="text-sm font-medium text-white">Closing Balance</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Data Summary */}
        <Card className="mt-8 bg-gradient-to-r from-slate-50 to-gray-50 border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-slate-800 to-gray-800 text-white rounded-t-lg">
            <CardTitle className="text-xl font-bold flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center">
                <Banknote className="h-5 w-5 text-white" />
              </div>
              Financial Summary - {selectedMonthName} {selectedYear}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl border border-emerald-300 shadow-md">
                <div className="text-sm font-semibold text-emerald-800 mb-2">
                  Revenue
                </div>
                <div className="text-2xl font-bold text-emerald-900">
                  ₹{formatCurrency(dashboardData.revenue.current)}L
                </div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl border border-blue-300 shadow-md">
                <div className="text-sm font-semibold text-blue-800 mb-2">
                  Profit/Loss
                </div>
                <div className="text-2xl font-bold text-blue-900">
                  ₹{formatCurrency(dashboardData.profitLoss.current)}L
                </div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl border border-purple-300 shadow-md">
                <div className="text-sm font-semibold text-purple-800 mb-2">
                  Receivables
                </div>
                <div className="text-2xl font-bold text-purple-900">
                  ₹{formatCurrency(dashboardData.netReceivables.current)}L
                </div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl border border-orange-300 shadow-md">
                <div className="text-sm font-semibold text-orange-800 mb-2">
                  Collections
                </div>
                <div className="text-2xl font-bold text-orange-900">
                  ₹{formatCurrency(dashboardData.collections.current)}L
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
