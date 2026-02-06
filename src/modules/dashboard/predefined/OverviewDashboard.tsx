"use client";

import { useState, useEffect, useRef } from "react";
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
  TrendingDown,
  X,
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

import { dashboardAPI, OverviewDashboardData } from "@/services/dashboard.api";
import { useDashboardFilters } from "@/contexts/DashboardFiltersContext";

interface OverviewDashboardProps {
  onFeatureRefresh?: () => void;
}

export default function OverviewDashboard({ onFeatureRefresh }: OverviewDashboardProps) {
  const [dashboardData, setDashboardData] =
    useState<OverviewDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  const currentDate = new Date();
  const defaultMonth = currentDate.getMonth() + 1;
  const defaultYear = currentDate.getFullYear();

  // Filter states from context
  const { selectedYears, selectedMonths, setSelectedYears, setSelectedMonths } = useDashboardFilters('overview-dashboard');

  // For dropdown open/close
  const [isMonthDropdownOpen, setIsMonthDropdownOpen] = useState(false);
  const [isYearDropdownOpen, setIsYearDropdownOpen] = useState(false);

  const monthDropdownRef = useRef<HTMLDivElement>(null);
  const yearDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedMonths, selectedYears]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getOverviewDashboard(
        selectedMonths,
        selectedYears
      );
      setDashboardData(response.data);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching overview dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return (Math.abs(amount) / 100000).toFixed(2);
  };

  const months = [
    {value :0,label:"All"},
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

  const yearsArray = Array.from(
    { length: 6 },
    (_, i) => currentDate.getFullYear() - 5 + i
  );
  const years = [
    { value: 0, label: "All" },
    ...yearsArray.map((y) => ({ value: y, label: String(y) })),
  ];

  // Multi-select handlers
  const handleMonthToggle = (month: number) => {
    setSelectedMonths((prev) => {
      if (month === 0) {
        // If "All" is selected, clear others and select only "All"
        return prev.includes(0) ? [] : [0];
      } else {
        // If a specific month is selected, remove "All" if present
        const withoutAll = prev.filter((m) => m !== 0);
        if (withoutAll.includes(month)) {
          return withoutAll.filter((m) => m !== month);
        } else {
          return [...withoutAll, month];
        }
      }
    });
  };

  const handleYearToggle = (year: number) => {
    setSelectedYears((prev) => {
      if (year === 0) {
        // If "All" is selected, clear others and select only "All"
        return prev.includes(0) ? [] : [0];
      } else {
        // If a specific year is selected, remove "All" if present
        const withoutAll = prev.filter((y) => y !== 0);
        if (withoutAll.includes(year)) {
          return withoutAll.filter((y) => y !== year);
        } else {
          return [...withoutAll, year];
        }
      }
    });
  };

  const removeMonth = (month: number) => {
    setSelectedMonths((prev) => prev.filter((m) => m !== month));
  };

  const removeYear = (year: number) => {
    setSelectedYears((prev) => prev.filter((y) => y !== year));
  };

  // For display
  const selectedMonthNames =
    months
      .filter((m) => selectedMonths.includes(m.value))
      .map((m) => m.label)
      .join(", ") || "None";
  const selectedYearNames =
    years
      .filter((y) => selectedYears.includes(y.value))
      .map((y) => y.label)
      .join(", ") || "None";

  const handleRefresh = () => {
    fetchDashboardData();
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        monthDropdownRef.current &&
        !monthDropdownRef.current.contains(event.target as Node)
      ) {
        setIsMonthDropdownOpen(false);
      }
      if (
        yearDropdownRef.current &&
        !yearDropdownRef.current.contains(event.target as Node)
      ) {
        setIsYearDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
            <div
              className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"
              style={{ animationDelay: "0ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
              style={{ animationDelay: "150ms" }}
            ></div>
            <div
              className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"
              style={{ animationDelay: "300ms" }}
            ></div>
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
              <p className="text-destructive font-medium mb-2">
                Error loading dashboard
              </p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={fetchDashboardData} className="w-full">
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!dashboardData) {
    return null;
  }

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 py-8 bg-white shadow-md rounded-lg border border-gray-200">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-black tracking-tight mb-3 flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-teal-400 to-teal-500 rounded-xl flex items-center justify-center shadow-lg">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              Dashboard Overview
            </h1>
            <p className="text-black text-md">
              Monitor your business performance for {selectedMonthNames}{" "}
              {selectedYearNames}
            </p>
          </div>
          <div className="flex items-start gap-4">
            {/* Month Multi-Selector */}
            <div className="flex flex-col" ref={monthDropdownRef}>
              <label className="text-sm text-black font-bold mb-1">
                Month(s)
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsMonthDropdownOpen((open) => !open)}
                  className="w-44 h-10 bg-white rounded-md text-sm border border-gray-300 text-black shadow-sm hover:bg-gray-50 transition-all flex items-center justify-between px-3"
                >
                  <span className="truncate">
                    {selectedMonths.length === 0
                      ? "Select month(s)"
                      : selectedMonths.length === 1
                      ? months.find((m) => m.value === selectedMonths[0])?.label
                      : `${selectedMonths.length} months selected`}
                  </span>
                  <span className={`text-gray-400 text-xs transition-transform ${isMonthDropdownOpen ? "rotate-180" : ""}`}>▼</span>
                </button>
                {isMonthDropdownOpen && (
                  <div className="absolute top-full left-0 z-50 w-48 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                    {months.map((month) => (
                      <label
                        key={month.value}
                        className="flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedMonths.includes(month.value)}
                          onChange={() => handleMonthToggle(month.value)}
                          className="mr-2 accent-teal-500"
                        />
                        <span className="text-sm text-gray-700">{month.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              {/* Selected Months Tags (excluding All) */}
              {selectedMonths.filter((m) => m !== 0).length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2 max-w-52">
                  {selectedMonths
                    .filter((month) => month !== 0)
                    .map((month) => {
                      const monthLabel =
                        months.find((m) => m.value === month)?.label || month;
                      return (
                        <span
                          key={month}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-teal-100 text-teal-800 text-xs rounded-full"
                        >
                          {monthLabel}
                          <X
                            className="w-3 h-3 cursor-pointer hover:text-teal-600"
                            onClick={() => removeMonth(month)}
                          />
                        </span>
                      );
                    })}
                </div>
              )}
            </div>
            {/* Year Multi-Selector */}
            <div className="flex flex-col" ref={yearDropdownRef}>
              <label className="text-sm text-black font-bold mb-1">
                Year(s)
              </label>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsYearDropdownOpen((open) => !open)}
                  className="w-36 h-10 bg-white rounded-md text-sm border border-gray-300 text-black shadow-sm hover:bg-gray-50 transition-all flex items-center justify-between px-3"
                >
                  <span className="truncate">
                    {selectedYears.length === 0
                      ? "Select year(s)"
                      : selectedYears.length === 1
                      ? years.find((y) => y.value === selectedYears[0])?.label
                      : `${selectedYears.length} years selected`}
                  </span>
                  <span className={`text-gray-400 text-xs transition-transform ${isYearDropdownOpen ? "rotate-180" : ""}`}>▼</span>
                </button>
                {isYearDropdownOpen && (
                  <div className="absolute top-full left-0 z-50 w-36 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-auto">
                    {years.map((year) => (
                      <label
                        key={year.value}
                        className="flex items-center px-3 py-2 hover:bg-gray-100 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={selectedYears.includes(year.value)}
                          onChange={() => handleYearToggle(year.value)}
                          className="mr-2 accent-blue-500"
                        />
                        <span className="text-sm text-gray-700">{year.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
              {/* Selected Years Tags (excluding All) */}
              {selectedYears.filter((y) => y !== 0).length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2 max-w-36">
                  {selectedYears
                    .filter((year) => year !== 0)
                    .map((year) => {
                      const yearLabel =
                        years.find((y) => y.value === year)?.label || year;
                      return (
                        <span
                          key={year}
                          className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs rounded-full"
                        >
                          {yearLabel}
                          <X
                            className="w-3 h-3 cursor-pointer hover:text-blue-600"
                            onClick={() => removeYear(year)}
                          />
                        </span>
                      );
                    })}
                </div>
              )}
            </div>
            {/* Refresh Buttons */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold mb-1 invisible">Actions</label>
              <div className="flex gap-2">
                <Button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="h-10 px-4 bg-white rounded-md text-black border border-gray-300 hover:bg-gray-50 shadow-sm transition-all flex items-center justify-center gap-2"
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
        {/* Last Updated Section */}
        <div className="flex items-center justify-end text-sm text-gray-600">
          <span className="mr-2">Last updated:</span>
          <span className="font-medium">{lastUpdated.toLocaleString()}</span>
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
              <p className="text-sm font-medium text-white">
                Net Profit from P&L
              </p>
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
                  <p className="text-sm font-medium text-white">
                    Opening Balance
                  </p>
                </div>
                <div className="border-t border-white/20 pt-4">
                  <div className="text-xl font-bold text-yellow-200 mb-1">
                    ₹{formatCurrency(dashboardData.cashFlow.closingBalance)}L
                  </div>
                  <p className="text-sm font-medium text-white">
                    Closing Balance
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
