// @ts-nocheck

"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts"
import { Loader2, TrendingUp, DollarSign, Calendar } from "lucide-react"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

export default function SalesPage1() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("none")

  // Date selection state
  const currentDate = new Date()
  const [selectedMonth, setSelectedMonth] = useState<number>(currentDate.getMonth() + 1) // 1-12
  const [selectedYear, setSelectedYear] = useState<number>(currentDate.getFullYear())

  useEffect(() => {
    fetchDashboardData()
  }, [selectedMonth, selectedYear])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getSalesDashboard(selectedMonth, selectedYear)
      setDashboardData(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data')
      console.error('Error fetching sales dashboard:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (value: number): string => {
    switch (currencyFormat) {
      case "thousands":
        return (value / 1000).toFixed(2) + "K"
      case "lakhs":
        return (value / 100000).toFixed(2) + "L"
      case "crores":
        return (value / 10000000).toFixed(2) + "Cr"
      default:
        return value.toLocaleString()
    }
  }

  const formatDisplayValue = (value: number): string => {
    if (value >= 10000000) {
      return (value / 10000000).toFixed(2) + "Cr"
    } else if (value >= 100000) {
      return (value / 100000).toFixed(2) + "L"
    } else if (value >= 1000) {
      return (value / 1000).toFixed(2) + "K"
    }
    return value.toString()
  }

  // Generate month options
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
  ]

  // Generate year options (current year ± 5 years)
  const years = Array.from({ length: 11 }, (_, i) => currentDate.getFullYear() - 5 + i)

  if (loading) {
    return (
      <div className="p-4 bg-gray-50 h-[85vh] flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm">Loading sales data...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 bg-gray-50 h-[85vh] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-3 text-sm">Error loading dashboard: {error}</p>
          <button 
            onClick={fetchDashboardData}
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  if (!dashboardData) {
    return null
  }

  // Process revenue comparison data for chart - FIXED
  const processRevenueComparison = () => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const groupedData: { [key: string]: { currentYear: number, previousYear: number, month: string } } = {}

    // Get selected year instead of current year
    const currentYear = selectedYear

    dashboardData.revenueComparison.forEach(item => {
      const monthKey = monthNames[item.month - 1]
      if (!groupedData[monthKey]) {
        groupedData[monthKey] = { currentYear: 0, previousYear: 0, month: monthKey }
      }
      
      if (item.year === currentYear) {
        groupedData[monthKey].currentYear = item.revenue
      } else if (item.year === currentYear - 1) {
        groupedData[monthKey].previousYear = item.revenue
      }
    })

    return Object.values(groupedData)
      .filter(item => item.currentYear > 0 || item.previousYear > 0)
      .sort((a, b) => monthNames.indexOf(a.month) - monthNames.indexOf(b.month))
  }

  // Process region data for pie chart - FIXED
  const processRegionData = () => {
    const colors = ["#3B82F6", "#1E40AF", "#F97316", "#7C3AED", "#EC4899", "#8B5CF6", "#06B6D4", "#10B981"]
    
    // Filter out entries with null/undefined state or zero sales
    const validRegions = dashboardData.salesByRegion.filter(region => 
      region.state && 
      region.state !== 'null' && 
      region.state !== 'Unknown' &&
      region.totalSales > 0
    )
    
    const total = validRegions.reduce((sum, item) => sum + item.totalSales, 0)
    
    if (total === 0) return [] // Return empty array if no valid data
    
    return validRegions.slice(0, 8).map((region, index) => ({
      name: region.state,
      value: region.totalSales,
      percentage: (region.totalSales / total) * 100,
      color: colors[index] || "#6B7280"
    }))
  }

  // Process daily sales trend for chart - FIXED
  const processDailySalesTrend = () => {
    return dashboardData.dailySalesTrend
      .filter(item => item.billDate && item.totalAmount > 0) // Filter out invalid dates and zero amounts
      .reverse() // Show chronological order
      .slice(0, 30) // Limit to last 30 days
      .map(item => ({
        date: new Date(item.billDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sales: item.totalAmount
      }))
  }

  // Process monthly sales data - FIXED
  const monthlySalesData = dashboardData.monthlySalesTrend.map(item => {
    // Convert YYYY-MM to MM-YY format for display
    const [year, month] = item.month.split('-')
    const shortYear = year.substring(2) // Get last 2 digits of year
    return {
      month: `${month}-${shortYear}`, // MM-YY format
      sales: item.totalSales / 1000 // Convert to thousands for display
    }
  })

  const revenueComparisonData = processRevenueComparison()
  const regionData = processRegionData()
  const dailyTrendData = processDailySalesTrend()

  const selectedMonthName = months.find((m) => m.value === selectedMonth)?.label || "Unknown"

  return (
    <div className="p-4 bg-gray-50 h-[85vh] overflow-auto">
      <div className="grid grid-cols-12 gap-4">
        {/* Left Column - Monthly Sales Trend + Revenue Comparison */}
        <div className="col-span-12 lg:col-span-5 space-y-3">
          {/* Monthly Sales Trend */}
          <Card className="h-48 shadow">
            <CardHeader className="bg-purple-700 text-white py-1">
              <CardTitle className="text-center text-sm font-semibold">Monthly Sales Trend</CardTitle>
            </CardHeader>
            <CardContent className="p-3 h-40 flex items-center justify-center">
              <ChartContainer
                config={{
                  sales: {
                    label: "Sales",
                    color: "hsl(var(--chart-1))",
                  },
                }}
                className="h-full w-full"
              >
                {monthlySalesData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2"><circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/><path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/></svg>
                    No data available
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={monthlySalesData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="month" 
                          fontSize={11} 
                          angle={-15} 
                          textAnchor="end"
                          minTickGap={15}
                        />
                        <YAxis fontSize={11} tickFormatter={(v) => v + "K"} />
                        <Tooltip />
                        <Line type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Revenue Comparison */}
          <Card className="h-44 shadow">
            <CardHeader className="bg-purple-700 text-white py-1">
              <CardTitle className="text-center text-sm font-semibold">Year over Year Comparison</CardTitle>
            </CardHeader>
            <CardContent className="p-3 h-36">
              <ChartContainer
                config={{
                  currentYear: {
                    label: "Current Year",
                    color: "hsl(var(--chart-1))",
                  },
                  previousYear: {
                    label: "Previous Year",
                    color: "hsl(var(--chart-2))",
                  },
                }}
                className="h-full"
              >
                {revenueComparisonData.length === 0 ? (
                  <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                    <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2"><circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/><path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/></svg>
                    No data available
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={revenueComparisonData} barSize={22} barCategoryGap="20%" barGap={2}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="month" 
                        fontSize={11} 
                        angle={-15} 
                        textAnchor="end"
                        minTickGap={15}
                      />
                      <YAxis fontSize={11} tickFormatter={(v) => v + ""} />
                      <Tooltip />
                      <Bar dataKey="currentYear" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="previousYear" fill="#a5b4fc" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Center Column - Sales by Region */}
        <Card className="col-span-12 lg:col-span-4 h-96 shadow">
          <CardHeader className="bg-purple-700 text-white py-1">
            <CardTitle className="text-center text-sm font-semibold">Sales by Region</CardTitle>
          </CardHeader>
          <CardContent className="p-4 h-88 flex flex-col items-center justify-center">
            {regionData.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2">
                  <circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/>
                  <path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/>
                </svg>
                No data available
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-4 w-full">
                <div className="relative flex items-center justify-center">
                  <ResponsiveContainer width={400} height={200}>
                    <PieChart>
                      <Pie
                        data={
                          regionData.length > 8
                            ? [
                                ...regionData.slice(0, 7),
                                {
                                  name: "Others",
                                  value: regionData.slice(7).reduce((sum, r) => sum + r.value, 0),
                                  percentage: regionData.slice(7).reduce((sum, r) => sum + r.percentage, 0),
                                  color: "#9ca3af", // gray for "Others"
                                },
                              ]
                            : regionData
                        }
                        cx="45%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        labelLine={false}
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(1)}%)`}
                      >
                        {(regionData.length > 8
                          ? [
                              ...regionData.slice(0, 7),
                              {
                                name: "Others",
                                color: "#9ca3af",
                              },
                            ]
                          : regionData
                        ).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => value.toLocaleString()} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 text-xs flex flex-col items-center max-h-40 overflow-y-auto w-full">
                  {(regionData.length > 8
                    ? [
                        ...regionData.slice(0, 7),
                        {
                          name: "Others",
                          percentage: regionData.slice(7).reduce((sum, r) => sum + r.percentage, 0),
                          color: "#9ca3af",
                        },
                      ]
                    : regionData
                  ).map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                      <span className="text-gray-700">{item.name}</span>
                      <span className="text-gray-500">({item.percentage.toFixed(1)}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Column - Controls and Metrics */}
        <div className="col-span-12 lg:col-span-3 space-y-3">
          <div className="flex gap-3">
            {/* Currency Format */}
            <Card className="w-full">
              <CardHeader className="bg-purple-700 text-white text-center py-1">
                <CardTitle className="text-xs font-medium">Currency Format</CardTitle>
              </CardHeader>
              <CardContent className="p-2">
                <Select value={currencyFormat} onValueChange={(value: CurrencyFormat) => setCurrencyFormat(value)}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    <SelectItem value="thousands">Thousands</SelectItem>
                    <SelectItem value="lakhs">Lakhs</SelectItem>
                    <SelectItem value="crores">Crores</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Month & Year Selection */}
            <Card className="w-full">
              <CardHeader className="bg-purple-700 text-white text-center py-1">
                <CardTitle className="text-xs font-medium">Month & Year</CardTitle>
              </CardHeader>
              <CardContent className="p-2 space-y-2">
                <Select value={selectedMonth.toString()} onValueChange={(value) => setSelectedMonth(parseInt(value))}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map((month) => (
                      <SelectItem key={month.value} value={month.value.toString()}>
                        {month.label.substring(0, 3)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(parseInt(value))}>
                  <SelectTrigger className="h-8 text-xs">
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
              </CardContent>
            </Card>
          </div>

          {/* YTD Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-1">
              <CardTitle className="text-xs font-medium">YTD Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-3">
              <div className="text-lg font-bold">{formatCurrency(dashboardData.ytdSales)}</div>
            </CardContent>
          </Card>

          {/* MTD Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-1">
              <CardTitle className="text-xs font-medium">MTD Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-3">
              <div className="text-lg font-bold">{formatCurrency(dashboardData.mtdSales)}</div>
            </CardContent>
          </Card>

          {/* Previous Day Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-1">
              <CardTitle className="text-xs font-medium">Previous Day Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-3">
              <div className="text-lg font-bold">
                {dashboardData.previousDaySales ? 
                  formatCurrency(dashboardData.previousDaySales.totalSales) : 
                  "N/A"
                }
              </div>
              {dashboardData.previousDaySales && (
                <div className="text-xs text-gray-600">
                  {new Date(dashboardData.previousDaySales.billDate).toLocaleDateString()}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Daily Sales Trend - Full Width Bottom */}
        <Card className="col-span-12">
          <CardHeader className="bg-purple-700 text-white py-2">
            <CardTitle className="text-center text-sm font-semibold">Daily Sales Trend</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <ChartContainer
              config={{
                sales: {
                  label: "Sales",
                  color: "hsl(var(--chart-1))",
                },
              }}
              className="h-48 w-full"
            >
              {dailyTrendData.length === 0 ? (
                <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 text-lg font-medium">
                  <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" className="mb-2"><circle cx="24" cy="24" r="22" stroke="#cbd5e1" strokeWidth="2"/><path d="M24 16v8l5 5" stroke="#cbd5e1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="24" cy="32" r="1.5" fill="#cbd5e1"/></svg>
                  No data available
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyTrendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      fontSize={11} 
                      angle={-15} 
                      textAnchor="end"
                      minTickGap={15}
                    />
                    <YAxis fontSize={11} tickFormatter={(v) => v + ""} />
                    <Tooltip />
                    <Line type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Data Summary */}
      <div className="mt-4 bg-white border border-gray-300 p-3 rounded">
        <div className="text-xs text-gray-600">
          Data Summary for {selectedMonthName} {selectedYear}: 
          <span className="ml-2">Monthly Trend: {dashboardData.monthlySalesTrend.length} months</span>
          <span className="ml-3">Regions: {dashboardData.salesByRegion.length} states</span>
          <span className="ml-3">Daily Records: {dashboardData.dailySalesTrend.length} days</span>
          <span className="ml-3">YTD Sales: {formatDisplayValue(dashboardData.ytdSales)}</span>
          <span className="ml-3">MTD Sales: {formatDisplayValue(dashboardData.mtdSales)}</span>
        </div>
      </div>
    </div>
  )
}
