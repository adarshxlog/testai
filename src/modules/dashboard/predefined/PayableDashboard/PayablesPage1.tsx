// @ts-nocheck

import { useState, useEffect } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Sector, Tooltip } from "recharts"
import { Loader2, TrendingUp, Users, FileText, AlertTriangle } from "lucide-react"
import { dashboardAPI, type PayablesData } from "@/services/dashboard.api"
import DashboardFilters, { CurrencyFormat, formatCurrency, formatDisplayValue, formatLargeNumber } from "../components/DashboardFilters"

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
  const [dashboardData, setDashboardData] = useState<PayablesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  
  // Filter states
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>('thousands')

  useEffect(() => {
    fetchDashboardData()
  }, [selectedYear, selectedMonth])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getPayablesDashboard(selectedYear, selectedMonth)
      setDashboardData(response.data)
      setLastUpdated(new Date())
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard data")
      console.error("Error fetching payables dashboard:", err)
    } finally {
      setLoading(false)
    }
  }

  const formatNumber = (num: number) => formatCurrency(num, currencyFormat)

  const createScaleLabels = (maxValue: number) => {
    const step = Math.ceil(maxValue / 4)
    return [0, step, step * 2, step * 3, maxValue]
  }

  // Custom tooltip for pie chart
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div className="bg-white p-2 rounded-lg shadow-lg border border-slate-200">
          <p className="font-semibold text-slate-800 text-sm">{data.name}</p>
          <p className="text-blue-600 text-xs">Amount: {formatCurrency(data.value, currencyFormat)}</p>
          <p className="text-slate-600 text-xs">Percentage: {data.percentage.toFixed(1)}%</p>
        </div>
      )
    }
    return null
  }

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 h-[85vh] flex items-center justify-center">
        <div className="flex items-center space-x-3 bg-white px-6 py-4 rounded-xl shadow-lg">
          <Loader2 className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-slate-700 font-medium">Loading payables data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-6 h-[85vh] flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-xl shadow-lg max-w-md">
          <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 mb-4 font-medium">Error loading dashboard</p>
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
    )
  }

  if (!dashboardData) {
    return null
  }

  const totalPayables =
    dashboardData.agingBucket.days0To30 +
    dashboardData.agingBucket.days30To60 +
    dashboardData.agingBucket.days60To90 +
    dashboardData.agingBucket.moreThan90Days

  const pieData = [
    { name: "0-30 Days", value: dashboardData.agingBucket.days0To30, percentage: (dashboardData.agingBucket.days0To30 / totalPayables) * 100, color: "#10b981" },
    { name: "30-60 Days", value: dashboardData.agingBucket.days30To60, percentage: (dashboardData.agingBucket.days30To60 / totalPayables) * 100, color: "#f59e0b" },
    { name: "60-90 Days", value: dashboardData.agingBucket.days60To90, percentage: (dashboardData.agingBucket.days60To90 / totalPayables) * 100, color: "#502be5ff" },
    { name: "> 90 Days", value: dashboardData.agingBucket.moreThan90Days, percentage: (dashboardData.agingBucket.moreThan90Days / totalPayables) * 100, color: "#dc2626" },
  ]

  const maxVendorAmount = Math.max(...dashboardData.topVendors.map((v) => v.amount))
  const maxInvoiceAmount = Math.max(...dashboardData.topInvoices.map((i) => i.amount))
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
        
        {lastUpdated && (
          <div className="text-right text-xs text-slate-500 mb-4">
            Last updated: {lastUpdated.toLocaleString()}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-4">

          <div className="lg:col-span-5 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800 mb-3 flex items-center">
              Payables Aging Distribution
            </h2>
            <div className="flex items-center justify-around h-[calc(100%-2rem)]">
              {/* Pie Chart */}
              <div className="relative">
                <ResponsiveContainer width={200} height={200}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={53}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                      activeIndex={activeIndex}
                      activeShape={renderActiveShape}
                      onMouseEnter={(_, index) => setActiveIndex(index)}
                      onMouseLeave={() => setActiveIndex(null)}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Interactive Legend */}
              <div className="ml-4 space-y-3">
                {pieData.map((item, index) => (
                  <div
                    key={index}
                    className={`flex items-center justify-between min-w-[160px] p-2 rounded-md transition-colors cursor-pointer ${
                      activeIndex === index ? 'bg-slate-100' : 'bg-transparent'
                    }`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    <div className="flex items-center">
                      <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: item.color }}></div>
                      <span className="text-sm font-medium text-slate-700">{item.name}</span>
                    </div>
                    <div className="text-sm font-semibold text-slate-800">{item.percentage.toFixed(1)}%</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Metrics Section */}
          <div className="lg:col-span-3 space-y-3">
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Net Payables</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">{formatCurrency(dashboardData.metrics.netPayables, currencyFormat)}</div>
              <div className="text-xs text-slate-500 mt-1">{formatLargeNumber(dashboardData.metrics.netPayables)}</div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <Users className="w-5 h-5 text-orange-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Vendors &gt; 50% OS</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {dashboardData.metrics.vendorsWithMoreThan50PercentOS}
              </div>
              <div className="text-xs text-slate-500 mt-1">Need attention</div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 text-center hover:shadow-md transition-shadow">
              <div className="flex items-center justify-center mb-2">
                <FileText className="w-5 h-5 text-red-600 mr-2" />
                <div className="text-sm font-medium text-slate-600">Invoices &gt; 50% OS</div>
              </div>
              <div className="text-2xl font-bold text-slate-800">
                {dashboardData.metrics.invoicesWithMoreThan50PercentOS}
              </div>
              <div className="text-xs text-slate-500 mt-1">Outstanding</div>
            </div>
          </div>

          {/* Aging Breakdown */}
          <div className="lg:col-span-4 bg-white rounded-xl shadow-sm border border-slate-200 p-4">
            <h2 className="text-lg font-semibold text-slate-800 mb-3 text-center">Aging Breakdown</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-green-700 font-medium text-sm mb-1">0 - 30 Days</div>
                <div className="text-lg font-bold text-green-800">
                  {formatCurrency(dashboardData.agingBucket.days0To30, currencyFormat)}
                </div>
                <div className="text-xs text-green-600 mt-1">Current</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border border-yellow-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-yellow-700 font-medium text-sm mb-1">30 - 60 Days</div>
                <div className="text-lg font-bold text-yellow-800">
                  {formatCurrency(dashboardData.agingBucket.days30To60, currencyFormat)}
                </div>
                <div className="text-xs text-yellow-600 mt-1">Due soon</div>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 border border-orange-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-orange-700 font-medium text-sm mb-1">60 - 90 Days</div>
                <div className="text-lg font-bold text-orange-800">
                  {formatCurrency(dashboardData.agingBucket.days60To90, currencyFormat)}
                </div>
                <div className="text-xs text-orange-600 mt-1">Overdue</div>
              </div>
              <div className="bg-gradient-to-br from-red-50 to-red-100 border border-red-200 rounded-lg p-3 text-center hover:shadow-sm transition-shadow">
                <div className="text-red-700 font-medium text-sm mb-1">&gt; 90 Days</div>
                <div className="text-lg font-bold text-red-800">
                  {formatCurrency(dashboardData.agingBucket.moreThan90Days, currencyFormat)}
                </div>
                <div className="text-xs text-red-600 mt-1">Critical</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Top 10 Vendors */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
              <h2 className="font-semibold text-lg">Top 10 Vendors by Outstanding Amount</h2>
              <p className="text-purple-100 text-sm mt-1">Highest outstanding balances</p>
            </div>
            <div className="p-4">
              <div className="h-64 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
                {!dashboardData.topVendors || dashboardData.topVendors.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-gray-500 text-sm">No data available</div>
                ) : (
                  <div className="space-y-3 pr-2">
                    {dashboardData.topVendors.map((vendor, index) => (
                      <div key={index} className="flex items-center group hover:bg-slate-50 p-2 rounded-lg transition-colors">
                        <div className="text-xs font-medium w-24 truncate text-slate-700 mr-3" title={vendor.name}>
                          {vendor.name}
                        </div>
                        <div className="flex-1 relative">
                          <div className="bg-slate-100 h-5 rounded-full overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-purple-500 to-purple-600 h-full rounded-full transition-all duration-300"
                              style={{ width: `${(vendor.amount / maxVendorAmount) * 100}%`, minWidth: "8px" }}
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
          </div>

          {/* Top 10 Invoices */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-600 to-purple-700 text-white p-4">
              <h2 className="font-semibold text-lg">Top 10 Invoices by Outstanding Amount</h2>
              <p className="text-purple-100 text-sm mt-1">Largest outstanding invoices</p>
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
  )
}