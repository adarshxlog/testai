// @ts-nocheck

"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts"
import { dashboardAPI, SalesData } from "@/services/dashboard.api"
import { Loader2 } from "lucide-react"

type CurrencyFormat = "none" | "thousands" | "lakhs" | "crores"

export default function SalesPage1() {
  const [dashboardData, setDashboardData] = useState<SalesData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currencyFormat, setCurrencyFormat] = useState<CurrencyFormat>("none")

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await dashboardAPI.getSalesDashboard()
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

    // Get current year
    const currentYear = new Date().getFullYear()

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

  // Process region data for pie chart
  const processRegionData = () => {
    const colors = ["#3B82F6", "#1E40AF", "#F97316", "#7C3AED", "#EC4899", "#8B5CF6", "#06B6D4", "#10B981"]
    const total = dashboardData.salesByRegion.reduce((sum, item) => sum + item.totalSales, 0)
    
    return dashboardData.salesByRegion.slice(0, 8).map((region, index) => ({
      name: region.state,
      value: region.totalSales,
      percentage: total > 0 ? (region.totalSales / total) * 100 : 0,
      color: colors[index] || "#6B7280"
    }))
  }

  // Process daily sales trend for chart
  const processDailySalesTrend = () => {
    return dashboardData.dailySalesTrend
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

  return (
    <div className="p-4 bg-gray-50 h-[85vh] overflow-auto">
      <div className="grid grid-cols-12 gap-4">
        {/* Left Column - Monthly Sales Trend + Revenue Comparison */}
        <div className="col-span-12 lg:col-span-5 space-y-3">
          {/* Monthly Sales Trend */}
          <Card className="h-48">
            <CardHeader className="bg-purple-700 text-white py-1">
              <CardTitle className="text-center text-sm font-semibold">Monthly Sales Trend</CardTitle>
            </CardHeader>
            <CardContent className="p-3 h-40">
              <ChartContainer
                config={{
                  sales: {
                    label: "Sales (K)",
                    color: "hsl(var(--chart-1))",
                  },
                }}
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlySalesData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={10} />
                    <YAxis axisLine={false} tickLine={false} fontSize={10} />
                    <ChartTooltip 
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white p-2 border rounded shadow text-xs">
                              <p className="font-medium">{label}</p>
                              <p className="text-purple-600">
                                Sales: {formatDisplayValue(payload[0].value * 1000)}
                              </p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="sales"
                      stroke="#7C3AED"
                      strokeWidth={2}
                      dot={{ fill: "#7C3AED", strokeWidth: 2, r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Revenue Comparison */}
          <Card className="h-44">
            <CardHeader className="bg-purple-700 text-white py-1">
              <CardTitle className="text-center text-sm font-semibold">
                Revenue Comparison: This Year vs Last Year
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 h-36">
              <ChartContainer
                config={{
                  currentYear: {
                    label: "Current Year",
                    color: "#7C3AED",
                  },
                  previousYear: {
                    label: "Previous Year",
                    color: "#C4B5FD",
                  },
                }}
                className="h-full w-full"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={10} />
                    <YAxis 
                      axisLine={false} 
                      tickLine={false} 
                      fontSize={10}
                      tickFormatter={(value) => formatDisplayValue(value)}
                    />
                    <ChartTooltip 
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white p-2 border rounded shadow text-xs">
                              <p className="font-medium">{label}</p>
                              {payload.map((entry, index) => (
                                <p key={index} style={{ color: entry.color }}>
                                  {entry.dataKey}: {formatDisplayValue(entry.value)}
                                </p>
                              ))}
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                    <Bar dataKey="currentYear" fill="#7C3AED" />
                    <Bar dataKey="previousYear" fill="#C4B5FD" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
              <div className="flex justify-center -mt-1 space-x-4 text-xs">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-purple-600 rounded mr-1"></div>
                  <span>Current Year</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-purple-300 rounded mr-1"></div>
                  <span>Previous Year</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Center Column - Sales by Region */}
        <Card className="col-span-12 lg:col-span-4 h-96">
          <CardHeader className="bg-purple-700 text-white py-1">
            <CardTitle className="text-center text-sm font-semibold">Sales by Region</CardTitle>
          </CardHeader>
          <CardContent className="p-4 h-88 flex flex-col justify-center">
            <div className="flex items-center justify-center space-x-6">
              <div className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={regionData}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ percentage }) => `${percentage.toFixed(1)}%`}
                    >
                      {regionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload
                          return (
                            <div className="bg-white p-2 border rounded shadow text-xs">
                              <p className="font-medium">{data.name}</p>
                              <p>Sales: {formatDisplayValue(data.value)}</p>
                              <p>Percentage: {data.percentage.toFixed(1)}%</p>
                            </div>
                          )
                        }
                        return null
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 ">
                <div className="text-xs font-semibold mb-2 text-purple-700">State</div>
                {regionData.map((region, index) => (
                  <div key={index} className="flex items-center space-x-1">
                    <div 
                      className="w-3 h-3 rounded" 
                      style={{ backgroundColor: region.color }}
                    ></div>
                    <span className="text-xs font-medium">{region.name}</span>
                    <span className="text-xs text-gray-600">({region.percentage.toFixed(1)}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Column - Controls and Metrics */}
        <div className="col-span-12 lg:col-span-3 space-y-3">
          <div className="flex gap-3">
            {/* Currency Format */}
            <Card className="w-full">
              <CardHeader className="bg-purple-700 text-white py-2">
                <CardTitle className="text-center text-xs font-semibold">Currency Format</CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <Select value={currencyFormat} onValueChange={(value: CurrencyFormat) => setCurrencyFormat(value)}>
                  <SelectTrigger className="w-full h-8 text-xs">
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

            {/* Month & Year Filter */}
            <Card className="w-full">
              <CardHeader className="bg-purple-700 text-white py-2">
                <CardTitle className="text-center text-xs font-semibold">Month & Year</CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <Select defaultValue="all">
                  <SelectTrigger className="w-full h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Months</SelectItem>
                    <SelectItem value="current">Current Month</SelectItem>
                    <SelectItem value="last3">Last 3 Months</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </div>

          {/* YTD Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-1">
              <CardTitle className="text-xs font-semibold">YTD Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-3">
              <div className="text-lg font-bold text-gray-800">
                {dashboardData.ytdSales > 0 ? formatDisplayValue(dashboardData.ytdSales) : "(No Data)"}
              </div>
            </CardContent>
          </Card>

          {/* MTD Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-1">
              <CardTitle className="text-xs font-semibold">MTD Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-3">
              <div className="text-lg font-bold text-gray-800">
                {dashboardData.mtdSales > 0 ? formatDisplayValue(dashboardData.mtdSales) : "(No Data)"}
              </div>
            </CardContent>
          </Card>

          {/* Previous Day Sales */}
          <Card>
            <CardHeader className="bg-purple-700 text-white text-center py-1">
              <CardTitle className="text-xs font-semibold">Previous Day Sales</CardTitle>
            </CardHeader>
            <CardContent className="text-center py-3">
              <div className="text-lg font-bold text-gray-800">
                {dashboardData.previousDaySales 
                  ? formatDisplayValue(dashboardData.previousDaySales.totalSales)
                  : "(No Data)"
                }
              </div>
              {dashboardData.previousDaySales && (
                <div className="text-xs text-gray-600 mt-1">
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
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    fontSize={9}
                    angle={-45}
                    textAnchor="end"
                    height={48}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    fontSize={10}
                    tickFormatter={(value) => formatDisplayValue(value)}
                  />
                  <ChartTooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white p-2 border rounded shadow text-xs">
                            <p className="font-medium">{label}</p>
                            <p className="text-purple-600">
                              Sales: {formatDisplayValue(payload[0].value)}
                            </p>
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sales"
                    stroke="#7C3AED"
                    strokeWidth={2}
                    dot={{ fill: "#7C3AED", strokeWidth: 2, r: 2 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      {/* Data Summary */}
      <div className="mt-4 bg-white border border-gray-300 p-3 rounded">
        <div className="text-xs text-gray-600">
          Data Summary: 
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
