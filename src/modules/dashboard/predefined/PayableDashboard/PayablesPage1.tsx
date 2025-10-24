// @ts-nocheck

import { useState, useEffect, useMemo } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Sector, Tooltip } from "recharts"
import { Loader2, TrendingUp, Users, FileText, AlertTriangle, RefreshCcw } from "lucide-react"
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api"
import DashboardFilters, { CurrencyFormat, formatCurrency, formatDisplayValue, formatLargeNumber } from "../components/DashboardFilters"


import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
// Mock API service (replace with your actual service)
// const dashboardAPI = {
//   getPayablesDashboard: async (year?: number, month?: number) => {
//     // Simulate API delay
//     await new Promise(resolve => setTimeout(resolve, 1000))
    
//     // Mock data - replace with your actual API call
//     return {
//       data: {
//         agingBucket: {
//           days0To30: 1500000,
//           days30To60: 800000,
//           days60To90: 400000,
//           moreThan90Days: 300000
//         },
//         metrics: {
//           netPayables: 3000000,
//           vendorsWithMoreThan50PercentOS: 25,
//           invoicesWithMoreThan50PercentOS: 45
//         },
//         topVendors: [
//           { name: "Vendor A", amount: 450000 },
//           { name: "Vendor B", amount: 380000 },
//           { name: "Vendor C", amount: 320000 },
//           { name: "Vendor D", amount: 280000 },
//           { name: "Vendor E", amount: 250000 },
//           { name: "Vendor F", amount: 220000 },
//           { name: "Vendor G", amount: 190000 },
//           { name: "Vendor H", amount: 160000 },
//           { name: "Vendor I", amount: 140000 },
//           { name: "Vendor J", amount: 120000 }
//         ],
//         topInvoices: [
//           { name: "INV-001", amount: 180000 },
//           { name: "INV-002", amount: 165000 },
//           { name: "INV-003", amount: 150000 },
//           { name: "INV-004", amount: 135000 },
//           { name: "INV-005", amount: 120000 },
//           { name: "INV-006", amount: 110000 },
//           { name: "INV-007", amount: 95000 },
//           { name: "INV-008", amount: 85000 },
//           { name: "INV-009", amount: 75000 },
//           { name: "INV-010", amount: 65000 }
//         ]
//       }
//     }
//   }
// }

// // Type definitions
// type PayablesData = {
//   agingBucket: {
//     days0To30: number
//     days30To60: number
//     days60To90: number
//     moreThan90Days: number
//   }
//   metrics: {
//     netPayables: number
//     vendorsWithMoreThan50PercentOS: number
//     invoicesWithMoreThan50PercentOS: number
//   }
//   topVendors: Array<{ name: string; amount: number }>
//   topInvoices: Array<{ name: string; amount: number }>
// }

// This component defines what a highlighted pie slice looks like
const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload } = props;

  return (
    <g>
      <text x={cx} y={cy - 15} dy={8} textAnchor="middle" fill="#334155" className="font-bold text-lg">
        {payload.name}
      </text>
      <text x={cx} y={cy + 5} dy={8} textAnchor="middle" fill="#475569" className="text-sm">
        {payload.percentage.toFixed(1)}%
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius + 8}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
    </g>
  );
};

export default function PayablesPage() {
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Filter states
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>('thousands')

  const [topVendorCount, setTopVendorCount] = useState(10);
  const [topInvoiceCount, setTopInvoiceCount] = useState(10);

  // Generate year options (current year and 4 years back)
  const yearOptions = Array.from(
    { length: 5 },
    (_, i) => new Date().getFullYear() - i
  );

  useEffect(() => {
    fetchDashboardData();
  }, [selectedYear, selectedMonth]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getPayablesDashboard(
        selectedYear,
        selectedMonth
      );
      setDashboardData(response.data);
      setLastUpdated(new Date());
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data");
      console.error("Error fetching payables dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  const generateDropdownOptions = (totalItems: number) => {
    if (totalItems <= 5) return [totalItems > 0 ? totalItems : 5];
    const options = [5, 10];
    for (let i = 15; i < totalItems; i += 5) options.push(i);
    if (totalItems > 10 && options[options.length - 1] !== totalItems)
      options.push(totalItems);
    return Array.from(new Set(options))
      .filter((opt) => opt <= totalItems)
      .sort((a, b) => a - b);
  };

  // It creates the lists that will be displayed on screen.
  const topVendorsData = useMemo(() => {
    if (!dashboardData) return [];
    // If you have real data use it, otherwise use a fallback for safety
    const sourceData = dashboardData.topVendors || [];
    return sourceData.slice(0, topVendorCount);
  }, [dashboardData, topVendorCount]); // Re-runs when data or count changes

  const topInvoicesData = useMemo(() => {
    if (!dashboardData) return [];
    const sourceData = dashboardData.topInvoices || [];
    return sourceData.slice(0, topInvoiceCount);
  }, [dashboardData, topInvoiceCount]);

  // Currency formatting - thousands, lakhs, and crores

  const formatNumber = (num: number): string =>
    formatCurrency(num, currencyFormat);

  const formatLargeNumber = (num: number) => {
    return new Intl.NumberFormat("en-IN").format(num);
  };

  const createScaleLabels = (maxValue: number) => {
    const step = Math.ceil(maxValue / 4);
    return [0, step, step * 2, step * 3, maxValue];
  };

  // Custom label renderer for pie chart – places labels outside with name, value, %
  const RADIAN = Math.PI / 180;
  const renderPieLabel = ({
    cx,
    cy,
    midAngle,
    outerRadius,
    percent,
    name,
    value,
  }: any) => {
    if (percent < 0.03) return null; // Hide labels for slices smaller than 3%
    
    // Ensure labels are well outside the pie chart
    const labelRadius = outerRadius + 35;
    const x = cx + labelRadius * Math.cos(-midAngle * RADIAN);
    const y = cy + labelRadius * Math.sin(-midAngle * RADIAN);
    
    const rightSide = x > cx;
    const displayName = name && name.length > 12 ? name.slice(0, 12) + "…" : name;
    
    return (
      <text
        x={x}
        y={y}
        fill="#334155"
        textAnchor={rightSide ? "start" : "end"}
        dominantBaseline="middle"
        fontSize="10px"
        fontWeight="600"
      >
        <tspan x={x} dy="-5">
          {displayName}
        </tspan>
        <tspan x={x} dy="12">
          {(percent * 100).toFixed(1)}%
        </tspan>
      </text>
    );
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 h-[85vh] flex items-center justify-center">
        <div className="flex items-center space-x-3 bg-white px-6 py-4 rounded-xl shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-slate-700 font-medium">
            Loading payables data...
          </span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 h-[85vh] flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4 font-medium">
            Error loading dashboard
          </p>
          <p className="text-slate-600 text-sm mb-6">{error}</p>
          <button
            onClick={fetchDashboardData}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium inline-flex items-center space-x-2"
          >
            <RefreshCcw className="h-4 w-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return null;
  }

  const totalPayables =
    dashboardData.agingBucket.days0To30 +
    dashboardData.agingBucket.days30To60 +
    dashboardData.agingBucket.days60To90 +
    dashboardData.agingBucket.moreThan90Days;

  const pieData = [
    {
      name: "0-30 Days",
      value: dashboardData.agingBucket.days0To30,
      percentage: (dashboardData.agingBucket.days0To30 / totalPayables) * 100,
      color: "#10b981",
    },
    {
      name: "30-60 Days",
      value: dashboardData.agingBucket.days30To60,
      percentage: (dashboardData.agingBucket.days30To60 / totalPayables) * 100,
      color: "#f59e0b",
    },
    {
      name: "60-90 Days",
      value: dashboardData.agingBucket.days60To90,
      percentage: (dashboardData.agingBucket.days60To90 / totalPayables) * 100,
      color: "#502be5ff",
    },
    {
      name: "> 90 Days",
      value: dashboardData.agingBucket.moreThan90Days,
      percentage:
        (dashboardData.agingBucket.moreThan90Days / totalPayables) * 100,
      color: "#dc2626",
    },
  ];

  

  const maxVendorAmount = Math.max(...(dashboardData.topVendors || []).map((v) => v.amount))
  const maxInvoiceAmount = Math.max(...(dashboardData.topInvoices || []).map((i) => i.amount))
  const vendorScaleLabels = createScaleLabels(maxVendorAmount)
  const invoiceScaleLabels = createScaleLabels(maxInvoiceAmount)

  return (
    <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 h-[85vh] overflow-auto">
      <div className="max-w-7xl mx-auto">
        
        {/* Dashboard Filters */}
        <DashboardFilters
          selectedYear={selectedYear}
          selectedMonth={selectedMonth}
          currencyFormat={currencyFormat}
          onYearChange={setSelectedYear}
          onMonthChange={setSelectedMonth}
          onCurrencyFormatChange={setCurrencyFormat}
          onRefresh={fetchDashboardData}
          loading={loading}
        />
        
        {/* {lastUpdated && (
          <div className="text-right text-xs text-slate-500 mb-4">
            Last updated: {lastUpdated.toLocaleString()}
          </div>
        )} */}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">
          <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
              Payables Aging Distribution
            </h2>
            {totalPayables === 0 ? (
              <div className="flex items-center justify-center h-[calc(100%-2rem)]">
                <div className="text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 text-sm">
                    No aging data available
                  </p>
                </div>
              </div>

            ) : (
              <div className="flex flex-col items-center h-[calc(100%-2rem)]">
                {/* Pie Chart */}
                {/* <div className="relative mb-4">
                  <ResponsiveContainer width={380} height={300}>
                    <PieChart
                      margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
                    >
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={110}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percentage, value }) =>
                          `${name}\n${formatCurrency(
                            value,
                            currencyFormat
                          )}\n${percentage.toFixed(1)}%`
                        }
                        labelLine={true}
                      >
                        {pieData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={entry.color}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div> */}
                <div className="relative">
                  <ResponsiveContainer width={480} height={320}>
                    <PieChart
                      margin={{ top: 25, right: 120, bottom: 25, left: 120 }}
                    >
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={3}
                        dataKey="value"
                        label={renderPieLabel}
                        labelLine={false}
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Legend */}
                <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
                  {pieData.map((item, index) => (
                    <div key={index} className="flex items-center p-2">
                      <div
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <div className="flex flex-col">
                        <span className="text-xs font-medium text-slate-700">
                          {item.name}
                        </span>
                        <span className="text-xs font-semibold text-slate-800">
                          {item.percentage.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                {/* <div className="grid grid-cols-2 gap-3 w-full max-w-md">
                  {pieData.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center p-3 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                    >
                      <div
                        className="w-4 h-4 rounded-full mr-3 border-2 border-white shadow-sm"
                        style={{ backgroundColor: item.color }}
                      ></div>
                      <div className="flex flex-col flex-1">
                        <span className="text-sm font-semibold text-slate-800">
                          {item.name}
                        </span>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-xs font-medium text-slate-600">
                            {formatCurrency(item.value, currencyFormat)}
                          </span>
                          <span className="text-xs font-bold text-slate-700 bg-white px-2 py-1 rounded">
                            {item.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div> */}
              </div>
            )}
          </div>

          {/* Metrics Section */}
          <div className="lg:col-span-3 space-y-3">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">
                  Net Payables
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {formatCurrency(
                  dashboardData.metrics.netPayables,
                  currencyFormat
                )}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {formatLargeNumber(dashboardData.metrics.netPayables)}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <Users className="w-5 h-5 text-orange-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">
                  Vendors &gt; 50% OS
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {dashboardData.metrics.vendorsWithMoreThan50PercentOS}
              </div>
              <div className="text-xs text-slate-500 mt-1">Need attention</div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <FileText className="w-5 h-5 text-red-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">
                  Invoices &gt; 50% OS
                </div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {dashboardData.metrics.invoicesWithMoreThan50PercentOS}
              </div>
              <div className="text-xs text-slate-500 mt-1">Outstanding</div>
            </div>
          </div>

          {/* Aging Breakdown */}
          <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800 mb-3 text-center">
              Aging Breakdown
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-green-700 font-medium text-sm mb-1">
                  0 - 30 Days
                </div>
                <div className="text-lg font-bold text-green-800">
                  {formatCurrency(dashboardData.agingBucket.days0To30, currencyFormat)}
                </div>
                <div className="text-xs text-green-600 mt-1">Current</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-yellow-700 font-medium text-sm mb-1">
                  30 - 60 Days
                </div>
                <div className="text-lg font-bold text-yellow-800">
                  {formatCurrency(dashboardData.agingBucket.days30To60, currencyFormat)}
                </div>
                <div className="text-xs text-yellow-600 mt-1">Due soon</div>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-orange-700 font-medium text-sm mb-1">
                  60 - 90 Days
                </div>
                <div className="text-lg font-bold text-orange-800">
                  {formatCurrency(dashboardData.agingBucket.days60To90, currencyFormat)}
                </div>
                <div className="text-xs text-orange-600 mt-1">Overdue</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-red-700 font-medium text-sm mb-1">
                  &gt; 90 Days
                </div>
                <div className="text-lg font-bold text-red-800">
                  {formatCurrency(dashboardData.agingBucket.moreThan90Days, currencyFormat)}
                </div>
                <div className="text-xs text-red-600 mt-1">Critical</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Top Vendors Card with Dropdown */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-3 flex justify-between items-center">
              <h2 className="font-semibold text-lg">
                Top {topVendorCount} Vendors by Outstanding
              </h2>
              <div className="flex items-center gap-2">
                <label className="text-xs">Show:</label>
                <Select
                  value={topVendorCount.toString()}
                  onValueChange={(val) => setTopVendorCount(parseInt(val))}
                >
                  <SelectTrigger className="h-7 w-20 text-xs bg-purple-700 border-purple-600" />
                  <SelectContent>
                    {generateDropdownOptions(
                      dashboardData.topVendors.length
                    ).map((opt) => (
                      <SelectItem key={opt} value={opt.toString()}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="p-4 h-72 overflow-y-auto">
              {topVendorsData.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">
                      No vendor data available
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 pr-2">
                  {topVendorsData.map((vendor, index) => (
                    <div
                      key={index}
                      className="flex items-center group hover:bg-slate-50 p-2 rounded-lg transition-colors"
                    >
                      <div
                        className="text-xs font-medium w-32 truncate text-slate-700 mr-3 text-right"
                        title={vendor.name}
                      >
                        {vendor.name}
                      </div>
                      <div className="flex-1 relative">
                        <div className="bg-slate-100 h-5 rounded-full overflow-hidden">
                          <div
                            className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${
                                (vendor.amount / maxVendorAmount) * 100
                              }%`,
                              minWidth: "8px"
                            }}
                          />
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-slate-800 ml-3 w-16 text-right">
                        {formatCurrency(vendor.amount, currencyFormat)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="flex justify-between text-xs text-slate-500 mt-3 px-28">
              {vendorScaleLabels.map((label, index) => (
                <span key={index}>{formatCurrency(label, currencyFormat)}</span>
              ))}
            </div>
          </div>

          {/* Top Invoices Card with Dropdown */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-3 flex justify-between items-center">
              <h2 className="font-semibold text-lg">
                Top {topInvoiceCount} Invoices by Outstanding
              </h2>
              <div className="flex items-center gap-2">
                <label className="text-xs">Show:</label>
                <Select
                  value={topInvoiceCount.toString()}
                  onValueChange={(val) => setTopInvoiceCount(parseInt(val))}
                >
                  <SelectTrigger className="h-7 w-20 text-xs bg-purple-700 border-purple-600" />
                  <SelectContent>
                    {generateDropdownOptions(
                      dashboardData.topInvoices.length
                    ).map((opt) => (
                      <SelectItem key={opt} value={opt.toString()}>
                        {opt}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="p-4">
              <div className="h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                {!dashboardData.topInvoices || dashboardData.topInvoices.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500 text-sm">No data available</div>
                ) : (
                  <div className="space-y-3 pr-2">
                    {dashboardData.topInvoices.map((invoice, index) => (
                      <div key={index} className="flex items-center group hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <div className="text-xs font-medium w-24 truncate text-slate-700 mr-3" title={invoice.name}>
                          {invoice.name}
                        </div>
                        <div className="flex-1 relative">
                          <div className="bg-slate-100 h-5 rounded-full overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-300"
                              style={{ width: `${(invoice.amount / maxInvoiceAmount) * 100}%`, minWidth: "8px" }}
                            />
                          </div>
                        </div>
                        <div className="text-xs font-semibold text-slate-800 ml-3 w-16 text-right">
                          {formatCurrency(invoice.amount, currencyFormat)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex justify-between text-xs text-slate-500 mt-3 px-28">
                {invoiceScaleLabels.map((label, index) => (
                  <span key={index}>{formatCurrency(label, currencyFormat)}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
