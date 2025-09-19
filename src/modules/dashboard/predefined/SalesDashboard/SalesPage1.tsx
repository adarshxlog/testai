"use client"

// @ts-nocheck

import { useState, useEffect, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer } from "@/components/ui/chart"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, PieChart, Pie, Cell, Legend, LabelList } from "recharts"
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

  // Move scaleValue function to the top so it's accessible everywhere
  const scaleValue = (value: number): number => {
    switch (currencyFormat) {
      case "thousands":
        return value / 1000
      case "lakhs":
        return value / 100000
      case "crores":
        return value / 10000000
      default:
        return value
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

  // First, add a function to get the scale suffix based on currency format
  const getScaleSuffix = (format: CurrencyFormat): string => {
    switch (format) {
      case "thousands":
        return "K"
      case "lakhs":
        return "L"
      case "crores":
        return "Cr"
      default:
        return ""
    }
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

  // Add these useMemo hooks after your state declarations
  const monthlySalesData = useMemo(() => {
    if (!dashboardData) return []
    return dashboardData.monthlySalesTrend.map(item => {
      const [year, month] = item.month.split('-')
      const shortYear = year.substring(2)
      return {
        month: `${month}-${shortYear}`,
        sales: scaleValue(item.totalSales)
      }
    })
  }, [dashboardData, currencyFormat]) // Added currencyFormat dependency

  const revenueComparisonData = useMemo(() => {
    if (!dashboardData) return []
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const groupedData: { [key: string]: { currentYear: number, previousYear: number, month: string, percentage: number } } = {}

    const currentYear = selectedYear

    dashboardData.revenueComparison.forEach(item => {
      const monthKey = monthNames[item.month - 1]
      if (!groupedData[monthKey]) {
        groupedData[monthKey] = { currentYear: 0, previousYear: 0, month: monthKey, percentage: 0 }
      }

      if (item.year === currentYear) {
        groupedData[monthKey].currentYear = scaleValue(item.revenue)
      } else if (item.year === currentYear - 1) {
        groupedData[monthKey].previousYear = scaleValue(item.revenue)
      }
    })

    // Calculate percentage changes
    Object.values(groupedData).forEach(item => {
      if (item.previousYear !== 0) {
        item.percentage = ((item.currentYear - item.previousYear) / item.previousYear) * 100
      }
    })

    return Object.values(groupedData)
      .filter(item => item.currentYear > 0 || item.previousYear > 0)
      .sort((a, b) => monthNames.indexOf(a.month) - monthNames.indexOf(b.month))
  }, [dashboardData, selectedYear, currencyFormat]) // Added currencyFormat dependency

  const regionData = useMemo(() => {
    if (!dashboardData) return []
    const colors = ["#3B82F6", "#1E40AF", "#F97316", "#7C3AED", "#EC4899", "#8B5CF6", "#06B6D4", "#10B981"]

    const validRegions = dashboardData.salesByRegion.filter(region => 
      region.state && 
      region.state !== 'null' && 
      region.state !== 'Unknown' &&
      region.totalSales > 0
    )

    const total = validRegions.reduce((sum, item) => sum + item.totalSales, 0)
    if (total === 0) return []

    return validRegions.slice(0, 8).map((region, index) => ({
      name: region.state,
      value: scaleValue(region.totalSales),
      percentage: (region.totalSales / total) * 100,
      color: colors[index] || "#6B7280"
    }))
  }, [dashboardData, currencyFormat]) // Added currencyFormat dependency

  const dailyTrendData = useMemo(() => {
    if (!dashboardData) return []
    return dashboardData.dailySalesTrend
      .filter(item => item.billDate && item.totalAmount > 0)
      .reverse()
      .slice(0, 30)
      .map(item => ({
        date: new Date(item.billDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sales: scaleValue(item.totalAmount)
      }))
  }, [dashboardData, currencyFormat]) // Added currencyFormat dependency

  const selectedMonthName = months.find((m) => m.value === selectedMonth)?.label || "Unknown"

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
                      <LineChart data={monthlySalesData} margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="month" 
                          fontSize={10} 
                          angle={-15} 
                          textAnchor="end"
                          minTickGap={15}
                          height={45}
                        />
                        <YAxis 
                          fontSize={10} 
                          tickFormatter={(value) => `${value.toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                          width={50}
                        />
                        <Tooltip 
                          formatter={(value) => [
                            `${Number(value).toFixed(2)}${getScaleSuffix(currencyFormat)}`, 
                            "Sales"
                          ]} 
                        />
                        <Line type="monotone" dataKey="sales" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Revenue Comparison */}
          <Card className="h-80 shadow">
            <CardHeader className="bg-purple-700 text-white py-1">
              <CardTitle className="text-center text-sm font-semibold">Revenue Comparison This Year vs Last Year</CardTitle>
            </CardHeader>
            <CardContent className="p-3 h-72">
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
                    <BarChart 
                      data={revenueComparisonData} 
                      barSize={28}
                      barGap={2}
                      margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis
                        dataKey="month"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11 }}
                        height={50}
                        tickFormatter={(value) => `${value}-${selectedYear.toString().slice(-2)}`}
                        angle={-15}
                        textAnchor="end"
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11 }}
                        tickFormatter={(value) => `${value.toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                        width={50}
                        domain={[0, 'auto']}
                      />
                      <Tooltip
                        content={({ active, payload, label }) => {
                          if (active && payload && payload.length) {
                            const currentYear = payload.find(p => p.dataKey === 'currentYear')?.value || 0
                            const previousYear = payload.find(p => p.dataKey === 'previousYear')?.value || 0
                            const percentage = ((currentYear - previousYear) / previousYear * 100) || 0
                            
                            return (
                              <div className="bg-white p-2 border rounded shadow-lg">
                                <p className="font-medium">{label}-{selectedYear.toString().slice(-2)}</p>
                                <p className="text-purple-700">
                                  Current: {currentYear.toFixed(2)}{getScaleSuffix(currencyFormat)}
                                </p>
                                <p className="text-purple-400">
                                  Previous: {previousYear.toFixed(2)}{getScaleSuffix(currencyFormat)}
                                </p>
                                <p className={percentage >= 0 ? "text-green-600" : "text-red-600"}>
                                  {percentage >= 0 ? "▲" : "▼"} {Math.abs(percentage).toFixed(1)}%
                                </p>
                              </div>
                            )
                          }
                          return null
                        }}
                      />
                      <Bar 
                        dataKey="currentYear" 
                        fill="#7c3aed" 
                        radius={[4, 4, 0, 0]}
                      >
                        <LabelList
                          dataKey="percentage"
                          position="top"
                          content={({ x, y, width, value }) => {
                            if (!value) return null
                            return (
                              <g>
                                <text
                                  x={x + width/2}
                                  y={y - 10}
                                  fill={value >= 0 ? "#16a34a" : "#dc2626"}
                                  textAnchor="middle"
                                  fontSize="12"
                                >
                                  {value >= 0 ? "▲" : "▼"} {Math.abs(value).toFixed(0)}%
                                </text>
                              </g>
                            )
                          }}
                        />
                      </Bar>
                      <Bar 
                        dataKey="previousYear" 
                        fill="#d8b4fe" 
                        radius={[4, 4, 0, 0]} 
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Center Column - Sales by Region */}
        <Card className="col-span-12 lg:col-span-4 h-[32rem] shadow">
          <CardHeader className="bg-purple-700 text-white py-1">
            <CardTitle className="text-center text-sm font-semibold">Sales by Region</CardTitle>
          </CardHeader>
          <CardContent className="p-4 h-[29rem]">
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
              <div className="flex flex-col h-full">
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={regionData}
                        cx="50%"
                        cy="50%"
                        outerRadius={78}
                        dataKey="value"
                        labelLine={{ 
                          stroke: '#666666', 
                          strokeWidth: 1,
                          strokeDasharray: "2 2"
                        }}
                        label={({ value, percentage }) => (
                          `${formatCurrency(value)} (${percentage.toFixed(1)}%)`
                        )}
                      >
                        {regionData.map((entry, index) => (
                          <Cell 
                            key={`cell-${index}`} 
                            fill={entry.color}
                            stroke="#ffffff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const data = payload[0].payload;
                            return (
                              <div className="bg-white p-2 border rounded shadow-lg">
                                <p className="font-medium text-sm">{data.name}</p>
                                <p className="text-sm">{formatCurrency(data.value)}</p>
                                <p className="text-sm text-gray-600">{data.percentage.toFixed(1)}%</p>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-4 overflow-y-auto flex-1">
                  <div className="grid grid-cols-1 gap-2">
                    {regionData.map((item, index) => (
                      <div 
                        key={index} 
                        className="flex items-center justify-between p-2 bg-gray-50 rounded hover:bg-gray-100"
                      >
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="text-xs font-medium">{item.name}</span>
                        </div>
                        <div className="text-xs">
                          <span className="font-semibold">{formatCurrency(item.value)}</span>
                          <span className="text-gray-500 ml-1">({item.percentage.toFixed(1)}%)</span>
                        </div>
                      </div>
                    ))}
                  </div>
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
                <Select 
                  value={currencyFormat} 
                  onValueChange={(value: CurrencyFormat) => {
                    setCurrencyFormat(value)
                  }}
                >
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
                  <LineChart data={dailyTrendData} margin={{ top: 5, right: 30, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      fontSize={10} 
                      angle={-15} 
                      textAnchor="end"
                      height={45}
                      minTickGap={15}
                    />
                    <YAxis 
                      fontSize={10} 
                      tickFormatter={(value) => `${value.toFixed(2)}${getScaleSuffix(currencyFormat)}`}
                      width={50}
                    />
                    <Tooltip 
                      formatter={(value) => [
                        `${Number(value).toFixed(2)}${getScaleSuffix(currencyFormat)}`, 
                        "Sales"
                      ]} 
                    />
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